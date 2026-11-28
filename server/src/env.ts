import 'dotenv/config';
import { z } from 'zod';

const toBool = (fallback = false) =>
  z
    .string()
    .optional()
    .transform((value) => (value === undefined || value === '' ? fallback : value.toLowerCase() === 'true'));

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),

  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  DIRECT_DATABASE_URL: z.string().optional(),

  CLIENT_URL: z.string().default('http://localhost:5173'),

  JWT_SECRET: z.string().min(16, 'JWT_SECRET must be at least 16 characters'),
  JWT_EXPIRES_IN: z.string().default('7d'),

  ADMIN_EMAIL: z.string().email().optional(),
  ADMIN_PASSWORD: z.string().optional(),
  ADMIN_NAME: z.string().optional(),

  MAIL_ENABLED: toBool(false),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: toBool(false),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  MAIL_FROM_NAME: z.string().default('VAYORA GLOBAL'),
  MAIL_FROM_EMAIL: z.string().default('no-reply@vayoraglobal.com'),
  MAIL_NOTIFY_TO: z.string().optional(),

  CORS_ORIGINS: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues.map((issue) => `  • ${issue.path.join('.')}: ${issue.message}`).join('\n');
  // eslint-disable-next-line no-console
  console.error(`\n[env] Invalid server configuration:\n${issues}\n`);
  process.exit(1);
}

export const env = parsed.data;

export const isProduction = env.NODE_ENV === 'production';

const configuredCorsOrigins = (env.CORS_ORIGINS ?? env.CLIENT_URL)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

export const corsOrigins = [...new Set(['https://vayora-global.vercel.app', ...configuredCorsOrigins])];

/** SMTP is only attempted when explicitly enabled and a host is configured. */
export const mailConfigured = Boolean(env.MAIL_ENABLED && env.SMTP_HOST);
