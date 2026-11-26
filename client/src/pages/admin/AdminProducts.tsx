import { useCallback, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Icon } from '../../components/common/Icon';
import { SmartImage } from '../../components/common/SmartImage';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/form';
import { ConfirmDialog } from '../../components/ui/Modal';
import { EmptyState, ErrorState, LoadingBlock, Pagination } from '../../components/ui/Feedback';
import { ProductForm } from './ProductForm';
import { ApiError, api } from '../../lib/api';
import { useAsync, useDebounced } from '../../lib/hooks';
import { useToast } from '../../context/ToastContext';
import type { Category, Pagination as PaginationType, Product, ProductStatus } from '../../lib/types';
import { cn, formatDate } from '../../lib/utils';

const STATUS_META: Record<ProductStatus, { label: string; tone: 'success' | 'gold' | 'muted' }> = {
  ACTIVE: { label: 'Active', tone: 'success' },
  DRAFT: { label: 'Draft', tone: 'gold' },
  ARCHIVED: { label: 'Archived', tone: 'muted' },
};

const SORTS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'name', label: 'Name (A–Z)' },
];

const STATUS_FILTER = [
  { value: '', label: 'All statuses' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'DRAFT', label: 'Draft' },
  { value: 'ARCHIVED', label: 'Archived' },
];

