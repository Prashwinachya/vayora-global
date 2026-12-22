import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Icon } from '../components/common/Icon';
import { Reveal } from '../components/common/Reveal';
import { PageHero } from '../components/common/PageHero';
import { Section } from '../components/common/Section';
import { Seo } from '../components/common/Seo';
import { ProductCard } from '../components/catalogue/ProductCard';
import { CtaBand } from '../components/layout/CtaBand';
import { Button } from '../components/ui/Button';
import { Input, Select } from '../components/ui/form';
import { EmptyState, ErrorState, Pagination, ProductCardSkeleton } from '../components/ui/Feedback';
import { api } from '../lib/api';
import { useAsync, useDebounced } from '../lib/hooks';
import { PHOTO } from '../lib/media';
import type { Category, Pagination as PaginationType, Product } from '../lib/types';
import { cn } from '../lib/utils';

const SORTS = [
  { value: 'featured', label: 'Featured first' },
  { value: 'name', label: 'Name (A–Z)' },
  { value: 'newest', label: 'Newest' },
];

const PAGE_SIZE = 9;

export default function Products() {
  const [params, setParams] = useSearchParams();

  const q = params.get('q') ?? '';
  const category = params.get('category') ?? '';
  const sort = params.get('sort') ?? 'featured';
  const page = Math.max(1, Number(params.get('page') ?? '1') || 1);

  const debouncedQ = useDebounced(q, 380);

  const update = useCallback(
    (patch: Record<string, string | number | undefined>) => {
      const next = new URLSearchParams(params);
      Object.entries(patch).forEach(([key, value]) => {
        if (value === undefined || value === '' ) next.delete(key);
        else next.set(key, String(value));
      });
      setParams(next, { replace: true });
    },
    [params, setParams],
  );

  const categoriesQuery = useAsync(
    (signal) => api.get<{ categories: Category[] }>('/categories', false, signal),
    [],
  );

  const query = useMemo(() => {
    const search = new URLSearchParams();
    if (debouncedQ) search.set('q', debouncedQ);
    if (category) search.set('category', category);
    if (sort) search.set('sort', sort);
    search.set('page', String(page));
    search.set('limit', String(PAGE_SIZE));
    return search.toString();
  }, [debouncedQ, category, sort, page]);

  const productsQuery = useAsync(
    (signal) =>
      api.get<{ products: Product[]; pagination: PaginationType }>(`/products?${query}`, false, signal),
    [query],
  );

  const categories = categoriesQuery.data?.categories ?? [];
  const products = productsQuery.data?.products ?? [];
  const pagination = productsQuery.data?.pagination;

  const hasFilters = Boolean(q || category || sort !== 'featured');

  return (
    <>
      <Seo
        title="Products"
        description="Browse the VAYORA GLOBAL catalogue of traded commodities and industrial goods — searchable by category, origin and specification."
        image={PHOTO.warehouseRows}
      />

      <PageHero
        kicker="Catalogue"
        title="Goods we source, trade and move."
        subtitle="A representative catalogue of the commodity and industrial lines we handle. Search by product, browse by category, and enquire against your own specification."
        image={PHOTO.warehouseRows}
      />

      {/* Filter bar ------------------------------------------------- */}
      <div className="sticky top-[var(--header-height)] z-30 border-b border-navy-900/10 glass-ivory">
        <div className="shell py-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="grid w-full gap-4 sm:grid-cols-[1.6fr_1fr] lg:max-w-2xl">
              <Input
                iconName="Search"
                placeholder="Search products, origins, HS codes…"
                value={q}
                onChange={(event) => update({ q: event.target.value, page: undefined })}
                aria-label="Search products"
              />
              <Select
                options={[{ value: '', label: 'All categories' }, ...categories.map((item) => ({ value: item.slug, label: item.name }))]}
                value={category}
                onChange={(event) => update({ category: event.target.value, page: undefined })}
                aria-label="Filter by category"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="w-48">
                <Select
                  options={SORTS}
                  value={sort}
                  onChange={(event) => update({ sort: event.target.value, page: undefined })}
                  aria-label="Sort products"
                />
              </div>
              {hasFilters ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setParams(new URLSearchParams(), { replace: true })}
                  iconLeft={<Icon name="X" className="h-3.5 w-3.5" />}
                  sheen={false}
                >
                  Clear
                </Button>
              ) : null}
            </div>
          </div>

          {categoriesQuery.error ? (
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-navy-900/55" role="status">
              <span>Categories are temporarily unavailable. Product search is still available.</span>
              <button
                type="button"
                onClick={categoriesQuery.reload}
                className="font-medium uppercase tracking-[0.12em] text-gold-700 transition-colors hover:text-gold-600"
              >
                Retry
              </button>
            </div>
          ) : null}

          {categories.length ? (
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => update({ category: undefined, page: undefined })}
                className={cn(
                  'border px-3.5 py-1.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.14em] transition-colors duration-400',
                  !category
                    ? 'border-navy-900 bg-navy-900 text-white'
                    : 'border-navy-900/15 text-navy-900/60 hover:border-navy-900/40',
                )}
              >
                All
              </button>
              {categories.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => update({ category: item.slug, page: undefined })}
                  className={cn(
                    'inline-flex items-center gap-2 border px-3.5 py-1.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.14em] transition-colors duration-400',
                    category === item.slug
                      ? 'border-navy-900 bg-navy-900 text-white'
                      : 'border-navy-900/15 text-navy-900/60 hover:border-navy-900/40',
                  )}
                >
                  <Icon name={item.icon} className="h-3.5 w-3.5" />
                  {item.name}
                  {typeof item.productCount === 'number' ? (
                    <span className="text-navy-900/35">{item.productCount}</span>
                  ) : null}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      <Section tone="ivory" size="md">
        <div className="shell">
          <div className="mb-8 flex items-baseline justify-between gap-4">
            <p className="font-sans text-[11px] uppercase tracking-[0.18em] text-navy-900/50">
              {productsQuery.loading
                ? 'Searching the catalogue'
                : `${pagination?.total ?? products.length} product${(pagination?.total ?? 0) === 1 ? '' : 's'}`}
            </p>
            {debouncedQ ? (
              <p className="text-[12.5px] text-navy-900/50">
                Results for “<span className="text-navy-900">{debouncedQ}</span>”
              </p>
            ) : null}
          </div>

          {productsQuery.error ? (
            <ErrorState message={productsQuery.error} onRetry={productsQuery.reload} className="py-8" />
          ) : productsQuery.loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <ProductCardSkeleton key={index} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              icon={<Icon name="Search" className="h-5 w-5" />}
              title="No products match those filters"
              message="Try a different search term or clear the filters to see the full catalogue."
              action={
                <Button variant="outline" onClick={() => setParams(new URLSearchParams(), { replace: true })}>
                  Clear filters
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => (
                  <Reveal key={product.id} direction="up">
                    <ProductCard product={product} className="h-full" />
                  </Reveal>
                ))}
              </div>

              <div className="mt-14">
                <Pagination
                  page={page}
                  pages={pagination?.pages ?? 1}
                  onChange={(next) => {
                    update({ page: next });
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              </div>
            </>
          )}
        </div>
      </Section>

      <CtaBand
        kicker="Cannot find it?"
        title="If you can specify it, we can source it."
        text="Our catalogue is a sample. Tell us the product, grade and volume you need and we will find and price it."
        image={PHOTO.qualityInspection}
      />
    </>
  );
}
