import { Router } from 'express';
import { requireAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { prisma } from '../prisma.js';
import { categoryCreateSchema, categoryUpdateSchema } from '../schemas.js';
import { serializeCategory } from '../serializers.js';
import { asyncHandler, conflict, notFound, slugify, uniqueSlug } from '../utils/http.js';

/* Public ------------------------------------------------------------------ */

export const categoryRouter = Router();

categoryRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const categories = await prisma.category.findMany({
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      include: { _count: { select: { products: { where: { status: 'ACTIVE' } } } } },
    });

    res.json({
      categories: categories.map((category) => ({
        ...serializeCategory(category),
        productCount: category._count.products,
      })),
    });
  }),
);

/* Admin ------------------------------------------------------------------- */

export const adminCategoryRouter = Router();
adminCategoryRouter.use(requireAdmin);

adminCategoryRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const categories = await prisma.category.findMany({
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      include: { _count: { select: { products: true } } },
    });
    res.json({
      categories: categories.map((category) => ({
        ...serializeCategory(category),
        productCount: category._count.products,
      })),
    });
  }),
);

adminCategoryRouter.post(
  '/',
  validate(categoryCreateSchema),
  asyncHandler(async (req, res) => {
    const { name, slug, description, icon, sortOrder } = req.body;

    const existing = await prisma.category.findFirst({ where: { name: { equals: name, mode: 'insensitive' } } });
    if (existing) throw conflict('A category with that name already exists.');

    const finalSlug = await uniqueSlug(slug || name, async (candidate) => {
      const found = await prisma.category.findUnique({ where: { slug: candidate } });
      return Boolean(found);
    });

    const category = await prisma.category.create({
      data: {
        name,
        slug: finalSlug,
        description: description || null,
        icon: icon || null,
        sortOrder: sortOrder ?? 0,
      },
    });

    res.status(201).json({ category: serializeCategory(category) });
  }),
);

adminCategoryRouter.put(
  '/:id',
  validate(categoryUpdateSchema),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const current = await prisma.category.findUnique({ where: { id } });
    if (!current) throw notFound('Category not found.');

    const { name, slug, description, icon, sortOrder } = req.body;

    const finalSlug =
      slug && slugify(slug) !== current.slug
        ? await uniqueSlug(slug, async (candidate) => {
            const found = await prisma.category.findFirst({
              where: { slug: candidate, NOT: { id } },
            });
            return Boolean(found);
          })
        : undefined;

    const category = await prisma.category.update({
      where: { id },
      data: {
        ...(name !== undefined ? { name } : {}),
        ...(finalSlug ? { slug: finalSlug } : {}),
        ...(description !== undefined ? { description: description || null } : {}),
        ...(icon !== undefined ? { icon: icon || null } : {}),
        ...(sortOrder !== undefined ? { sortOrder } : {}),
      },
    });

    res.json({ category: serializeCategory(category) });
  }),
);

adminCategoryRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const category = await prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });
    if (!category) throw notFound('Category not found.');

    if (category._count.products > 0) {
      throw conflict(
        `This category still has ${category._count.products} product(s). Move or delete them first.`,
      );
    }

    await prisma.category.delete({ where: { id } });
    res.json({ ok: true });
  }),
);
