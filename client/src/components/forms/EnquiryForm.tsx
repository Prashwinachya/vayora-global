import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { z } from 'zod';
import { Icon } from '../common/Icon';
import { Button } from '../ui/Button';
import { Checkbox, Input, Select, Textarea } from '../ui/form';
import { ApiError, api } from '../../lib/api';
import { useSettings } from '../../context/SettingsContext';
import type { EnquiryType } from '../../lib/types';
import { cn } from '../../lib/utils';

const TYPES: Array<{ value: EnquiryType; label: string; hint: string }> = [
  { value: 'BUYER', label: 'Buyer enquiry', hint: 'I want to buy / import goods' },
  { value: 'SUPPLIER', label: 'Supplier partnership', hint: 'I supply products or capacity' },
  { value: 'SOURCING', label: 'Sourcing request', hint: 'Find and price a specific product' },
  { value: 'GENERAL', label: 'General enquiry', hint: 'Something else entirely' },
];

const INCOTERMS = ['FOB', 'CFR', 'CIF', 'EXW', 'DAP', 'DDP', 'FCA', 'Not sure yet'].map((value) => ({
  value,
  label: value,
}));

const formSchema = z.object({
  type: z.enum(['BUYER', 'SUPPLIER', 'SOURCING', 'GENERAL']),
  fullName: z.string().trim().min(2, 'Please enter your full name').max(120),
  email: z.string().trim().email('Enter a valid e-mail address').max(180),
  phone: z.string().trim().max(40).optional().or(z.literal('')),
  company: z.string().trim().max(160).optional().or(z.literal('')),
  country: z.string().trim().max(80).optional().or(z.literal('')),
  jobTitle: z.string().trim().max(120).optional().or(z.literal('')),
  quantity: z.string().trim().max(120).optional().or(z.literal('')),
  targetPrice: z.string().trim().max(120).optional().or(z.literal('')),
  incoterm: z.string().trim().max(40).optional().or(z.literal('')),
  destination: z.string().trim().max(120).optional().or(z.literal('')),
  subject: z.string().trim().max(180).optional().or(z.literal('')),
  message: z.string().trim().min(10, 'Please tell us a little more (10 characters minimum)').max(4000),
  consent: z.literal(true, {
    error: 'Please accept the privacy notice so we can reply to you',
  }),
});

type FormValues = z.infer<typeof formSchema>;
type FormState = Omit<FormValues, 'consent'> & { consent: boolean };
type FieldErrors = Partial<Record<keyof FormState | 'honeypot', string>>;

const EMPTY: FormState = {
  type: 'BUYER',
  fullName: '',
  email: '',
  phone: '',
  company: '',
  country: '',
  jobTitle: '',
  quantity: '',
  targetPrice: '',
  incoterm: '',
  destination: '',
  subject: '',
  message: '',
  consent: false,
};

export interface EnquiryFormProps {
  defaultType?: EnquiryType;
  /** Hides the type selector and fixes the submission type. */
  lockType?: boolean;
  product?: { id: string; name: string } | null;
  productSlug?: string;
  source?: string;
  tone?: 'ivory' | 'white';
  className?: string;
  onSuccess?: (reference: string) => void;
}

