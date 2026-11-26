import { z } from 'zod';

export const enquiryTypeEnum = z.enum(['BUYER', 'SUPPLIER', 'SOURCING', 'GENERAL']);
export const enquiryStatusEnum = z.enum([
  'NEW',
  'IN_REVIEW',
  'CONTACTED',
  'QUOTED',
  'CLOSED',
  'SPAM',
]);
export const productStatusEnum = z.enum(['ACTIVE', 'DRAFT', 'ARCHIVED']);

const trimmed = (max: number) => z.string().trim().max(max);

/* ------------------------------------------------------------------ */
/* Shared query helpers                                               */
/* ------------------------------------------------------------------ */

const pageQuery = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(24),
};

export const paginationSchema = z.object(pageQuery);

/* ------------------------------------------------------------------ */
/* Authentication                                                     */
/* ------------------------------------------------------------------ */

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid e-mail address').max(180),
  password: z.string().min(1, 'Password is required').max(200),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required').max(200),
    newPassword: z
      .string()
      .min(10, 'Use at least 10 characters')
      .max(200)
      .regex(/[A-Za-z]/, 'Include at least one letter')
      .regex(/[0-9]/, 'Include at least one number'),
  })
  .strict();

/* ------------------------------------------------------------------ */
/* Enquiries                                                          */
/* ------------------------------------------------------------------ */

export const enquiryCreateSchema = z.object({
  type: enquiryTypeEnum.default('GENERAL'),
  fullName: z.string().trim().min(2, 'Please enter your full name').max(120),
  email: z.string().trim().email('Enter a valid e-mail address').max(180),
  phone: trimmed(40).optional().or(z.literal('')),
  company: trimmed(160).optional().or(z.literal('')),
  country: trimmed(80).optional().or(z.literal('')),
  jobTitle: trimmed(120).optional().or(z.literal('')),
  productId: trimmed(60).optional().or(z.literal('')),
  productSlug: trimmed(90).optional().or(z.literal('')),
  quantity: trimmed(120).optional().or(z.literal('')),
  targetPrice: trimmed(120).optional().or(z.literal('')),
  incoterm: trimmed(40).optional().or(z.literal('')),
  destination: trimmed(120).optional().or(z.literal('')),
  subject: trimmed(180).optional().or(z.literal('')),
  message: z.string().trim().min(10, 'Please tell us a little more (10 characters minimum)').max(4000),
  source: trimmed(120).optional().or(z.literal('')),
  /** Hidden anti-spam field — must remain empty. */
  honeypot: trimmed(120).optional().or(z.literal('')),
  consent: z.literal(true, {
    errorMap: () => ({ message: 'Please accept the privacy notice so we can reply to you' }),
  }),
});

export const enquiryListSchema = z.object({
  q: trimmed(120).optional(),
  status: enquiryStatusEnum.optional(),
  type: enquiryTypeEnum.optional(),
  sort: z.enum(['newest', 'oldest']).default('newest'),
  ...pageQuery,
});

