import { useEffect, useState } from 'react';
import { Icon } from '../../components/common/Icon';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { IconPicker, Input, Textarea } from '../../components/ui/form';
import { ConfirmDialog, Modal } from '../../components/ui/Modal';
import { EmptyState, ErrorState, LoadingBlock } from '../../components/ui/Feedback';
import { ApiError, api } from '../../lib/api';
import { useAsync } from '../../lib/hooks';
import { useToast } from '../../context/ToastContext';
import type { Category } from '../../lib/types';
import { slugify } from '../../lib/utils';

interface FormState {
  name: string;
  slug: string;
  description: string;
  icon: string;
  sortOrder: string;
}

const EMPTY: FormState = { name: '', slug: '', description: '', icon: '', sortOrder: '0' };

function CategoryForm({
  open,
  category,
  onClose,
  onSaved,
}: {
  open: boolean;
  category: Category | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const toast = useToast();
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setForm(
      category
        ? {
            name: category.name,
            slug: category.slug,
            description: category.description ?? '',
            icon: category.icon ?? '',
            sortOrder: String(category.sortOrder ?? 0),
          }
        : { ...EMPTY },
    );
  }, [open, category]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: '' }));
  };

  async function submit() {
    setSaving(true);
    setErrors({});
    try {
      const payload = {
        name: form.name,
        slug: form.slug ? slugify(form.slug) : '',
        description: form.description,
        icon: form.icon,
        sortOrder: Number(form.sortOrder) || 0,
      };

      if (category) {
        await api.put(`/admin/categories/${category.id}`, payload, true);
        toast.success('Category updated', `${form.name} has been saved.`);
      } else {
        await api.post('/admin/categories', payload, true);
        toast.success('Category created', `${form.name} is now available for products.`);
      }
      onSaved();
      onClose();
    } catch (caught) {
      if (caught instanceof ApiError) {
        if (caught.fields) setErrors(caught.fields);
        toast.error('Could not save', caught.message);
      } else {
        toast.error('Could not save', 'Please try again.');
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={category ? 'Edit category' : 'Add category'}
      description="Categories group the catalogue and power the filters buyers use to browse."
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={saving} sheen={false}>
            Cancel
          </Button>
          <Button variant="primary" onClick={submit} loading={saving}>
            {category ? 'Save changes' : 'Create category'}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <Input
          label="Category name"
          required
          value={form.name}
          error={errors.name}
          onChange={(event) => set('name', event.target.value)}
          placeholder="e.g. Agro Commodities"
        />
        <Input
          label="URL slug"
          value={form.slug}
          error={errors.slug}
          onChange={(event) => set('slug', event.target.value)}
          hint="Leave blank to generate from the name."
          placeholder="agro-commodities"
        />
        <Textarea
          label="Description"
          rows={3}
          value={form.description}
          error={errors.description}
          onChange={(event) => set('description', event.target.value)}
          hint="A short line used on category cards (max 400 characters)."
          placeholder="Grains, pulses, oilseeds and nuts sourced directly from producing regions."
        />
        <IconPicker
          label="Icon"
          value={form.icon}
          onChange={(value) => set('icon', value)}
          hint="Shown beside the category on the public site."
        />
        <Input
          label="Display order"
          type="number"
          min={0}
          max={999}
          value={form.sortOrder}
          error={errors.sortOrder}
          onChange={(event) => set('sortOrder', event.target.value)}
          hint="Lower numbers appear first."
        />
      </div>
    </Modal>
  );
}

export default function AdminCategories() {
  const toast = useToast();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Category | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const query = useAsync(
    (signal) => api.get<{ categories: Category[] }>('/admin/categories', true, signal),
    [],
  );

  const categories = query.data?.categories ?? [];

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (category: Category) => {
    setEditing(category);
    setFormOpen(true);
  };

  const remove = async () => {
    if (!pendingDelete) return;
    setBusyId(pendingDelete.id);
    try {
      await api.del(`/admin/categories/${pendingDelete.id}`, true);
      toast.success('Category deleted', `${pendingDelete.name} has been removed.`);
      setPendingDelete(null);
      query.reload();
    } catch (error) {
      toast.error('Could not delete', error instanceof ApiError ? error.message : 'Please try again.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border border-navy-900/10 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-sans text-[11px] uppercase tracking-[0.16em] text-navy-900/50">
            {query.loading ? 'Loading' : `${categories.length} categories`}
          </p>
          <p className="mt-1 text-[12.5px] text-navy-900/50">
            Categories control how the catalogue is filtered on the public site.
          </p>
        </div>
        <Button variant="gold" onClick={openCreate} iconLeft={<Icon name="Plus" className="h-4 w-4" />}>
          Add category
        </Button>
      </div>

      {query.error ? (
        <ErrorState message={query.error} onRetry={query.reload} />
      ) : query.loading ? (
        <LoadingBlock label="Loading categories" />
      ) : categories.length === 0 ? (
        <EmptyState
          icon={<Icon name="Tag" className="h-5 w-5" />}
          title="No categories yet"
          message="Create your first category to organise the catalogue."
          action={
            <Button variant="primary" onClick={openCreate} iconLeft={<Icon name="Plus" className="h-4 w-4" />}>
              Add category
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => {
            const busy = busyId === category.id;
            return (
              <li
                key={category.id}
                className={`flex flex-col border border-navy-900/10 bg-white p-5 transition-opacity duration-300 ${
                  busy ? 'opacity-60' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-navy-900/12 bg-ivory-200 text-navy-900/70">
                    <Icon name={category.icon} className="h-5 w-5" />
                  </span>
                  <Badge tone="ivory">
                    {category.productCount ?? 0} {(category.productCount ?? 0) === 1 ? 'product' : 'products'}
                  </Badge>
                </div>

                <h3 className="mt-4 font-serif text-[21px] leading-snug text-navy-900">{category.name}</h3>
                <p className="mt-1 font-mono text-[11px] lowercase tracking-wide text-navy-900/40">
                  /{category.slug}
                </p>
                <p className="mt-3 line-clamp-3 flex-1 text-[12.5px] leading-relaxed text-navy-900/55">
                  {category.description ?? 'No description yet.'}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-navy-900/8 pt-4">
                  <span className="font-sans text-[10.5px] uppercase tracking-[0.14em] text-navy-900/40">
                    Order {category.sortOrder}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(category)}
                      disabled={busy}
                      title="Edit category"
                      aria-label={`Edit ${category.name}`}
                      className="flex h-9 w-9 items-center justify-center border border-navy-900/12 text-navy-900/60 transition-colors hover:border-navy-900/40 hover:text-navy-900 disabled:opacity-40"
                    >
                      <Icon name="Pencil" className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(category)}
                      disabled={busy}
                      title="Delete category"
                      aria-label={`Delete ${category.name}`}
                      className="flex h-9 w-9 items-center justify-center border border-navy-900/12 text-navy-900/60 transition-colors hover:border-red-700/40 hover:text-red-700 disabled:opacity-40"
                    >
                      <Icon name="Trash2" className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <CategoryForm
        open={formOpen}
        category={editing}
        onClose={() => setFormOpen(false)}
        onSaved={query.reload}
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={remove}
        busy={Boolean(busyId && pendingDelete && busyId === pendingDelete.id)}
        title="Delete category?"
        message={`“${pendingDelete?.name ?? ''}” will be permanently removed. Categories that still contain products cannot be deleted.`}
        confirmLabel="Delete category"
      />
    </div>
  );
}
