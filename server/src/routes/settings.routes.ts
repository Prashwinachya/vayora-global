import { Prisma } from '../../generated/prisma/client.js';
import { Router, type Request, type Response } from 'express';
import { requireAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { prisma } from '../prisma.js';
import { settingsUpdateSchema } from '../schemas.js';
import { asyncHandler } from '../utils/http.js';

export const publicSettingsRouter = Router();

function serializeSettings(settings: Prisma.SiteSettingGetPayload<object>) {
  return {
    companyName: settings.companyName,
    legalName: settings.legalName,
    tagline: settings.tagline,
    intro: settings.intro,
    aboutText: settings.aboutText,
    mission: settings.mission,
    vision: settings.vision,
    values: (settings.values ?? []) as Array<{ title: string; description: string; icon?: string }>,
    email: settings.email,
    phone: settings.phone,
    whatsapp: settings.whatsapp,
    addressLine: settings.addressLine,
    city: settings.city,
    country: settings.country,
    postalCode: settings.postalCode,
    socials: (settings.socials ?? []) as Array<{ label: string; url: string; icon?: string }>,
    capabilities: (settings.capabilities ?? []) as Array<{
      label: string;
      value: string;
      note?: string;
    }>,
    updatedAt: settings.updatedAt,
  };
}

async function ensureSettings() {
  const existing = await prisma.siteSetting.findUnique({ where: { id: 'singleton' } });
  if (existing) return existing;
  return prisma.siteSetting.create({ data: { id: 'singleton' } });
}

publicSettingsRouter.get(
  '/',
  asyncHandler(async (_req: Request, res: Response) => {
    const settings = await ensureSettings();
    res.json({ settings: serializeSettings(settings) });
  }),
);

export const adminSettingsRouter = Router();
adminSettingsRouter.use(requireAdmin);

adminSettingsRouter.get(
  '/',
  asyncHandler(async (_req: Request, res: Response) => {
    const settings = await ensureSettings();
    res.json({ settings: serializeSettings(settings) });
  }),
);

adminSettingsRouter.put(
  '/',
  validate(settingsUpdateSchema),
  asyncHandler(async (req: Request, res: Response) => {
    await ensureSettings();
    const body = req.body;

    const data: Prisma.SiteSettingUpdateInput = {};

    const passthrough = [
      'companyName',
      'legalName',
      'tagline',
      'intro',
      'aboutText',
      'mission',
      'vision',
      'email',
      'phone',
      'whatsapp',
      'addressLine',
      'city',
      'country',
      'postalCode',
    ] as const;

    for (const key of passthrough) {
      if (body[key] !== undefined) {
        (data as Record<string, unknown>)[key] = body[key] === '' ? null : body[key];
      }
    }

    if (body.values !== undefined) {
      data.values = (body.values ?? []) as unknown as Prisma.InputJsonValue;
    }
    if (body.socials !== undefined) {
      data.socials = (body.socials ?? []) as unknown as Prisma.InputJsonValue;
    }
    if (body.capabilities !== undefined) {
      data.capabilities = (body.capabilities ?? []) as unknown as Prisma.InputJsonValue;
    }

    const settings = await prisma.siteSetting.update({ where: { id: 'singleton' }, data });
    res.json({ settings: serializeSettings(settings) });
  }),
);
