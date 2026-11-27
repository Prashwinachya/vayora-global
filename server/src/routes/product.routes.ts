import { Prisma } from '../../generated/prisma/client.js';
import { Router } from 'express';
import { requireAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { prisma } from '../prisma.js';
import {
  adminProductListSchema,
  productCreateSchema,
  productListSchema,
  productUpdateSchema,
} from '../schemas.js';
import { serializeProduct } from '../serializers.js';
import { asyncHandler, conflict, notFound, slugify, uniqueSlug } from '../utils/http.js';

const categoryInclude = { category: true } satisfies Prisma.ProductInclude;

function buildOrderBy(sort: string) {
  switch (sort) {
    case 'name':
      return [{ name: 'asc' as const }];
    case 'newest':
      return [{ createdAt: 'desc' as const }];
    case 'oldest':
      return [{ createdAt: 'asc' as const }];
    case 'featured':
    default:
      return [{ featured: 'desc' as const }, { name: 'asc' as const }];
  }
}

/* Public catalogue -------------------------------------------------------- */

export const productRouter = Router();

productRouter.get(
  '/',
  validate(productListSchema, 'query'),
  asyncHandler(async (req, res) => {
    const { q, category, origin, featured, sort, page, limit } = req.query as unknown as {
      q?: string;
      category?: string;
      origin?: string;
      featured?: boolean;
      sort: string;
      page: number;
      limit: number;
    };

    const where: Prisma.ProductWhereInput = {
      status: 'ACTIVE',
      ...(featured !== undefined ? { featured } : {}),
      ...(category ? { category: { slug: category } } : {}),
      ...(origin ? { origin: { contains: origin, mode: 'insensitive' } } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: 'insensitive' } },
              { shortDescription: { contains: q, mode: 'insensitive' } },
              { description: { contains: q, mode: 'insensitive' } },
              { origin: { contains: q, mode: 'insensitive' } },
              { sku: { contains: q, mode: 'insensitive' } },
              { hsCode: { contains: q, mode: 'insensitive' } },
              { category: { name: { contains: q, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    const [total, products] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        include: categoryInclude,
        orderBy: buildOrderBy(sort),
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    res.json({
      products: products.map(serializeProduct),
      pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
    });
  }),
);

productRouter.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const product = await prisma.product.findFirst({
      where: { slug: req.params.slug, status: 'ACTIVE' },
      include: categoryInclude,
    });
    if (!product) throw notFound('That product could not be found.');

    const related = await prisma.product.findMany({
      where: {
        status: 'ACTIVE',
        id: { not: product.id },
        ...(product.categoryId ? { categoryId: product.categoryId } : {}),
      },
      include: categoryInclude,
      take: 3,
      orderBy: { name: 'asc' },
    });

    res.json({
      product: serializeProduct(product),
      related: related.map(serializeProduct),
    });
  }),
);

/* Admin management -------------------------------------------------------- */

export const adminProductRouter = Router();
adminProductRouter.use(requireAdmin);

adminProductRouter.get(
  '/',
  validate(adminProductListSchema, 'query'),
  asyncHandler(async (req, res) => {
    const { q, status, categoryId, sort, page, limit } = req.query as unknown as {
      q?: string;
      status?: 'ACTIVE' | 'DRAFT' | 'ARCHIVED';
      categoryId?: string;
      sort: string;
      page: number;
      limit: number;
    };

    const where: Prisma.ProductWhereInput = {
      ...(status ? { status } : {}),
      ...(categoryId ? { categoryId } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: 'insensitive' } },
              { shortDescription: { contains: q, mode: 'insensitive' } },
              { sku: { contains: q, mode: 'insensitive' } },
              { origin: { contains: q, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [total, products] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        include: categoryInclude,
        orderBy: buildOrderBy(sort),
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    res.json({
      products: products.map(serializeProduct),
      pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
    });
  }),
);

adminProductRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: categoryInclude,
    });
    if (!product) throw notFound('Product not found.');
    res.json({ product: serializeProduct(product) });
  }),
);

