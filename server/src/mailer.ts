import nodemailer, { type Transporter } from 'nodemailer';
import { env, mailConfigured } from './env.js';
import type { Enquiry } from '../generated/prisma/client.js';

let transporter: Transporter | null = null;

function getTransporter(): Transporter | null {
  if (!mailConfigured) return null;
  if (transporter) return transporter;
  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
  });
  return transporter;
}

export interface MailResult {
  sent: boolean;
  skipped?: boolean;
  error?: string;
  subject: string;
  to: string;
}

const NAVY = '#101D32';
const GOLD = '#B18A48';
const IVORY = '#F5F1E9';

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

function shell(title: string, body: string): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:0;background:${IVORY};font-family:Georgia,'Times New Roman',serif;color:${NAVY};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${IVORY};padding:32px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:#ffffff;border:1px solid rgba(16,29,50,0.10);">
        <tr><td style="background:${NAVY};padding:28px 32px;">
          <div style="font-family:Georgia,serif;font-size:20px;letter-spacing:0.22em;color:#ffffff;">VAYORA GLOBAL</div>
          <div style="font-family:Helvetica,Arial,sans-serif;font-size:10px;letter-spacing:0.28em;color:${GOLD};margin-top:6px;text-transform:uppercase;">Beyond Borders. Beyond Business.</div>
        </td></tr>
        <tr><td style="padding:32px;font-family:Helvetica,Arial,sans-serif;font-size:14px;line-height:1.7;color:${NAVY};">
          ${body}
        </td></tr>
        <tr><td style="padding:20px 32px;background:${IVORY};font-family:Helvetica,Arial,sans-serif;font-size:11px;color:rgba(16,29,50,0.6);">
          This message was generated automatically by the VAYORA GLOBAL website.
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

