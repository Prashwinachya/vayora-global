import type { Category, Product } from '../generated/prisma/client.js';

export type ProductWithCategory = Product & { category?: Category | null };

export function serializeCategory(category: Category) {
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    icon: category.icon,
    sortOrder: category.sortOrder,
  };
}

export function serializeProduct(product: ProductWithCategory) {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    sku: product.sku,
    shortDescription: product.shortDescription,
    description: product.description,
    origin: product.origin,
    hsCode: product.hsCode,
    unit: product.unit,
    minOrderQty: product.minOrderQty,
    packaging: product.packaging,
    incoterms: product.incoterms,
    leadTime: product.leadTime,
    imageUrl: product.imageUrl,
    gallery: product.gallery ?? [],
    specs: (product.specs ?? []) as Array<{ label: string; value: string }>,
    featured: product.featured,
    status: product.status,
    categoryId: product.categoryId,
    category: product.category ? serializeCategory(product.category) : null,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
}

export type SerializedProduct = ReturnType<typeof serializeProduct>;
export type SerializedCategory = ReturnType<typeof serializeCategory>;