export const enquiryUpdateSchema = z
  .object({
    status: enquiryStatusEnum.optional(),
    adminNotes: z.string().trim().max(4000).optional().nullable(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Provide at least one field to update',
  });

export const enquiryNoteSchema = z.object({
  message: z.string().trim().min(1, 'Write a note first').max(2000),
});

export const enquiryExportSchema = z.object({
  format: z.enum(['csv', 'json']).default('csv'),
  status: enquiryStatusEnum.optional(),
  type: enquiryTypeEnum.optional(),
  q: trimmed(120).optional(),
});

/* ------------------------------------------------------------------ */
/* Categories                                                         */
/* ------------------------------------------------------------------ */

export const categoryCreateSchema = z.object({
  name: z.string().trim().min(2, 'Category name is required').max(80),
  slug: trimmed(90).optional().or(z.literal('')),
  description: z.string().trim().max(400).optional().nullable(),
  icon: trimmed(60).optional().or(z.literal('')),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const categoryUpdateSchema = categoryCreateSchema.partial();

/* ------------------------------------------------------------------ */
/* Products                                                           */
/* ------------------------------------------------------------------ */

const specSchema = z.object({
  label: z.string().trim().min(1).max(80),
  value: z.string().trim().min(1).max(300),
});

export const productCreateSchema = z.object({
  name: z.string().trim().min(3, 'Product name is required').max(160),
  slug: trimmed(90).optional().or(z.literal('')),
  sku: trimmed(60).optional().or(z.literal('')),
  shortDescription: z.string().trim().min(10, 'Add a short summary (10 characters minimum)').max(320),
  description: z.string().trim().min(20, 'Add a full description (20 characters minimum)').max(8000),
  categoryId: trimmed(60).optional().or(z.literal('')),
  origin: trimmed(120).optional().or(z.literal('')),
  hsCode: trimmed(40).optional().or(z.literal('')),
  unit: trimmed(30).default('MT'),
  minOrderQty: trimmed(80).optional().or(z.literal('')),
  packaging: trimmed(160).optional().or(z.literal('')),
  incoterms: trimmed(120).optional().or(z.literal('')),
  leadTime: trimmed(120).optional().or(z.literal('')),
  imageUrl: z.string().trim().max(1200).optional().or(z.literal('')),
  gallery: z.array(z.string().trim().max(1200)).max(12).optional(),
  specs: z.array(specSchema).max(24).optional(),
  featured: z.coerce.boolean().optional(),
  status: productStatusEnum.optional(),
});

export const productUpdateSchema = productCreateSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  { message: 'Provide at least one field to update' },
);

export const productListSchema = z.object({
  q: trimmed(120).optional(),
  category: trimmed(90).optional(),
  origin: trimmed(120).optional(),
  featured: z
    .enum(['true', 'false'])
    .optional()
    .transform((value) => (value === undefined ? undefined : value === 'true')),
  sort: z.enum(['newest', 'name', 'featured']).default('featured'),
  ...pageQuery,
});

export const adminProductListSchema = z.object({
  q: trimmed(120).optional(),
  status: productStatusEnum.optional(),
  categoryId: trimmed(60).optional(),
  sort: z.enum(['newest', 'oldest', 'name']).default('newest'),
  ...pageQuery,
});

/* ------------------------------------------------------------------ */
/* Site settings                                                      */
/* ------------------------------------------------------------------ */

export const valueItemSchema = z.object({
  title: z.string().trim().min(1).max(80),
  description: z.string().trim().min(1).max(400),
  icon: trimmed(60).optional().or(z.literal('')),
});

export const capabilityItemSchema = z.object({
  label: z.string().trim().min(1).max(80),
  value: z.string().trim().min(1).max(120),
  note: z.string().trim().max(240).optional().or(z.literal('')),
});

export const socialItemSchema = z.object({
  label: z.string().trim().min(1).max(60),
  url: z.string().trim().max(300),
  icon: trimmed(60).optional().or(z.literal('')),
});

export const settingsUpdateSchema = z
  .object({
    companyName: trimmed(120).optional(),
    legalName: trimmed(160).optional().nullable(),
    tagline: trimmed(200).optional(),
    intro: z.string().trim().max(1200).optional().nullable(),
    aboutText: z.string().trim().max(8000).optional().nullable(),
    mission: z.string().trim().max(2000).optional().nullable(),
    vision: z.string().trim().max(2000).optional().nullable(),
    email: z.union([z.string().trim().email(), z.literal('')]).optional().nullable(),
    phone: trimmed(60).optional().nullable(),
    whatsapp: trimmed(40).optional().nullable(),
    addressLine: trimmed(200).optional().nullable(),
    city: trimmed(120).optional().nullable(),
    country: trimmed(120).optional().nullable(),
    postalCode: trimmed(40).optional().nullable(),
    values: z.array(valueItemSchema).max(12).optional().nullable(),
    socials: z.array(socialItemSchema).max(12).optional().nullable(),
    capabilities: z.array(capabilityItemSchema).max(16).optional().nullable(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, { message: 'Nothing to update' });
