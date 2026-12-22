import { Prisma, type EnquiryActivity } from '../../generated/prisma/client.js';
import { Router } from 'express';
import { Resend } from 'resend';
import { sendEnquiryAcknowledgement, sendEnquiryNotification, sendStatusUpdate } from '../mailer.js';
import { requireAdmin } from '../middleware/auth.js';
import { enquiryLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { prisma } from '../prisma.js';
import {
  enquiryCreateSchema,
  enquiryExportSchema,
  enquiryListSchema,
  enquiryNoteSchema,
  enquiryUpdateSchema,
} from '../schemas.js';
import { asyncHandler, clientIp, createReference, notFound, toCsv } from '../utils/http.js';

/** Optional alert channel — the primary notifications go out through the SMTP mailer. */
const resendApiKey = process.env.RESEND_API_KEY;
const resend = resendApiKey ? new Resend(resendApiKey) : null;

const STATUS_LABEL: Record<string, string> = {
  NEW: 'New',
  IN_REVIEW: 'In review',
  CONTACTED: 'Contacted',
  QUOTED: 'Quoted',
  CLOSED: 'Closed',
  SPAM: 'Spam',
};

type EnquiryForSerialization = Prisma.EnquiryGetPayload<{
  include: { product: { select: { id: true; name: true; slug: true } } };
}> & { activities?: EnquiryActivity[] };

function serializeEnquiry(enquiry: EnquiryForSerialization) {
  return {
    id: enquiry.id,
    reference: enquiry.reference,
    type: enquiry.type,
    status: enquiry.status,
    fullName: enquiry.fullName,
    email: enquiry.email,
    phone: enquiry.phone,
    company: enquiry.company,
    country: enquiry.country,
    jobTitle: enquiry.jobTitle,
    quantity: enquiry.quantity,
    targetPrice: enquiry.targetPrice,
    incoterm: enquiry.incoterm,
    destination: enquiry.destination,
    subject: enquiry.subject,
    message: enquiry.message,
    source: enquiry.source,
    adminNotes: enquiry.adminNotes,
    createdAt: enquiry.createdAt,
    updatedAt: enquiry.updatedAt,
    product: enquiry.product
      ? { id: enquiry.product.id, name: enquiry.product.name, slug: enquiry.product.slug }
      : null,
    activities: enquiry.activities?.map((activity) => ({
      id: activity.id,
      type: activity.type,
      message: activity.message,
      fromStatus: activity.fromStatus,
      toStatus: activity.toStatus,
      actor: activity.actor,
      createdAt: activity.createdAt,
    })),
  };
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    switch (character) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      case "'":
        return '&#39;';
      default:
        return character;
    }
  });
}

/* Public submission ------------------------------------------------------- */

export const enquiryRouter = Router();

