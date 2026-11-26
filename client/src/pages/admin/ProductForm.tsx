import { useEffect, useState } from 'react';
import { Icon } from '../../components/common/Icon';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Input, Select, Switch, Textarea } from '../../components/ui/form';
import { ApiError, api } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import type { Category, Product, ProductSpec, ProductStatus } from '../../lib/types';
import { slugify } from '../../lib/utils';

interface FormState {
  name: string;
  slug: string;
  sku: string;
  shortDescription: string;
  description: string;
  categoryId: string;
  origin: string;
  hsCode: string;
  unit: string;
  minOrderQty: string;
  packaging: string;
  incoterms: string;
  leadTime: string;
  imageUrl: string;
  gallery: string;
  featured: boolean;
  status: ProductStatus;
  specs: ProductSpec[];
}

const EMPTY: FormState = {
  name: '',
  slug: '',
  sku: '',
  shortDescription: '',
  description: '',
  categoryId: '',
  origin: '',
  hsCode: '',
  unit: 'MT',
  minOrderQty: '',
  packaging: '',
  incoterms: '',
  leadTime: '',
  imageUrl: '',
  gallery: '',
  featured: false,
  status: 'ACTIVE',
  specs: [],
};

const STATUS_OPTIONS = [
  { value: 'ACTIVE', label: 'Active — visible to buyers' },
  { value: 'DRAFT', label: 'Draft — hidden' },
  { value: 'ARCHIVED', label: 'Archived' },
];

const UNITS = ['MT', 'KG', 'PCS', 'SQM', 'CBM', 'CTN', 'BAG', 'ROLL', 'LTR'].map((value) => ({
  value,
  label: value,
}));

function toForm(product: Product | null): FormState {
  if (!product) return { ...EMPTY };
  return {
    name: product.name,
    slug: product.slug,
    sku: product.sku ?? '',
    shortDescription: product.shortDescription,
    description: product.description,
    categoryId: product.categoryId ?? '',
    origin: product.origin ?? '',
    hsCode: product.hsCode ?? '',
    unit: product.unit || 'MT',
    minOrderQty: product.minOrderQty ?? '',
    packaging: product.packaging ?? '',
    incoterms: product.incoterms ?? '',
    leadTime: product.leadTime ?? '',
    imageUrl: product.imageUrl ?? '',
    gallery: product.gallery.join('\n'),
    featured: product.featured,
    status: product.status,
    specs: product.specs.length ? product.specs : [],
  };
}

