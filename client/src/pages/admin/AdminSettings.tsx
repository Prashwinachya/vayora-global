import { useEffect, useState, type ReactNode } from 'react';
import { Icon } from '../../components/common/Icon';
import { Button } from '../../components/ui/Button';
import { IconPicker, Input, Textarea } from '../../components/ui/form';
import { ErrorState, LoadingBlock } from '../../components/ui/Feedback';
import { ApiError, api } from '../../lib/api';
import { useAsync } from '../../lib/hooks';
import { useSettings } from '../../context/SettingsContext';
import { useToast } from '../../context/ToastContext';
import type { SiteCapability, SiteSettings, SiteSocial, SiteValue } from '../../lib/types';
import { cn } from '../../lib/utils';

interface FormState {
  companyName: string;
  legalName: string;
  tagline: string;
  intro: string;
  aboutText: string;
  mission: string;
  vision: string;
  email: string;
  phone: string;
  whatsapp: string;
  addressLine: string;
  city: string;
  country: string;
  postalCode: string;
  values: SiteValue[];
  socials: SiteSocial[];
  capabilities: SiteCapability[];
}

const EMPTY: FormState = {
  companyName: '',
  legalName: '',
  tagline: '',
  intro: '',
  aboutText: '',
  mission: '',
  vision: '',
  email: '',
  phone: '',
  whatsapp: '',
  addressLine: '',
  city: '',
  country: '',
  postalCode: '',
  values: [],
  socials: [],
  capabilities: [],
};

function toForm(settings: SiteSettings): FormState {
  return {
    companyName: settings.companyName ?? '',
    legalName: settings.legalName ?? '',
    tagline: settings.tagline ?? '',
    intro: settings.intro ?? '',
    aboutText: settings.aboutText ?? '',
    mission: settings.mission ?? '',
    vision: settings.vision ?? '',
    email: settings.email ?? '',
    phone: settings.phone ?? '',
    whatsapp: settings.whatsapp ?? '',
    addressLine: settings.addressLine ?? '',
    city: settings.city ?? '',
    country: settings.country ?? '',
    postalCode: settings.postalCode ?? '',
    values: settings.values ?? [],
    socials: settings.socials ?? [],
    capabilities: settings.capabilities ?? [],
  };
}

function Panel({
  title,
  description,
  children,
  action,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="border border-navy-900/10 bg-white">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-navy-900/10 px-5 py-4 sm:px-6">
        <div>
          <h2 className="font-serif text-[19px] leading-tight text-navy-900">{title}</h2>
          {description ? <p className="mt-1 text-[12px] text-navy-900/50">{description}</p> : null}
        </div>
        {action}
      </header>
      <div className="px-5 py-5 sm:px-6">{children}</div>
    </section>
  );
}

function RemoveButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="flex h-10 w-10 shrink-0 items-center justify-center border border-navy-900/15 text-navy-900/45 transition hover:border-red-700/40 hover:text-red-700"
    >
      <Icon name="Trash2" className="h-4 w-4" />
    </button>
  );
}

const ROW_INPUT =
  'h-10 rounded-[2px] border border-navy-900/15 bg-white px-3 text-[13px] outline-none transition focus:border-gold-500 focus:ring-2 focus:ring-gold-500/15';