export function EnquiryForm({
  defaultType = 'BUYER',
  lockType = false,
  product = null,
  productSlug,
  source,
  tone = 'white',
  className,
  onSuccess,
}: EnquiryFormProps) {
  const { settings } = useSettings();
  const [values, setValues] = useState<FormState>({ ...EMPTY, type: defaultType });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ reference: string; emailSent: boolean } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const type = lockType ? defaultType : values.type;
  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const isTrade = type === 'BUYER' || type === 'SOURCING';
  const isSupplier = type === 'SUPPLIER';

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const honeypot = (event.currentTarget.elements.namedItem('companyWebsite') as HTMLInputElement | null)?.value ?? '';

    const payload = { ...values, type };
    const parsed = formSchema.safeParse(payload);
    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      const next: FieldErrors = {};
      (Object.keys(flat) as Array<keyof FormState>).forEach((key) => {
        const message = flat[key]?.[0];
        if (message) next[key] = message;
      });
      setErrors(next);
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.post<{ reference: string; emailSent: boolean }>('/enquiries', {
        ...parsed.data,
        productId: product?.id,
        productSlug,
        source,
        honeypot,
      });
      setResult({ reference: response.reference, emailSent: response.emailSent });
      onSuccess?.(response.reference);
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.fields) {
          setErrors(error.fields as FieldErrors);
        }
        setFormError(error.message);
      } else {
        setFormError('Something went wrong. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          'border border-gold-500/30 bg-white p-8 sm:p-10',
          tone === 'ivory' && 'bg-white',
          className,
        )}
        role="status"
      >
        <span className="flex h-12 w-12 items-center justify-center border border-gold-500/40 bg-gold-500/10 text-gold-600">
          <Icon name="CheckCircle2" className="h-6 w-6" />
        </span>
        <h3 className="mt-6 font-serif text-[26px] leading-tight text-navy-900">Enquiry received</h3>
        <p className="mt-3 text-[14px] leading-relaxed text-navy-900/65">
          Thank you. Your enquiry has been logged with the {settings.companyName} trade desk and a
          member of our team will respond shortly.
        </p>
        <div className="mt-5 inline-flex items-center gap-3 border border-navy-900/12 bg-ivory-200 px-4 py-2.5">
          <span className="font-sans text-[10px] uppercase tracking-[0.18em] text-navy-900/50">
            Reference
          </span>
          <span className="font-sans text-[15px] font-semibold tracking-wide text-navy-900">
            {result.reference}
          </span>
        </div>
        <p className="mt-4 text-[12.5px] leading-relaxed text-navy-900/45">
          {result.emailSent
            ? 'A confirmation e-mail is on its way to your inbox.'
            : 'Please keep this reference for any follow-up correspondence.'}
        </p>
        <button
          type="button"
          onClick={() => {
            setResult(null);
            setValues({ ...EMPTY, type: defaultType });
          }}
          className="mt-6 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-navy-900/60 underline-offset-4 transition hover:text-gold-600 hover:underline"
        >
          Send another enquiry
        </button>
      </motion.div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className={cn('border border-navy-900/10 bg-white p-6 sm:p-8', className)}
    >
      {/* Anti-spam honeypot — visually hidden, never announced. */}
      <div className="absolute h-0 w-0 overflow-hidden opacity-0" aria-hidden>
        <label htmlFor="companyWebsite">Do not fill this field</label>
        <input id="companyWebsite" name="companyWebsite" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {!lockType ? (
        <fieldset className="mb-7">
          <legend className="mb-3 font-sans text-[10.5px] font-medium uppercase tracking-[0.16em] text-navy-900/60">
            How can we help?
          </legend>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {TYPES.map((option) => {
              const active = values.type === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => set('type', option.value)}
                  aria-pressed={active}
                  className={cn(
                    'flex flex-col items-start gap-1 border px-4 py-3 text-left transition-all duration-400',
                    active
                      ? 'border-gold-500 bg-gold-500/[0.07]'
                      : 'border-navy-900/12 hover:border-navy-900/30',
                  )}
                >
                  <span
                    className={cn(
                      'font-sans text-[11.5px] font-medium uppercase tracking-[0.1em]',
                      active ? 'text-gold-700' : 'text-navy-900',
                    )}
                  >
                    {option.label}
                  </span>
                  <span className="text-[11.5px] leading-snug text-navy-900/50">{option.hint}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
      ) : null}

      {product ? (
        <div className="mb-6 flex items-center gap-3 border border-gold-500/30 bg-gold-500/[0.06] px-4 py-3">
          <Icon name="Package" className="h-4 w-4 shrink-0 text-gold-600" />
          <p className="text-[12.5px] text-navy-900/70">
            Enquiry about <span className="font-medium text-navy-900">{product.name}</span>
          </p>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Input
          label="Full name"
          required
          value={values.fullName}
          error={errors.fullName}
          onChange={(event) => set('fullName', event.target.value)}
          autoComplete="name"
          placeholder="Your name"
        />
        <Input
          label="E-mail"
          type="email"
          required
          value={values.email}
          error={errors.email}
          onChange={(event) => set('email', event.target.value)}
          autoComplete="email"
          placeholder="you@company.com"
        />
        <Input
          label="Company"
          value={values.company}
          error={errors.company}
          onChange={(event) => set('company', event.target.value)}
          autoComplete="organization"
          placeholder="Company name"
        />
        <Input
          label={isSupplier ? 'Your role' : 'Job title'}
          value={values.jobTitle}
          error={errors.jobTitle}
          onChange={(event) => set('jobTitle', event.target.value)}
          placeholder={isSupplier ? 'e.g. Export Manager' : 'e.g. Procurement Manager'}
        />
        <Input
          label="Phone / WhatsApp"
          value={values.phone}
          error={errors.phone}
          onChange={(event) => set('phone', event.target.value)}
          autoComplete="tel"
          placeholder="+00 000 000 000"
        />
        <Input
          label="Country"
          value={values.country}
          error={errors.country}
          onChange={(event) => set('country', event.target.value)}
          autoComplete="country-name"
          placeholder="Country"
        />
      </div>

      {(isTrade || isSupplier) && (
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Input
            label={isSupplier ? 'Products / categories supplied' : 'Product or commodity'}
            value={values.subject}
            error={errors.subject}
            onChange={(event) => set('subject', event.target.value)}
            placeholder={isSupplier ? 'e.g. Cotton yarn, packaging film' : 'e.g. Yellow maize, basmati rice'}
          />
          {isSupplier ? (
            <Input
              label="Monthly capacity"
              value={values.quantity}
              error={errors.quantity}
              onChange={(event) => set('quantity', event.target.value)}
              placeholder="e.g. 500 MT / month"
            />
          ) : (
            <Input
              label="Quantity required"
              value={values.quantity}
              error={errors.quantity}
              onChange={(event) => set('quantity', event.target.value)}
              placeholder="e.g. 1 x 40FT container"
            />
          )}
          {isTrade ? (
            <>
              <Input
                label="Destination"
                value={values.destination}
                error={errors.destination}
                onChange={(event) => set('destination', event.target.value)}
                placeholder="e.g. Jebel Ali, UAE"
              />
              <Select
                label="Preferred Incoterm"
                options={INCOTERMS}
                placeholder="Select a term (optional)"
                value={values.incoterm}
                error={errors.incoterm}
                onChange={(event) => set('incoterm', event.target.value)}
              />
              <Input
                label="Target price"
                value={values.targetPrice}
                error={errors.targetPrice}
                onChange={(event) => set('targetPrice', event.target.value)}
                placeholder="Indicative price per unit (optional)"
              />
            </>
          ) : null}
        </div>
      )}

      {type === 'GENERAL' ? (
        <div className="mt-5">
          <Input
            label="Subject"
            value={values.subject}
            error={errors.subject}
            onChange={(event) => set('subject', event.target.value)}
            placeholder="What is this about?"
          />
        </div>
      ) : null}

      <div className="mt-5">
        <Textarea
          label={isSupplier ? 'Tell us about your operation' : 'Your requirements'}
          required
          rows={5}
          value={values.message}
          error={errors.message}
          onChange={(event) => set('message', event.target.value)}
          placeholder={
            isSupplier
              ? 'Describe your products, production capacity, certifications and typical export terms.'
              : 'Describe the product, specification, volume, destination and timeline you have in mind.'
          }
        />
      </div>

      <div className="mt-6">
        <Checkbox
          checked={values.consent}
          onChange={(event) => set('consent', event.target.checked)}
          error={errors.consent}
          label={
            <>
              I agree that {settings.companyName} may use the details provided above to respond to
              this enquiry. We do not share your information with third parties.
            </>
          }
        />
      </div>

      {formError ? (
        <div className="mt-5 flex items-start gap-3 border border-red-700/25 bg-red-700/[0.05] px-4 py-3" role="alert">
          <Icon name="AlertTriangle" className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
          <p className="text-[12.5px] leading-relaxed text-red-800">{formError}</p>
        </div>
      ) : null}

      <div className="mt-7 flex flex-wrap items-center gap-4">
        <Button type="submit" variant="gold" size="lg" loading={submitting}>
          {submitting ? 'Sending' : 'Submit enquiry'}
        </Button>
        <p className="text-[11.5px] leading-snug text-navy-900/45">
          We typically respond within one business day.
        </p>
      </div>
    </form>
  );
}

export default EnquiryForm;