export function ProductForm({
  open,
  product,
  categories,
  onClose,
  onSaved,
}: {
  open: boolean;
  product: Product | null;
  categories: Category[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const toast = useToast();
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(toForm(product));
      setErrors({});
    }
  }, [open, product]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined as unknown as string }));
  };

  async function submit() {
    setSaving(true);
    setErrors({});
    try {
      const payload = {
        name: form.name,
        slug: form.slug || slugify(form.name),
        sku: form.sku,
        shortDescription: form.shortDescription,
        description: form.description,
        categoryId: form.categoryId,
        origin: form.origin,
        hsCode: form.hsCode,
        unit: form.unit,
        minOrderQty: form.minOrderQty,
        packaging: form.packaging,
        incoterms: form.incoterms,
        leadTime: form.leadTime,
        imageUrl: form.imageUrl,
        gallery: form.gallery
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
        specs: form.specs.filter((spec) => spec.label.trim() && spec.value.trim()),
        featured: form.featured,
        status: form.status,
      };

      if (product) {
        await api.put(`/admin/products/${product.id}`, payload, true);
        toast.success('Product updated', `${form.name} has been saved.`);
      } else {
        await api.post('/admin/products', payload, true);
        toast.success('Product created', `${form.name} has been added to the catalogue.`);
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
      size="lg"
      title={product ? 'Edit product' : 'Add product'}
      description={
        product
          ? 'Update the catalogue entry. Changes are visible to buyers immediately when active.'
          : 'Create a new catalogue entry. Only active products appear on the public site.'
      }
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={saving} sheen={false}>
            Cancel
          </Button>
          <Button variant="primary" onClick={submit} loading={saving}>
            {product ? 'Save changes' : 'Create product'}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Product name"
            required
            value={form.name}
            error={errors.name}
            onChange={(event) => set('name', event.target.value)}
            placeholder="e.g. Basmati Rice — Long Grain"
          />
          <Input
            label="SKU"
            value={form.sku}
            error={errors.sku}
            onChange={(event) => set('sku', event.target.value)}
            placeholder="Internal code (optional)"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="URL slug"
            value={form.slug}
            error={errors.slug}
            onChange={(event) => set('slug', event.target.value)}
            hint="Leave blank to generate from the name."
            placeholder="basmati-rice-long-grain"
          />
          <Select
            label="Category"
            options={[{ value: '', label: 'Uncategorised' }, ...categories.map((item) => ({ value: item.id, label: item.name }))]}
            value={form.categoryId}
            error={errors.categoryId}
            onChange={(event) => set('categoryId', event.target.value)}
          />
        </div>

        <Textarea
          label="Short description"
          required
          rows={2}
          value={form.shortDescription}
          error={errors.shortDescription}
          onChange={(event) => set('shortDescription', event.target.value)}
          hint="Shown on catalogue cards (10–320 characters)."
          placeholder="One or two lines summarising the product."
        />

        <Textarea
          label="Full description"
          required
          rows={5}
          value={form.description}
          error={errors.description}
          onChange={(event) => set('description', event.target.value)}
          placeholder="Specification, processing, packing and supply notes."
        />

        <div className="grid gap-5 sm:grid-cols-3">
          <Input
            label="Origin"
            value={form.origin}
            error={errors.origin}
            onChange={(event) => set('origin', event.target.value)}
            placeholder="e.g. South Asia"
          />
          <Input
            label="HS code"
            value={form.hsCode}
            error={errors.hsCode}
            onChange={(event) => set('hsCode', event.target.value)}
            placeholder="e.g. 1006.30"
          />
          <Select
            label="Unit"
            options={UNITS}
            value={form.unit}
            error={errors.unit}
            onChange={(event) => set('unit', event.target.value)}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Minimum order quantity"
            value={form.minOrderQty}
            error={errors.minOrderQty}
            onChange={(event) => set('minOrderQty', event.target.value)}
            placeholder="e.g. 1 x 20FT container"
          />
          <Input
            label="Packaging"
            value={form.packaging}
            error={errors.packaging}
            onChange={(event) => set('packaging', event.target.value)}
            placeholder="e.g. 25 kg / 50 kg PP"
          />
          <Input
            label="Incoterms"
            value={form.incoterms}
            error={errors.incoterms}
            onChange={(event) => set('incoterms', event.target.value)}
            placeholder="e.g. FOB · CFR · CIF"
          />
          <Input
            label="Lead time"
            value={form.leadTime}
            error={errors.leadTime}
            onChange={(event) => set('leadTime', event.target.value)}
            placeholder="e.g. 15–25 days from order"
          />
        </div>

        <Input
          label="Main image URL"
          value={form.imageUrl}
          error={errors.imageUrl}
          onChange={(event) => set('imageUrl', event.target.value)}
          placeholder="https://…"
        />

        <Textarea
          label="Gallery image URLs"
          rows={3}
          value={form.gallery}
          error={errors.gallery}
          onChange={(event) => set('gallery', event.target.value)}
          hint="One URL per line (up to 12)."
          placeholder="https://…"
        />

        {/* Specs */}
        <div>
          <div className="flex items-center justify-between">
            <span className="font-sans text-[10.5px] font-medium uppercase tracking-[0.16em] text-navy-900/60">
              Technical specification
            </span>
            <button
              type="button"
              onClick={() => set('specs', [...form.specs, { label: '', value: '' }])}
              className="inline-flex items-center gap-1.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.14em] text-gold-700 transition hover:text-gold-600"
            >
              <Icon name="Plus" className="h-3.5 w-3.5" />
              Add row
            </button>
          </div>

          <div className="mt-3 space-y-2.5">
            {form.specs.length === 0 ? (
              <p className="border border-dashed border-navy-900/15 bg-ivory-100 px-4 py-4 text-center text-[12px] text-navy-900/45">
                No specification rows yet.
              </p>
            ) : (
              form.specs.map((spec, index) => (
                <div key={index} className="flex items-center gap-2.5">
                  <input
                    value={spec.label}
                    onChange={(event) => {
                      const next = [...form.specs];
                      next[index] = { ...next[index], label: event.target.value };
                      set('specs', next);
                    }}
                    placeholder="Label (e.g. Moisture)"
                    className="h-10 w-1/3 rounded-[2px] border border-navy-900/15 bg-white px-3 text-[13px] outline-none transition focus:border-gold-500 focus:ring-2 focus:ring-gold-500/15"
                  />
                  <input
                    value={spec.value}
                    onChange={(event) => {
                      const next = [...form.specs];
                      next[index] = { ...next[index], value: event.target.value };
                      set('specs', next);
                    }}
                    placeholder="Value (e.g. 13% max)"
                    className="h-10 flex-1 rounded-[2px] border border-navy-900/15 bg-white px-3 text-[13px] outline-none transition focus:border-gold-500 focus:ring-2 focus:ring-gold-500/15"
                  />
                  <button
                    type="button"
                    onClick={() => set('specs', form.specs.filter((_, i) => i !== index))}
                    aria-label="Remove row"
                    className="flex h-10 w-10 shrink-0 items-center justify-center border border-navy-900/15 text-navy-900/45 transition hover:border-red-700/40 hover:text-red-700"
                  >
                    <Icon name="Trash2" className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="grid gap-5 border-t border-navy-900/10 pt-5 sm:grid-cols-2">
          <Switch
            checked={form.featured}
            onChange={(value) => set('featured', value)}
            label="Featured product"
            description="Highlight this product on the home page and catalogue."
          />
          <Select
            label="Status"
            options={STATUS_OPTIONS}
            value={form.status}
            onChange={(event) => set('status', event.target.value as ProductStatus)}
          />
        </div>
      </div>
    </Modal>
  );
}

export default ProductForm;