export default function AdminProducts() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const status = params.get('status') ?? '';
  const categoryId = params.get('categoryId') ?? '';
  const sort = params.get('sort') ?? 'newest';
  const page = Math.max(1, Number(params.get('page') ?? '1') || 1);
  const debouncedQ = useDebounced(q, 350);

  const [editing, setEditing] = useState<Product | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Product | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const update = useCallback(
    (patch: Record<string, string | number | undefined>) => {
      const next = new URLSearchParams(params);
      Object.entries(patch).forEach(([key, value]) => {
        if (value === undefined || value === '') next.delete(key);
        else next.set(key, String(value));
      });
      setParams(next, { replace: true });
    },
    [params, setParams],
  );

  const categoriesQuery = useAsync(
    (signal) => api.get<{ categories: Category[] }>('/admin/categories', true, signal),
    [],
  );

  const query = (() => {
    const search = new URLSearchParams();
    if (debouncedQ) search.set('q', debouncedQ);
    if (status) search.set('status', status);
    if (categoryId) search.set('categoryId', categoryId);
    search.set('sort', sort);
    search.set('page', String(page));
    search.set('limit', '12');
    return search.toString();
  })();

  const productsQuery = useAsync(
    (signal) => api.get<{ products: Product[]; pagination: PaginationType }>(`/admin/products?${query}`, true, signal),
    [query],
  );

  const categories = categoriesQuery.data?.categories ?? [];
  const products = productsQuery.data?.products ?? [];
  const pagination = productsQuery.data?.pagination;

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    setFormOpen(true);
  };

  const duplicate = async (product: Product) => {
    setBusyId(product.id);
    try {
      await api.post(`/admin/products/${product.id}/duplicate`, {}, true);
      toast.success('Product duplicated', 'A draft copy has been created.');
      productsQuery.reload();
    } catch (error) {
      toast.error('Could not duplicate', error instanceof ApiError ? error.message : 'Please try again.');
    } finally {
      setBusyId(null);
    }
  };

  const remove = async () => {
    if (!pendingDelete) return;
    setBusyId(pendingDelete.id);
    try {
      await api.del(`/admin/products/${pendingDelete.id}`, true);
      toast.success('Product deleted', `${pendingDelete.name} has been removed.`);
      setPendingDelete(null);
      productsQuery.reload();
    } catch (error) {
      toast.error('Could not delete', error instanceof ApiError ? error.message : 'Please try again.');
    } finally {
      setBusyId(null);
    }
  };

  const toggleStatus = async (product: Product) => {
    const next: ProductStatus = product.status === 'ACTIVE' ? 'DRAFT' : 'ACTIVE';
    setBusyId(product.id);
    try {
      await api.put(`/admin/products/${product.id}`, { status: next }, true);
      toast.success(next === 'ACTIVE' ? 'Product activated' : 'Product hidden', product.name);
      productsQuery.reload();
    } catch (error) {
      toast.error('Could not update', error instanceof ApiError ? error.message : 'Please try again.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col gap-4 border border-navy-900/10 bg-white p-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="grid w-full gap-4 sm:grid-cols-2 lg:max-w-3xl lg:grid-cols-4">
          <Input
            iconName="Search"
            placeholder="Search products…"
            value={q}
            onChange={(event) => update({ q: event.target.value, page: undefined })}
            aria-label="Search products"
          />
          <Select
            options={STATUS_FILTER}
            value={status}
            onChange={(event) => update({ status: event.target.value, page: undefined })}
            aria-label="Filter by status"
          />
          <Select
            options={[{ value: '', label: 'All categories' }, ...categories.map((item) => ({ value: item.id, label: item.name }))]}
            value={categoryId}
            onChange={(event) => update({ categoryId: event.target.value, page: undefined })}
            aria-label="Filter by category"
          />
          <Select
            options={SORTS}
            value={sort}
            onChange={(event) => update({ sort: event.target.value, page: undefined })}
            aria-label="Sort"
          />
        </div>

        <Button variant="gold" onClick={openCreate} iconLeft={<Icon name="Plus" className="h-4 w-4" />} className="shrink-0">
          Add product
        </Button>
      </div>

      {/* List */}
      <div className="border border-navy-900/10 bg-white">
        <div className="flex items-center justify-between border-b border-navy-900/10 px-5 py-4">
          <p className="font-sans text-[11px] uppercase tracking-[0.16em] text-navy-900/50">
            {productsQuery.loading ? 'Loading' : `${pagination?.total ?? products.length} products`}
          </p>
          <Link
            to="/products"
            className="hidden items-center gap-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.14em] text-navy-900/50 transition-colors hover:text-gold-600 sm:inline-flex"
          >
            View public catalogue
            <Icon name="ExternalLink" className="h-3.5 w-3.5" />
          </Link>
        </div>

        {productsQuery.error ? (
          <div className="p-6">
            <ErrorState message={productsQuery.error} onRetry={productsQuery.reload} />
          </div>
        ) : productsQuery.loading ? (
          <LoadingBlock label="Loading products" />
        ) : products.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Icon name="Package" className="h-5 w-5" />}
              title="No products yet"
              message="Add your first catalogue product, or adjust the filters above."
              action={
                <Button variant="primary" onClick={openCreate} iconLeft={<Icon name="Plus" className="h-4 w-4" />}>
                  Add product
                </Button>
              }
            />
          </div>
        ) : (
          <ul className="divide-y divide-navy-900/8">
            {products.map((product) => {
              const meta = STATUS_META[product.status];
              const busy = busyId === product.id;
              return (
                <li
                  key={product.id}
                  className={cn(
                    'grid gap-4 px-5 py-4 transition-colors duration-300 hover:bg-ivory-100 lg:grid-cols-[64px_1fr_150px_130px_120px] lg:items-center',
                    busy && 'opacity-60',
                  )}
                >
                  <SmartImage
                    src={product.imageUrl}
                    alt={product.name}
                    ratio="aspect-square"
                    wrapperClassName="h-16 w-16 border border-navy-900/10"
                  />

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/products/${product.slug}`}
                        className="font-serif text-[18px] leading-snug text-navy-900 transition-colors hover:text-gold-700"
                      >
                        {product.name}
                      </Link>
                      {product.featured ? (
                        <Badge tone="gold" icon={<Icon name="Sparkles" className="h-3 w-3" />}>
                          Featured
                        </Badge>
                      ) : null}
                    </div>
                    <p className="mt-1 line-clamp-1 text-[12px] text-navy-900/50">{product.shortDescription}</p>
                    <p className="mt-1 font-sans text-[10.5px] uppercase tracking-[0.1em] text-navy-900/35">
                      {product.sku ? `${product.sku} · ` : ''}
                      {product.category?.name ?? 'Uncategorised'} · {product.unit}
                      {product.origin ? ` · ${product.origin}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 lg:block">
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                  </div>

                  <div className="font-sans text-[11px] text-navy-900/45">
                    <span className="lg:hidden">Updated </span>
                    {formatDate(product.updatedAt)}
                  </div>

                  <div className="flex items-center gap-1.5 lg:justify-end">
                    <button
                      type="button"
                      onClick={() => toggleStatus(product)}
                      disabled={busy}
                      title={product.status === 'ACTIVE' ? 'Hide from catalogue' : 'Publish to catalogue'}
                      aria-label={product.status === 'ACTIVE' ? 'Hide product' : 'Publish product'}
                      className="flex h-9 w-9 items-center justify-center border border-navy-900/12 text-navy-900/60 transition-colors hover:border-navy-900/40 hover:text-navy-900 disabled:opacity-40"
                    >
                      <Icon name={product.status === 'ACTIVE' ? 'EyeOff' : 'Eye'} className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(product)}
                      disabled={busy}
                      title="Edit product"
                      aria-label="Edit product"
                      className="flex h-9 w-9 items-center justify-center border border-navy-900/12 text-navy-900/60 transition-colors hover:border-navy-900/40 hover:text-navy-900 disabled:opacity-40"
                    >
                      <Icon name="Pencil" className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicate(product)}
                      disabled={busy}
                      title="Duplicate product"
                      aria-label="Duplicate product"
                      className="flex h-9 w-9 items-center justify-center border border-navy-900/12 text-navy-900/60 transition-colors hover:border-navy-900/40 hover:text-navy-900 disabled:opacity-40"
                    >
                      <Icon name={busy ? 'Loader2' : 'RefreshCw'} className={cn('h-4 w-4', busy && 'animate-spin')} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(product)}
                      disabled={busy}
                      title="Delete product"
                      aria-label="Delete product"
                      className="flex h-9 w-9 items-center justify-center border border-navy-900/12 text-navy-900/60 transition-colors hover:border-red-700/40 hover:text-red-700 disabled:opacity-40"
                    >
                      <Icon name="Trash2" className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {pagination && pagination.pages > 1 ? (
          <div className="border-t border-navy-900/10 px-5 py-5">
            <Pagination page={page} pages={pagination.pages} onChange={(next) => update({ page: next })} />
          </div>
        ) : null}
      </div>

      <ProductForm
        open={formOpen}
        product={editing}
        categories={categories}
        onClose={() => setFormOpen(false)}
        onSaved={() => productsQuery.reload()}
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={remove}
        busy={Boolean(busyId && pendingDelete && busyId === pendingDelete.id)}
        title="Delete product?"
        message={`“${pendingDelete?.name ?? ''}” will be permanently removed. Enquiries that referenced it are kept.`}
        confirmLabel="Delete product"
      />
    </div>
  );
}