function rows(items: Array<[string, string | null | undefined]>): string {
  return items
    .filter(([, value]) => value !== null && value !== undefined && String(value).trim() !== '')
    .map(
      ([label, value]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:rgba(16,29,50,0.55);white-space:nowrap;vertical-align:top;">${escapeHtml(label)}</td><td style="padding:6px 0;color:${NAVY};">${escapeHtml(String(value))}</td></tr>`,
    )
    .join('');
}

const TYPE_LABEL: Record<Enquiry['type'], string> = {
  BUYER: 'Buyer enquiry',
  SUPPLIER: 'Supplier partnership',
  SOURCING: 'Product sourcing request',
  GENERAL: 'General enquiry',
};

async function deliver(options: {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}): Promise<MailResult> {
  const client = getTransporter();

  if (!client) {
    // eslint-disable-next-line no-console
    console.log(
      `[mail] (disabled) → ${options.to} · "${options.subject}". Set MAIL_ENABLED=true and SMTP_* to deliver for real.`,
    );
    return { sent: false, skipped: true, subject: options.subject, to: options.to };
  }

  try {
    await client.sendMail({
      from: `"${env.MAIL_FROM_NAME}" <${env.MAIL_FROM_EMAIL}>`,
      to: options.to,
      replyTo: options.replyTo,
      subject: options.subject,
      html: options.html,
    });
    return { sent: true, subject: options.subject, to: options.to };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown SMTP error';
    // eslint-disable-next-line no-console
    console.error(`[mail] failed to send "${options.subject}" to ${options.to}:`, message);
    return { sent: false, error: message, subject: options.subject, to: options.to };
  }
}

/** Notification delivered to the VAYORA team about a new enquiry. */
export async function sendEnquiryNotification(enquiry: Enquiry, productName?: string) {
  const to = env.MAIL_NOTIFY_TO ?? env.MAIL_FROM_EMAIL;
  const label = TYPE_LABEL[enquiry.type];

  const body = `
    <h1 style="margin:0 0 6px;font-family:Georgia,serif;font-size:22px;color:${NAVY};">New ${escapeHtml(label)}</h1>
    <p style="margin:0 0 20px;color:rgba(16,29,50,0.65);">Reference <strong style="color:${NAVY};">${escapeHtml(enquiry.reference)}</strong></p>
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;font-size:13px;">
      ${rows([
        ['Name', enquiry.fullName],
        ['Company', enquiry.company],
        ['E-mail', enquiry.email],
        ['Phone', enquiry.phone],
        ['Country', enquiry.country],
        ['Product', productName],
        ['Quantity', enquiry.quantity],
        ['Target price', enquiry.targetPrice],
        ['Incoterm', enquiry.incoterm],
        ['Destination', enquiry.destination],
        ['Subject', enquiry.subject],
      ])}
    </table>
    <div style="margin:24px 0 0;padding:18px;background:${IVORY};border-left:3px solid ${GOLD};font-size:13px;white-space:pre-wrap;">${escapeHtml(enquiry.message)}</div>
    <p style="margin:26px 0 0;font-size:12px;color:rgba(16,29,50,0.55);">Reply directly to this e-mail to reach ${escapeHtml(enquiry.fullName)}.</p>
  `;

  return deliver({
    to,
    replyTo: enquiry.email,
    subject: `[${enquiry.reference}] ${label} — ${enquiry.fullName}`,
    html: shell(`New ${label}`, body),
  });
}

/** Confirmation delivered to the visitor who submitted the form. */
export async function sendEnquiryAcknowledgement(enquiry: Enquiry, productName?: string) {
  const body = `
    <h1 style="margin:0 0 14px;font-family:Georgia,serif;font-size:22px;color:${NAVY};">Thank you, ${escapeHtml(enquiry.fullName.split(' ')[0] ?? '')}.</h1>
    <p style="margin:0 0 16px;">We have received your ${escapeHtml(TYPE_LABEL[enquiry.type].toLowerCase())} and our trade desk is reviewing it.</p>
    <p style="margin:0 0 20px;">Your reference number is <strong style="color:${GOLD};letter-spacing:0.12em;">${escapeHtml(enquiry.reference)}</strong>. Please quote it in any follow-up correspondence.</p>
    ${
      productName
        ? `<p style="margin:0 0 20px;">Enquiry relates to: <strong>${escapeHtml(productName)}</strong></p>`
        : ''
    }
    <div style="margin:22px 0;padding:18px;background:${IVORY};border-left:3px solid ${GOLD};font-size:13px;white-space:pre-wrap;">${escapeHtml(enquiry.message)}</div>
    <p style="margin:0;">A member of our team will respond within one business day.</p>
  `;

  return deliver({
    to: enquiry.email,
    subject: `We have your enquiry — ${enquiry.reference} · VAYORA GLOBAL`,
    html: shell('Enquiry received', body),
  });
}

/** Optional status-update notification sent when an enquiry moves forward. */
export async function sendStatusUpdate(enquiry: Enquiry, status: string) {
  const body = `
    <h1 style="margin:0 0 14px;font-family:Georgia,serif;font-size:22px;color:${NAVY};">Your enquiry has been updated</h1>
    <p style="margin:0 0 16px;">Reference <strong style="color:${GOLD};">${escapeHtml(enquiry.reference)}</strong> is now marked as <strong>${escapeHtml(status.replace('_', ' ').toLowerCase())}</strong>.</p>
    <p style="margin:0;">If you have any questions simply reply to this e-mail.</p>
  `;
  return deliver({
    to: enquiry.email,
    subject: `Update on your enquiry ${enquiry.reference} · VAYORA GLOBAL`,
    html: shell('Enquiry update', body),
  });
}

export async function verifyMailer(): Promise<{ configured: boolean; verified: boolean; error?: string }> {
  const client = getTransporter();
  if (!client) return { configured: false, verified: false };
  try {
    await client.verify();
    return { configured: true, verified: true };
  } catch (error) {
    return {
      configured: true,
      verified: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