enquiryRouter.post(
  '/',
  enquiryLimiter,
  validate(enquiryCreateSchema),
  asyncHandler(async (req, res) => {
    const body = req.body;

    // Hidden field filled in => treat as automated traffic: record quietly, never e-mail.
    const isSpam = Boolean(body.honeypot && String(body.honeypot).trim() !== '');

    let product: { id: string; name: string } | null = null;
    if (body.productId || body.productSlug) {
      product = await prisma.product.findFirst({
        where: body.productId ? { id: body.productId } : { slug: body.productSlug },
        select: { id: true, name: true },
      });
    }

    const reference = createReference('VG');

    const enquiry = await prisma.enquiry.create({
      data: {
        reference,
        type: body.type,
        status: isSpam ? 'SPAM' : 'NEW',
        fullName: body.fullName,
        email: body.email.toLowerCase(),
        phone: body.phone || null,
        company: body.company || null,
        country: body.country || null,
        jobTitle: body.jobTitle || null,
        productId: product ? product.id : null,
        quantity: body.quantity || null,
        targetPrice: body.targetPrice || null,
        incoterm: body.incoterm || null,
        destination: body.destination || null,
        subject: body.subject || null,
        message: body.message,
        source: body.source || null,
        ipAddress: clientIp(req) ?? null,
        userAgent: (req.headers['user-agent'] as string | undefined)?.slice(0, 300) ?? null,
        activities: {
          create: {
            type: 'CREATED',
            message: `Enquiry received from the website${product ? ` (${product.name})` : ''}.`,
            toStatus: isSpam ? 'SPAM' : 'NEW',
            actor: 'Website',
          },
        },
      },
      include: { product: true },
    });

    if (!isSpam) {
      const fields = Object.entries(body)
        .filter(([key, value]) => key !== 'honeypot' && key !== 'consent' && value !== undefined && String(value).trim())
        .map(([key, value]) => {
          const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, (character) => character.toUpperCase());
          return `<tr><th style="padding:8px 12px 8px 0;text-align:left;vertical-align:top;color:#667085;">${escapeHtml(label)}</th><td style="padding:8px 0;white-space:pre-wrap;">${escapeHtml(String(value))}</td></tr>`;
        })
        .join('');

      if (resend) {
        try {
          const { error } = await resend.emails.send({
            from: 'Vayora Global <onboarding@resend.dev>',
            to: process.env.ALERT_EMAIL || 'vayglobalixe@gmail.com',
            subject: `New Website Enquiry from ${body.fullName}`,
            html: `<div style="max-width:640px;margin:0 auto;padding:24px;font-family:Arial,sans-serif;color:#101D32;"><h1 style="font-size:22px;">New Website Enquiry</h1><table style="width:100%;border-collapse:collapse;">${fields}</table></div>`,
          });
          if (error) console.error('[resend] Failed to send new enquiry alert:', error);
        } catch (error) {
          console.error('[resend] Failed to send new enquiry alert:', error);
        }
      }
    }

    let emailSent = false;
    if (!isSpam) {
      const [notification, acknowledgement] = await Promise.all([
        sendEnquiryNotification(enquiry, product?.name),
        sendEnquiryAcknowledgement(enquiry, product?.name),
      ]);
      emailSent = notification.sent || acknowledgement.sent;

      await prisma.enquiryActivity.createMany({
        data: [
          {
            enquiryId: enquiry.id,
            type: 'EMAIL',
            message: notification.sent
              ? 'Notification e-mail delivered to the trade desk.'
              : 'Notification e-mail queued (SMTP not configured).',
            actor: 'System',
          },
          {
            enquiryId: enquiry.id,
            type: 'EMAIL',
            message: acknowledgement.sent
              ? 'Confirmation e-mail delivered to the enquirer.'
              : 'Confirmation e-mail queued (SMTP not configured).',
            actor: 'System',
          },
        ],
      });
    }

    res.status(201).json({
      ok: true,
      reference: enquiry.reference,
      emailSent,
      message: `Thank you. Your reference is ${enquiry.reference}.`,
    });
  }),
);

/* Admin management -------------------------------------------------------- */

export const adminEnquiryRouter = Router();
adminEnquiryRouter.use(requireAdmin);

function buildWhere(query: { q?: string; status?: string; type?: string }): Prisma.EnquiryWhereInput {
  return {
    ...(query.status ? { status: query.status as never } : {}),
    ...(query.type ? { type: query.type as never } : {}),
    ...(query.q
      ? {
          OR: [
            { reference: { contains: query.q, mode: 'insensitive' } },
            { fullName: { contains: query.q, mode: 'insensitive' } },
            { email: { contains: query.q, mode: 'insensitive' } },
            { company: { contains: query.q, mode: 'insensitive' } },
            { country: { contains: query.q, mode: 'insensitive' } },
            { message: { contains: query.q, mode: 'insensitive' } },
            { subject: { contains: query.q, mode: 'insensitive' } },
          ],
        }
      : {}),
  };
}