export default function AdminSettings() {
  const toast = useToast();
  const { reload } = useSettings();
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const query = useAsync((signal) => api.get<{ settings: SiteSettings }>('/admin/settings', true, signal), []);

  useEffect(() => {
    if (query.data?.settings) setForm(toForm(query.data.settings));
  }, [query.data]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const save = async () => {
    setSaving(true);
    setErrors({});
    try {
      const payload = {
        companyName: form.companyName,
        legalName: form.legalName,
        tagline: form.tagline,
        intro: form.intro,
        aboutText: form.aboutText,
        mission: form.mission,
        vision: form.vision,
        email: form.email,
        phone: form.phone,
        whatsapp: form.whatsapp,
        addressLine: form.addressLine,
        city: form.city,
        country: form.country,
        postalCode: form.postalCode,
        values: form.values.filter((item) => item.title.trim() && item.description.trim()),
        socials: form.socials.filter((item) => item.label.trim() && item.url.trim()),
        capabilities: form.capabilities.filter((item) => item.label.trim() && item.value.trim()),
      };

      await api.put('/admin/settings', payload, true);
      toast.success('Company profile saved', 'The public site has been updated.');
      reload();
      query.reload();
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
  };

  if (query.error) return <ErrorState message={query.error} onRetry={query.reload} />;
  if (query.loading && !query.data) return <LoadingBlock label="Loading company profile" />;

  return (
    <div className="space-y-6 pb-24">
      <div className="flex flex-col gap-3 border border-gold-500/30 bg-gold-500/[0.06] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[12.5px] leading-relaxed text-navy-900/75">
          Every field here is editable and appears across the public website. Leave a field blank to hide it.
        </p>
        <Button variant="gold" onClick={save} loading={saving} className="shrink-0">
          Save changes
        </Button>
      </div>

      <Panel title="Identity" description="Company name and the words that introduce it.">
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Company name"
            required
            value={form.companyName}
            error={errors.companyName}
            onChange={(event) => set('companyName', event.target.value)}
            placeholder="VAYORA GLOBAL"
          />
          <Input
            label="Legal name"
            value={form.legalName}
            error={errors.legalName}
            onChange={(event) => set('legalName', event.target.value)}
            hint="Optional registered entity name."
            placeholder="Vayora Global Trading LLC"
          />
        </div>
        <div className="mt-5">
          <Input
            label="Tagline"
            value={form.tagline}
            error={errors.tagline}
            onChange={(event) => set('tagline', event.target.value)}
            placeholder="Beyond Borders. Beyond Business."
          />
        </div>
        <div className="mt-5">
          <Textarea
            label="Introduction"
            rows={3}
            value={form.intro}
            error={errors.intro}
            onChange={(event) => set('intro', event.target.value)}
            hint="A short paragraph shown in the home hero and site metadata."
            placeholder="An international import and export house built on precision, transparency and dependable delivery."
          />
        </div>
      </Panel>

      <Panel title="Story, mission & vision" description="Longer copy used on the About page.">
        <div className="space-y-5">
          <Textarea
            label="About us"
            rows={6}
            value={form.aboutText}
            error={errors.aboutText}
            onChange={(event) => set('aboutText', event.target.value)}
            hint="Separate paragraphs with a blank line."
          />
          <div className="grid gap-5 lg:grid-cols-2">
            <Textarea
              label="Mission"
              rows={5}
              value={form.mission}
              error={errors.mission}
              onChange={(event) => set('mission', event.target.value)}
            />
            <Textarea
              label="Vision"
              rows={5}
              value={form.vision}
              error={errors.vision}
              onChange={(event) => set('vision', event.target.value)}
            />
          </div>
        </div>
      </Panel>

      <Panel title="Contact details" description="Only the details you enter are shown publicly.">
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="E-mail"
            type="email"
            value={form.email}
            error={errors.email}
            onChange={(event) => set('email', event.target.value)}
            placeholder="trade@example.com"
          />
          <Input
            label="Phone"
            value={form.phone}
            error={errors.phone}
            onChange={(event) => set('phone', event.target.value)}
            placeholder="+00 000 000 0000"
          />
          <Input
            label="WhatsApp number"
            value={form.whatsapp}
            error={errors.whatsapp}
            onChange={(event) => set('whatsapp', event.target.value)}
            hint="Include the country code, e.g. 971500000000."
            placeholder="971500000000"
          />
          <Input
            label="Postal code"
            value={form.postalCode}
            error={errors.postalCode}
            onChange={(event) => set('postalCode', event.target.value)}
          />
        </div>
        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          <Input
            label="Address line"
            className="sm:col-span-1"
            value={form.addressLine}
            error={errors.addressLine}
            onChange={(event) => set('addressLine', event.target.value)}
          />
          <Input label="City" value={form.city} error={errors.city} onChange={(event) => set('city', event.target.value)} />
          <Input
            label="Country"
            value={form.country}
            error={errors.country}
            onChange={(event) => set('country', event.target.value)}
          />
        </div>
      </Panel>

      <Panel
        title="Values"
        description="Principles shown on the About page."
        action={
          <button
            type="button"
            onClick={() => set('values', [...form.values, { title: '', description: '', icon: '' }])}
            className="inline-flex items-center gap-1.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.14em] text-gold-700 transition hover:text-gold-600"
          >
            <Icon name="Plus" className="h-3.5 w-3.5" />
            Add value
          </button>
        }
      >
        {form.values.length === 0 ? (
          <p className="border border-dashed border-navy-900/15 bg-ivory-100 px-4 py-4 text-center text-[12px] text-navy-900/45">
            No values added yet.
          </p>
        ) : (
          <div className="space-y-4">
            {form.values.map((value, index) => (
              <div key={index} className="grid gap-3 border border-navy-900/10 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-start">
                <div>
                  <input
                    value={value.title}
                    onChange={(event) => {
                      const next = [...form.values];
                      next[index] = { ...next[index], title: event.target.value };
                      set('values', next);
                    }}
                    placeholder="Title (e.g. Transparency)"
                    className={cn(ROW_INPUT, 'w-full')}
                  />
                  <div className="mt-3">
                    <IconPicker
                      value={value.icon ?? ''}
                      onChange={(icon) => {
                        const next = [...form.values];
                        next[index] = { ...next[index], icon };
                        set('values', next);
                      }}
                    />
                  </div>
                </div>
                <textarea
                  value={value.description}
                  rows={3}
                  onChange={(event) => {
                    const next = [...form.values];
                    next[index] = { ...next[index], description: event.target.value };
                    set('values', next);
                  }}
                  placeholder="A short description of this principle."
                  className="w-full resize-y rounded-[2px] border border-navy-900/15 bg-white px-3 py-2.5 text-[13px] leading-relaxed outline-none transition focus:border-gold-500 focus:ring-2 focus:ring-gold-500/15"
                />
                <RemoveButton
                  label="Remove value"
                  onClick={() => set('values', form.values.filter((_, i) => i !== index))}
                />
              </div>
            ))}
          </div>
        )}
      </Panel>

      <Panel
        title="Capabilities"
        description="Factual operating figures and coverage (label + value)."
        action={
          <button
            type="button"
            onClick={() => set('capabilities', [...form.capabilities, { label: '', value: '', note: '' }])}
            className="inline-flex items-center gap-1.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.14em] text-gold-700 transition hover:text-gold-600"
          >
            <Icon name="Plus" className="h-3.5 w-3.5" />
            Add capability
          </button>
        }
      >
        {form.capabilities.length === 0 ? (
          <p className="border border-dashed border-navy-900/15 bg-ivory-100 px-4 py-4 text-center text-[12px] text-navy-900/45">
            No capabilities added yet.
          </p>
        ) : (
          <div className="space-y-3">
            {form.capabilities.map((item, index) => (
              <div key={index} className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <input
                  value={item.label}
                  onChange={(event) => {
                    const next = [...form.capabilities];
                    next[index] = { ...next[index], label: event.target.value };
                    set('capabilities', next);
                  }}
                  placeholder="Label (e.g. Modes of transport)"
                  className={cn(ROW_INPUT, 'sm:w-1/3')}
                />
                <input
                  value={item.value}
                  onChange={(event) => {
                    const next = [...form.capabilities];
                    next[index] = { ...next[index], value: event.target.value };
                    set('capabilities', next);
                  }}
                  placeholder="Value (e.g. Sea · Air · Road)"
                  className={cn(ROW_INPUT, 'sm:flex-1')}
                />
                <input
                  value={item.note ?? ''}
                  onChange={(event) => {
                    const next = [...form.capabilities];
                    next[index] = { ...next[index], note: event.target.value };
                    set('capabilities', next);
                  }}
                  placeholder="Note (optional)"
                  className={cn(ROW_INPUT, 'sm:w-1/4')}
                />
                <RemoveButton
                  label="Remove capability"
                  onClick={() => set('capabilities', form.capabilities.filter((_, i) => i !== index))}
                />
              </div>
            ))}
          </div>
        )}
      </Panel>

      <Panel
        title="Social & company links"
        description="Displayed in the site footer when a label and URL are provided."
        action={
          <button
            type="button"
            onClick={() => set('socials', [...form.socials, { label: '', url: '', icon: '' }])}
            className="inline-flex items-center gap-1.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.14em] text-gold-700 transition hover:text-gold-600"
          >
            <Icon name="Plus" className="h-3.5 w-3.5" />
            Add link
          </button>
        }
      >
        {form.socials.length === 0 ? (
          <p className="border border-dashed border-navy-900/15 bg-ivory-100 px-4 py-4 text-center text-[12px] text-navy-900/45">
            No external links added yet.
          </p>
        ) : (
          <div className="space-y-4">
            {form.socials.map((item, index) => (
              <div key={index} className="grid gap-3 border border-navy-900/10 p-4 sm:grid-cols-[1fr_1.5fr_auto] sm:items-start">
                <input
                  value={item.label}
                  onChange={(event) => {
                    const next = [...form.socials];
                    next[index] = { ...next[index], label: event.target.value };
                    set('socials', next);
                  }}
                  placeholder="Label (e.g. LinkedIn)"
                  className={cn(ROW_INPUT, 'w-full')}
                />
                <input
                  value={item.url}
                  onChange={(event) => {
                    const next = [...form.socials];
                    next[index] = { ...next[index], url: event.target.value };
                    set('socials', next);
                  }}
                  placeholder="https://…"
                  className={cn(ROW_INPUT, 'w-full')}
                />
                <RemoveButton
                  label="Remove link"
                  onClick={() => set('socials', form.socials.filter((_, i) => i !== index))}
                />
              </div>
            ))}
          </div>
        )}
      </Panel>

      <div className="flex justify-end">
        <Button variant="primary" onClick={save} loading={saving} size="lg">
          Save company profile
        </Button>
      </div>
    </div>
  );
}
