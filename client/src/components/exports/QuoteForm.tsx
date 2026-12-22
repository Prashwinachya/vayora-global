import { useMemo, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';
import { z } from 'zod';
import { ApiError, api } from '../../lib/api';
import { DESTINATION_PORTS, QUOTE_CATEGORIES, QUOTE_VOLUMES } from '../../lib/exportContent';
import { cn } from '../../lib/utils';

const WHIP: [number, number, number, number] = [0.16, 1, 0.3, 1];

const CONTROL =
  'w-full rounded-[3px] border bg-porcelain-100/[0.04] px-3.5 font-sans text-[13.5px] text-porcelain-100 outline-none transition-all duration-300 ease-whip placeholder:text-porcelain-400/[0.35]';
const CONTROL_IDLE =
  'border-porcelain-100/[0.14] hover:border-porcelain-100/25 focus:border-metal-500/60 focus:bg-porcelain-100/[0.07] focus:ring-2 focus:ring-metal-500/15';
const CONTROL_ERROR =
  'border-red-400/[0.55] bg-red-500/[0.06] focus:border-red-400 focus:ring-2 focus:ring-red-400/15';
const LABEL = 'font-sans text-[10.5px] font-medium uppercase tracking-[0.16em] text-porcelain-300/[0.55]';

const formSchema = z.object({
  categories: z.array(z.string()).min(1, 'Select at least one product category'),
  volume: z.string().min(1, 'Choose an order volume'),
  port: z.string().min(1, 'Select a destination port'),
  company: z.string().trim().min(2, 'Please enter your company name').max(160),
  contactName: z.string().trim().min(2, 'Please enter a contact name').max(120),
  email: z.string().trim().email('Enter a valid e-mail address').max(180),
  whatsapp: z.string().trim().min(6, 'Enter a WhatsApp or phone number').max(40),
  notes: z.string().trim().max(4000).optional().or(z.literal('')),
  consent: z.literal(true, { error: 'Please accept the privacy notice so we can reply' }),
});

type FormState = {
  categories: string[];
  volume: string;
  port: string;
  company: string;
  contactName: string;
  email: string;
  whatsapp: string;
  notes: string;
  consent: boolean;
};

type FieldErrors = Partial<Record<keyof FormState, string>>;

const EMPTY: FormState = {
  categories: [],
  volume: '',
  port: '',
  company: '',
  contactName: '',
  email: '',
  whatsapp: '',
  notes: '',
  consent: false,
};

function collectErrors(input: FormState): FieldErrors {
  const parsed = formSchema.safeParse(input);
  if (parsed.success) return {};
  const flat = parsed.error.flatten().fieldErrors;
  const next: FieldErrors = {};
  (Object.keys(flat) as Array<keyof FormState>).forEach((key) => {
    const message = flat[key]?.[0];
    if (message) next[key] = message;
  });
  return next;
}

/** High-contrast dark-glass B2B quote and sample request form. */
export function QuoteForm() {
  const [values, setValues] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<string[]>([]);
  const [attempted, setAttempted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  const labels = useMemo(() => {
    const categoryLabels = QUOTE_CATEGORIES.filter((entry) => values.categories.includes(entry.value)).map(
      (entry) => entry.label,
    );
    const volumeLabel = QUOTE_VOLUMES.find((entry) => entry.value === values.volume)?.label ?? '';
    return { categoryLabels, volumeLabel };
  }, [values.categories, values.volume]);

  const liveErrors = collectErrors(values);
  const show = (key: keyof FormState) => (attempted || touched.includes(key) ? errors[key] : undefined);

  function update<K extends keyof FormState>(key: K, value: FormState[K], markTouched = false) {
    const next = { ...values, [key]: value };
    setValues(next);
    if (markTouched && !touched.includes(key)) {
      setTouched((current) => (current.includes(key) ? current : [...current, key]));
    }
    if (attempted || markTouched || touched.includes(key)) {
      setErrors((current) => ({ ...current, [key]: collectErrors(next)[key] }));
    }
  }

  function blur(key: keyof FormState) {
    setTouched((current) => (current.includes(key) ? current : [...current, key]));
    setErrors((current) => ({ ...current, [key]: liveErrors[key] }));
  }

  function toggleCategory(value: string) {
    const next = values.categories.includes(value)
      ? values.categories.filter((entry) => entry !== value)
      : [...values.categories, value];
    setValues((current) => ({ ...current, categories: next }));
    if (attempted || touched.includes('categories')) {
      setErrors((current) => ({ ...current, categories: collectErrors({ ...values, categories: next }).categories }));
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setAttempted(true);

    const next = collectErrors(values);
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const honeypot =
      (event.currentTarget.elements.namedItem('companyWebsite') as HTMLInputElement | null)?.value ?? '';

    setSubmitting(true);
    try {
      const response = await api.post<{ reference: string }>('/enquiries', {
        type: 'BUYER',
        fullName: values.contactName,
        email: values.email,
        phone: values.whatsapp,
        company: values.company,
        destination: values.port,
        subject: labels.categoryLabels.join(', ').slice(0, 180),
        quantity: labels.volumeLabel,
        message: [
          `Product categories: ${labels.categoryLabels.join(', ')}`,
          `Order volume: ${labels.volumeLabel}`,
          `Destination port: ${values.port}`,
          values.notes ? `Notes: ${values.notes}` : null,
        ]
          .filter(Boolean)
          .join('\n'),
        source: 'agricultural-exports',
        honeypot,
        consent: true,
      });
      setResult(response.reference);
    } catch (error) {
      if (error instanceof ApiError) setFormError(error.message);
      else setFormError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="quote"
      className="relative scroll-mt-24 overflow-hidden bg-obsidian-950 px-5 py-24 lg:px-14 lg:py-32"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_18%_18%,rgba(13,40,30,0.7),transparent_58%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_84%_82%,rgba(212,175,55,0.1),transparent_56%)]" />

      <div className="relative mx-auto grid max-w-content grid-cols-1 gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16">
        <div className="lg:pt-2">
          <p className="kicker text-metal-400">Buyer desk</p>
          <h2 className="mt-4 font-serif text-[clamp(1.9rem,4.4vw,3.1rem)] leading-[1.04] text-porcelain-100">
            Request a quote or a sample box.
          </h2>
          <p className="mt-5 max-w-prose2 font-sans text-[14px] leading-[1.85] text-porcelain-300/[0.65]">
            Tell us the commodities, the volume and the destination port. Our trade desk returns a priced offer with
            packing specification, documentation list and a sailing window.
          </p>

          <dl className="mt-10 flex flex-col gap-5">
            {[
              { label: 'Response time', value: 'Within one business day' },
              { label: 'Sample dispatch', value: 'Courier, door to door' },
              { label: 'Documentation', value: 'APEDA · Phytosanitary · COO' },
            ].map((entry) => (
              <div key={entry.label} className="border-l border-metal-500/40 pl-4">
                <dt className="font-sans text-[9.5px] uppercase tracking-[0.2em] text-porcelain-400/50">
                  {entry.label}
                </dt>
                <dd className="mt-1 font-sans text-[13px] text-porcelain-100">{entry.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {result ? (
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: WHIP }}
            role="status"
            className="flex flex-col justify-center rounded-[4px] border border-metal-500/[0.35] bg-[linear-gradient(170deg,rgba(13,40,30,0.6),rgba(7,9,8,0.9))] p-8 backdrop-blur-xl sm:p-10"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-metal-500/[0.45] bg-metal-500/10 text-metal-300">
              <Check className="h-6 w-6" strokeWidth={2} />
            </span>
            <h3 className="mt-6 font-serif text-[26px] leading-tight text-porcelain-100">Request received</h3>
            <p className="mt-3 font-sans text-[13.5px] leading-relaxed text-porcelain-300/70">
              Your export request has been logged with the Vayora Global trade desk. A member of the team will come
              back with pricing, packing specification and a sailing window.
            </p>
            <div className="mt-6 inline-flex items-center gap-3 rounded-[3px] border border-porcelain-100/[0.14] bg-porcelain-100/[0.04] px-4 py-2.5">
              <span className="font-sans text-[10px] uppercase tracking-[0.18em] text-porcelain-400/[0.55]">Reference</span>
              <span className="font-sans text-[15px] font-semibold tracking-wide text-metal-300">{result}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setResult(null);
                setValues(EMPTY);
                setErrors({});
                setTouched([]);
                setAttempted(false);
              }}
              className="mt-7 self-start font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-porcelain-300/70 underline-offset-4 transition-colors duration-300 hover:text-metal-300 hover:underline"
            >
              Submit another request
            </button>
          </motion.div>
        ) : (
          <form
            onSubmit={onSubmit}
            noValidate
            className="relative rounded-[4px] border border-porcelain-100/[0.12] bg-[linear-gradient(170deg,rgba(17,22,20,0.85),rgba(7,9,8,0.92))] p-6 backdrop-blur-2xl sm:p-8"
          >
            <div className="absolute h-0 w-0 overflow-hidden opacity-0" aria-hidden>
              <label htmlFor="companyWebsite">Do not fill this field</label>
              <input id="companyWebsite" name="companyWebsite" type="text" tabIndex={-1} autoComplete="off" />
            </div>

            <fieldset>
              <legend className={LABEL}>Product categories</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {QUOTE_CATEGORIES.map((option) => {
                  const selected = values.categories.includes(option.value);
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => toggleCategory(option.value)}
                      aria-pressed={selected}
                      className={cn(
                        'flex items-center gap-2 rounded-full border px-3.5 py-2 font-sans text-[11.5px] font-medium transition-all duration-300 ease-whip',
                        selected
                          ? 'border-metal-500/60 bg-metal-500/15 text-metal-200'
                          : 'border-porcelain-100/[0.14] text-porcelain-200/70 hover:border-porcelain-100/30 hover:text-porcelain-100',
                      )}
                    >
                      <span
                        className={cn(
                          'flex h-3.5 w-3.5 items-center justify-center rounded-[2px] border transition-colors duration-300',
                          selected ? 'border-metal-400 bg-metal-500 text-obsidian-950' : 'border-porcelain-100/25',
                        )}
                      >
                        {selected ? <Check className="h-2.5 w-2.5" strokeWidth={3.5} /> : null}
                      </span>
                      {option.label}
                    </button>
                  );
                })}
              </div>
              {show('categories') ? (
                <p className="mt-2 text-[11.5px] text-red-300">{show('categories')}</p>
              ) : null}
            </fieldset>

            <fieldset className="mt-7">
              <legend className={LABEL}>Order volume</legend>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {QUOTE_VOLUMES.map((option) => {
                  const selected = values.volume === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => update('volume', option.value, true)}
                      aria-pressed={selected}
                      className={cn(
                        'rounded-[3px] border px-3 py-2.5 font-sans text-[11.5px] font-medium transition-all duration-300 ease-whip',
                        selected
                          ? 'border-metal-500/60 bg-metal-500/15 text-metal-200'
                          : 'border-porcelain-100/[0.14] text-porcelain-200/70 hover:border-porcelain-100/30 hover:text-porcelain-100',
                      )}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
              {show('volume') ? <p className="mt-2 text-[11.5px] text-red-300">{show('volume')}</p> : null}
            </fieldset>

            <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="quote-port" className={LABEL}>
                  Destination port
                </label>
                <div className="relative mt-1.5">
                  <select
                    id="quote-port"
                    value={values.port}
                    onChange={(event) => update('port', event.target.value)}
                    onBlur={() => blur('port')}
                    aria-invalid={Boolean(show('port'))}
                    className={cn(
                      CONTROL,
                      'h-11 cursor-pointer appearance-none pr-10 [&>option]:bg-obsidian-900 [&>option]:text-porcelain-100',
                      show('port') ? CONTROL_ERROR : CONTROL_IDLE,
                    )}
                  >
                    <option value="">Select a port</option>
                    {DESTINATION_PORTS.map((port) => (
                      <option key={port} value={port}>
                        {port}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-porcelain-400/60"
                    strokeWidth={1.6}
                  />
                </div>
                {show('port') ? <p className="mt-1.5 text-[11.5px] text-red-300">{show('port')}</p> : null}
              </div>

              <div>
                <label htmlFor="quote-company" className={LABEL}>
                  Company name
                </label>
                <input
                  id="quote-company"
                  value={values.company}
                  onChange={(event) => update('company', event.target.value)}
                  onBlur={() => blur('company')}
                  autoComplete="organization"
                  placeholder="Company name"
                  aria-invalid={Boolean(show('company'))}
                  className={cn('mt-1.5 h-11', CONTROL, show('company') ? CONTROL_ERROR : CONTROL_IDLE)}
                />
                {show('company') ? <p className="mt-1.5 text-[11.5px] text-red-300">{show('company')}</p> : null}
              </div>

              <div>
                <label htmlFor="quote-contact" className={LABEL}>
                  Contact name
                </label>
                <input
                  id="quote-contact"
                  value={values.contactName}
                  onChange={(event) => update('contactName', event.target.value)}
                  onBlur={() => blur('contactName')}
                  autoComplete="name"
                  placeholder="Your name"
                  aria-invalid={Boolean(show('contactName'))}
                  className={cn('mt-1.5 h-11', CONTROL, show('contactName') ? CONTROL_ERROR : CONTROL_IDLE)}
                />
                {show('contactName') ? (
                  <p className="mt-1.5 text-[11.5px] text-red-300">{show('contactName')}</p>
                ) : null}
              </div>

              <div>
                <label htmlFor="quote-email" className={LABEL}>
                  E-mail
                </label>
                <input
                  id="quote-email"
                  type="email"
                  value={values.email}
                  onChange={(event) => update('email', event.target.value)}
                  onBlur={() => blur('email')}
                  autoComplete="email"
                  placeholder="you@company.com"
                  aria-invalid={Boolean(show('email'))}
                  className={cn('mt-1.5 h-11', CONTROL, show('email') ? CONTROL_ERROR : CONTROL_IDLE)}
                />
                {show('email') ? <p className="mt-1.5 text-[11.5px] text-red-300">{show('email')}</p> : null}
              </div>

              <div>
                <label htmlFor="quote-whatsapp" className={LABEL}>
                  WhatsApp
                </label>
                <input
                  id="quote-whatsapp"
                  value={values.whatsapp}
                  onChange={(event) => update('whatsapp', event.target.value)}
                  onBlur={() => blur('whatsapp')}
                  autoComplete="tel"
                  placeholder="+00 000 000 000"
                  aria-invalid={Boolean(show('whatsapp'))}
                  className={cn('mt-1.5 h-11', CONTROL, show('whatsapp') ? CONTROL_ERROR : CONTROL_IDLE)}
                />
                {show('whatsapp') ? <p className="mt-1.5 text-[11.5px] text-red-300">{show('whatsapp')}</p> : null}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="quote-notes" className={LABEL}>
                  Specification & timeline
                </label>
                <textarea
                  id="quote-notes"
                  rows={4}
                  value={values.notes}
                  onChange={(event) => update('notes', event.target.value)}
                  onBlur={() => blur('notes')}
                  placeholder="Grades, packing format, labelling, Incoterm and required delivery window."
                  className={cn('mt-1.5 resize-y py-3 leading-relaxed', CONTROL, CONTROL_IDLE)}
                />
              </div>
            </div>

            <div className="mt-6 flex items-start gap-3">
              <button
                type="button"
                role="checkbox"
                aria-checked={values.consent}
                aria-label="Consent to be contacted"
                onClick={() => update('consent', !values.consent, true)}
                className={cn(
                  'mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[2px] border transition-colors duration-300',
                  values.consent
                    ? 'border-metal-400 bg-metal-500 text-obsidian-950'
                    : 'border-porcelain-100/25 hover:border-porcelain-100/[0.45]',
                )}
              >
                {values.consent ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
              </button>
              <p className="font-sans text-[12px] leading-relaxed text-porcelain-300/[0.65]">
                I agree that Vayora Global may use these details to respond to this request. We do not share your
                information with third parties.
              </p>
            </div>
            {show('consent') ? <p className="mt-2 pl-[30px] text-[11.5px] text-red-300">{show('consent')}</p> : null}

            {formError ? (
              <div
                role="alert"
                className="mt-5 rounded-[3px] border border-red-400/40 bg-red-500/[0.08] px-4 py-3 font-sans text-[12.5px] leading-relaxed text-red-200"
              >
                {formError}
              </div>
            ) : null}

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center rounded-full bg-metal-500 px-6 py-3 font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-obsidian-950 transition-colors duration-300 ease-whip hover:bg-metal-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? 'Sending…' : 'Request quote & sample'}
              </button>
              <p className="font-sans text-[11.5px] leading-snug text-porcelain-400/50">
                We typically respond within one business day.
              </p>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