adminEnquiryRouter.get(
  '/',
  validate(enquiryListSchema, 'query'),
  asyncHandler(async (req, res) => {
    const { q, status, type, sort, page, limit } = req.query as unknown as {
      q?: string;
      status?: string;
      type?: string;
      sort: string;
      page: number;
      limit: number;
    };

    const where = buildWhere({ q, status, type });

    const [total, enquiries, grouped] = await Promise.all([
      prisma.enquiry.count({ where }),
      prisma.enquiry.findMany({
        where,
        include: { product: { select: { id: true, name: true, slug: true } } },
        orderBy: { createdAt: sort === 'oldest' ? 'asc' : 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.enquiry.groupBy({ by: ['status'], _count: { _all: true } }),
    ]);

    const counts: Record<string, number> = {
      NEW: 0,
      IN_REVIEW: 0,
      CONTACTED: 0,
      QUOTED: 0,
      CLOSED: 0,
      SPAM: 0,
    };
    for (const row of grouped) counts[row.status] = row._count._all;

    res.json({
      enquiries: enquiries.map(serializeEnquiry),
      counts,
      pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
    });
  }),
);

adminEnquiryRouter.get(
  '/export',
  asyncHandler(async (req, res) => {
    const parsed = enquiryExportSchema.safeParse(req.query);
    const format = parsed.success ? parsed.data.format : 'csv';
    const where = parsed.success
      ? buildWhere({ q: parsed.data.q, status: parsed.data.status, type: parsed.data.type })
      : {};

    const enquiries = await prisma.enquiry.findMany({
      where,
      include: { product: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
    });

    const rows = enquiries.map((enquiry) => ({
      reference: enquiry.reference,
      created_at: enquiry.createdAt.toISOString(),
      type: enquiry.type,
      status: enquiry.status,
      full_name: enquiry.fullName,
      email: enquiry.email,
      phone: enquiry.phone ?? '',
      company: enquiry.company ?? '',
      country: enquiry.country ?? '',
      product: enquiry.product?.name ?? '',
      quantity: enquiry.quantity ?? '',
      target_price: enquiry.targetPrice ?? '',
      incoterm: enquiry.incoterm ?? '',
      destination: enquiry.destination ?? '',
      subject: enquiry.subject ?? '',
      message: enquiry.message,
      admin_notes: enquiry.adminNotes ?? '',
      source: enquiry.source ?? '',
    }));

    const stamp = new Date().toISOString().slice(0, 10);

    if (format === 'json') {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="vayora-enquiries-${stamp}.json"`);
      res.send(JSON.stringify({ exportedAt: new Date().toISOString(), total: rows.length, enquiries: rows }, null, 2));
      return;
    }

    const csv = toCsv(rows, [
      'reference',
      'created_at',
      'type',
      'status',
      'full_name',
      'email',
      'phone',
      'company',
      'country',
      'product',
      'quantity',
      'target_price',
      'incoterm',
      'destination',
      'subject',
      'message',
      'admin_notes',
      'source',
    ]);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="vayora-enquiries-${stamp}.csv"`);
    res.send(csv);
  }),
);

adminEnquiryRouter.get(
  '/stats',
  asyncHandler(async (_req, res) => {
    const since = new Date();
    since.setDate(since.getDate() - 13);
    since.setHours(0, 0, 0, 0);

    const [byStatus, byType, byDay, total, productCount, activeProductCount, recent] = await Promise.all([
      prisma.enquiry.groupBy({ by: ['status'], _count: { _all: true } }),
      prisma.enquiry.groupBy({ by: ['type'], _count: { _all: true } }),
      prisma.enquiry.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } }),
      prisma.enquiry.count(),
      prisma.product.count(),
      prisma.product.count({ where: { status: 'ACTIVE' } }),
      prisma.enquiry.findMany({
        orderBy: { createdAt: 'desc' },
        take: 6,
        select: {
          id: true,
          reference: true,
          fullName: true,
          company: true,
          type: true,
          status: true,
          createdAt: true,
        },
      }),
    ]);

    const series: Array<{ date: string; count: number }> = [];
    for (let index = 0; index < 14; index += 1) {
      const day = new Date(since);
      day.setDate(since.getDate() + index);
      const key = day.toISOString().slice(0, 10);
      series.push({
        date: key,
        count: byDay.filter((row) => row.createdAt.toISOString().slice(0, 10) === key).length,
      });
    }

    const statusCounts: Record<string, number> = {
      NEW: 0,
      IN_REVIEW: 0,
      CONTACTED: 0,
      QUOTED: 0,
      CLOSED: 0,
      SPAM: 0,
    };
    for (const row of byStatus) statusCounts[row.status] = row._count._all;

    const typeCounts: Record<string, number> = { BUYER: 0, SUPPLIER: 0, SOURCING: 0, GENERAL: 0 };
    for (const row of byType) typeCounts[row.type] = row._count._all;

    res.json({
      totals: {
        enquiries: total,
        openEnquiries: statusCounts.NEW + statusCounts.IN_REVIEW + statusCounts.CONTACTED + statusCounts.QUOTED,
        products: productCount,
        activeProducts: activeProductCount,
      },
      statusCounts,
      typeCounts,
      series,
      recent,
    });
  }),
);

adminEnquiryRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const enquiry = await prisma.enquiry.findUnique({
      where: { id: req.params.id },
      include: {
        product: { select: { id: true, name: true, slug: true } },
        activities: { orderBy: { createdAt: 'asc' } },
      },
    });
    if (!enquiry) throw notFound('Enquiry not found.');
    res.json({ enquiry: serializeEnquiry(enquiry) });
  }),
);