adminProductRouter.post(
  '/',
  validate(productCreateSchema),
  asyncHandler(async (req, res) => {
    const body = req.body;

    if (body.sku) {
      const skuTaken = await prisma.product.findUnique({ where: { sku: body.sku } });
      if (skuTaken) throw conflict('That SKU is already used by another product.');
    }

    const finalSlug = await uniqueSlug(body.slug || body.name, async (candidate) => {
      const found = await prisma.product.findUnique({ where: { slug: candidate } });
      return Boolean(found);
    });

    const product = await prisma.product.create({
      data: {
        name: body.name,
        slug: finalSlug,
        sku: body.sku || null,
        shortDescription: body.shortDescription,
        description: body.description,
        categoryId: body.categoryId || null,
        origin: body.origin || null,
        hsCode: body.hsCode || null,
        unit: body.unit || 'MT',
        minOrderQty: body.minOrderQty || null,
        packaging: body.packaging || null,
        incoterms: body.incoterms || null,
        leadTime: body.leadTime || null,
        imageUrl: body.imageUrl || null,
        gallery: body.gallery ?? [],
        specs: (body.specs ?? []) as unknown as Prisma.InputJsonValue,
        featured: Boolean(body.featured),
        status: body.status ?? 'ACTIVE',
      },
      include: categoryInclude,
    });

    res.status(201).json({ product: serializeProduct(product) });
  }),
);

adminProductRouter.put(
  '/:id',
  validate(productUpdateSchema),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const current = await prisma.product.findUnique({ where: { id } });
    if (!current) throw notFound('Product not found.');

    const body = req.body;

    if (body.sku && body.sku !== current.sku) {
      const skuTaken = await prisma.product.findUnique({ where: { sku: body.sku } });
      if (skuTaken) throw conflict('That SKU is already used by another product.');
    }

    const finalSlug =
      body.slug && slugify(body.slug) !== current.slug
        ? await uniqueSlug(body.slug, async (candidate) => {
            const found = await prisma.product.findFirst({ where: { slug: candidate, NOT: { id } } });
            return Boolean(found);
          })
        : undefined;

    const data: Prisma.ProductUpdateInput = {};

    if (body.name !== undefined) data.name = body.name;
    if (finalSlug) data.slug = finalSlug;
    if (body.sku !== undefined) data.sku = body.sku || null;
    if (body.shortDescription !== undefined) data.shortDescription = body.shortDescription;
    if (body.description !== undefined) data.description = body.description;
    if (body.categoryId !== undefined) {
      data.category = body.categoryId ? { connect: { id: body.categoryId } } : { disconnect: true };
    }
    if (body.origin !== undefined) data.origin = body.origin || null;
    if (body.hsCode !== undefined) data.hsCode = body.hsCode || null;
    if (body.unit !== undefined) data.unit = body.unit || 'MT';
    if (body.minOrderQty !== undefined) data.minOrderQty = body.minOrderQty || null;
    if (body.packaging !== undefined) data.packaging = body.packaging || null;
    if (body.incoterms !== undefined) data.incoterms = body.incoterms || null;
    if (body.leadTime !== undefined) data.leadTime = body.leadTime || null;
    if (body.imageUrl !== undefined) data.imageUrl = body.imageUrl || null;
    if (body.gallery !== undefined) data.gallery = body.gallery;
    if (body.specs !== undefined) data.specs = body.specs as unknown as Prisma.InputJsonValue;
    if (body.featured !== undefined) data.featured = Boolean(body.featured);
    if (body.status !== undefined) data.status = body.status;

    const product = await prisma.product.update({ where: { id }, data, include: categoryInclude });
    res.json({ product: serializeProduct(product) });
  }),
);

adminProductRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) throw notFound('Product not found.');

    // Keep the enquiry history: detach it from the product before removal.
    await prisma.$transaction([
      prisma.enquiry.updateMany({ where: { productId: id }, data: { productId: null } }),
      prisma.product.delete({ where: { id } }),
    ]);

    res.json({ ok: true });
  }),
);

adminProductRouter.post(
  '/:id/duplicate',
  asyncHandler(async (req, res) => {
    const source = await prisma.product.findUnique({ where: { id: req.params.id } });
    if (!source) throw notFound('Product not found.');

    const slug = await uniqueSlug(`${source.name}-copy`, async (candidate) => {
      const found = await prisma.product.findUnique({ where: { slug: candidate } });
      return Boolean(found);
    });

    const product = await prisma.product.create({
      data: {
        name: `${source.name} (copy)`,
        slug,
        sku: null,
        shortDescription: source.shortDescription,
        description: source.description,
        categoryId: source.categoryId,
        origin: source.origin,
        hsCode: source.hsCode,
        unit: source.unit,
        minOrderQty: source.minOrderQty,
        packaging: source.packaging,
        incoterms: source.incoterms,
        leadTime: source.leadTime,
        imageUrl: source.imageUrl,
        gallery: source.gallery,
        specs: source.specs === null ? Prisma.JsonNull : (source.specs as Prisma.InputJsonValue),
        featured: false,
        status: 'DRAFT',
      },
      include: categoryInclude,
    });

    res.status(201).json({ product: serializeProduct(product) });
  }),
);