adminEnquiryRouter.patch(
  '/:id',
  validate(enquiryUpdateSchema),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const current = await prisma.enquiry.findUnique({ where: { id } });
    if (!current) throw notFound('Enquiry not found.');

    const { status, adminNotes } = req.body;
    const activities: Prisma.EnquiryActivityCreateManyEnquiryInput[] = [];

    if (status && status !== current.status) {
      activities.push({
        type: 'STATUS_CHANGE',
        message: `Status changed from ${STATUS_LABEL[current.status]} to ${STATUS_LABEL[status]}.`,
        fromStatus: current.status,
        toStatus: status,
        actor: req.admin?.name ?? 'Administrator',
      });
    }

    if (adminNotes !== undefined && adminNotes !== current.adminNotes) {
      activities.push({
        type: 'NOTE',
        message: 'Internal notes updated.',
        actor: req.admin?.name ?? 'Administrator',
      });
    }

    const enquiry = await prisma.enquiry.update({
      where: { id },
      data: {
        ...(status ? { status } : {}),
        ...(adminNotes !== undefined ? { adminNotes: adminNotes || null } : {}),
        ...(activities.length ? { activities: { createMany: { data: activities } } } : {}),
      },
      include: {
        product: { select: { id: true, name: true, slug: true } },
        activities: { orderBy: { createdAt: 'asc' } },
      },
    });

    if (status && status !== current.status && ['CONTACTED', 'QUOTED', 'CLOSED'].includes(status)) {
      const result = await sendStatusUpdate(enquiry, status);
      await prisma.enquiryActivity.create({
        data: {
          enquiryId: enquiry.id,
          type: 'EMAIL',
          message: result.sent
            ? `Status update e-mail delivered to ${enquiry.email}.`
            : `Status update e-mail not sent (${result.error ?? 'SMTP not configured'}).`,
          actor: 'System',
        },
      });
    }

    res.json({ enquiry: serializeEnquiry(enquiry) });
  }),
);

adminEnquiryRouter.post(
  '/:id/notes',
  validate(enquiryNoteSchema),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const enquiry = await prisma.enquiry.findUnique({ where: { id } });
    if (!enquiry) throw notFound('Enquiry not found.');

    await prisma.enquiryActivity.create({
      data: {
        enquiryId: id,
        type: 'NOTE',
        message: req.body.message,
        actor: req.admin?.name ?? 'Administrator',
      },
    });

    const updated = await prisma.enquiry.findUnique({
      where: { id },
      include: {
        product: { select: { id: true, name: true, slug: true } },
        activities: { orderBy: { createdAt: 'asc' } },
      },
    });
    if (!updated) throw notFound('Enquiry not found.');

    res.status(201).json({ enquiry: serializeEnquiry(updated) });
  }),
);

adminEnquiryRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const enquiry = await prisma.enquiry.findUnique({ where: { id: req.params.id } });
    if (!enquiry) throw notFound('Enquiry not found.');
    await prisma.enquiry.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  }),
);
