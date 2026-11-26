import { Check, ChevronDown } from 'lucide-react';
import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { cn } from '../../lib/utils';
import { Icon, ICON_NAMES } from '../common/Icon';

const CONTROL =
  'w-full rounded-[2px] border bg-white px-3.5 font-sans text-[13.5px] text-navy-900 outline-none transition-all duration-300 placeholder:text-navy-900/32 disabled:cursor-not-allowed disabled:bg-navy-900/[0.03]';
const CONTROL_IDLE = 'border-navy-900/15 hover:border-navy-900/30 focus:border-gold-500 focus:ring-2 focus:ring-gold-500/15';
const CONTROL_ERROR = 'border-red-600/60 bg-red-50/40 focus:border-red-600 focus:ring-2 focus:ring-red-600/12';

interface FieldProps {
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
  htmlFor?: string;
}

export function Field({ label, hint, error, required, className, children, htmlFor }: FieldProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label ? (
        <label
          htmlFor={htmlFor}
          className="flex items-center gap-1.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.16em] text-navy-900/60"
        >
          {label}
          {required ? <span className="text-gold-600">*</span> : null}
        </label>
      ) : null}
      {children}
      {error ? (
        <p className="text-[11.5px] leading-snug text-red-700">{error}</p>
      ) : hint ? (
        <p className="text-[11.5px] leading-snug text-navy-900/45">{hint}</p>
      ) : null}
    </div>
  );
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  /** Lucide icon name rendered inside the control (e.g. "Search"). */
  iconName?: string;
  suffix?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, iconName, suffix, className, required, id, ...rest },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <Field label={label} hint={hint} error={error} required={required} htmlFor={inputId}>
      <div className="relative">
        {iconName ? (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-navy-900/35">
            <Icon name={iconName} className="h-4 w-4" strokeWidth={1.6} />
          </span>
        ) : null}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className={cn(
            CONTROL,
            'h-11',
            error ? CONTROL_ERROR : CONTROL_IDLE,
            iconName ? 'pl-10' : undefined,
            suffix ? 'pr-11' : undefined,
            className,
          )}
          {...rest}
        />
        {suffix ? <span className="absolute right-2 top-1/2 -translate-y-1/2">{suffix}</span> : null}
      </div>
    </Field>
  );
});

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, hint, error, className, required, id, rows = 5, ...rest },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <Field label={label} hint={hint} error={error} required={required} htmlFor={inputId}>
      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        aria-invalid={Boolean(error)}
        className={cn(CONTROL, 'resize-y py-3 leading-relaxed', error ? CONTROL_ERROR : CONTROL_IDLE, className)}
        {...rest}
      />
    </Field>
  );
});

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
  options: Array<{ value: string; label: string }>;
  placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, hint, error, options, placeholder, className, required, id, ...rest },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <Field label={label} hint={hint} error={error} required={required} htmlFor={inputId}>
      <div className="relative">
        <select
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          className={cn(
            CONTROL,
            'h-11 cursor-pointer appearance-none pr-10',
            error ? CONTROL_ERROR : CONTROL_IDLE,
            className,
          )}
          {...rest}
        >
          {placeholder ? <option value="">{placeholder}</option> : null}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-900/40"
          strokeWidth={1.6}
        />
      </div>
    </Field>
  );
});

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode;
  error?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, error, className, id, ...rest },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="group flex cursor-pointer items-start gap-3">
        <span className="relative mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center">
          <input
            ref={ref}
            id={inputId}
            type="checkbox"
            className="peer absolute inset-0 z-10 cursor-pointer appearance-none rounded-[2px] border border-navy-900/25 bg-white transition-colors duration-300 checked:border-transparent checked:bg-navy-900 hover:border-navy-900/45"
            {...rest}
          />
          <Check
            className="pointer-events-none relative z-20 h-3 w-3 text-white opacity-0 transition-opacity duration-200 peer-checked:opacity-100"
            strokeWidth={3}
          />
        </span>
        <span className={cn('text-[12.5px] leading-relaxed text-navy-900/75', className)}>{label}</span>
      </label>
      {error ? <p className="pl-[30px] text-[11.5px] text-red-700">{error}</p> : null}
    </div>
  );
});

interface IconPickerProps {
  label?: string;
  hint?: string;
  error?: string;
  value: string;
  onChange: (value: string) => void;
}

/** Selects a Lucide icon by registry name (stored on categories, values, socials). */
export function IconPicker({ label, hint, error, value, onChange }: IconPickerProps) {
  return (
    <Field label={label} hint={hint} error={error}>
      <div className="grid max-h-40 grid-cols-8 gap-1.5 overflow-y-auto border border-navy-900/12 bg-white p-2 sm:grid-cols-10">
        <button
          type="button"
          onClick={() => onChange('')}
          title="No icon"
          aria-pressed={!value}
          className={cn(
            'flex h-8 items-center justify-center border text-[11px] transition',
            !value
              ? 'border-gold-500 bg-gold-500/10 text-gold-700'
              : 'border-transparent text-navy-900/35 hover:border-navy-900/20',
          )}
        >
          —
        </button>
        {ICON_NAMES.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => onChange(name)}
            title={name}
            aria-label={name}
            aria-pressed={value === name}
            className={cn(
              'flex h-8 items-center justify-center border transition',
              value === name
                ? 'border-gold-500 bg-gold-500/10 text-gold-700'
                : 'border-transparent text-navy-900/45 hover:border-navy-900/20 hover:text-navy-900',
            )}
          >
            <Icon name={name} className="h-4 w-4" />
          </button>
        ))}
      </div>
    </Field>
  );
}

interface SwitchProps {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description?: string;
}

export function Switch({ checked, onChange, label, description }: SwitchProps) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4">
      <span className="min-w-0">
        <span className="block text-[13px] font-medium text-navy-900">{label}</span>
        {description ? (
          <span className="mt-0.5 block text-[11.5px] leading-snug text-navy-900/50">{description}</span>
        ) : null}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative h-6 w-11 shrink-0 rounded-full border transition-colors duration-300',
          checked ? 'border-navy-900 bg-navy-900' : 'border-navy-900/20 bg-navy-900/10',
        )}
      >
        <span
          className={cn(
            'absolute top-[3px] h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-300 ease-luxe',
            checked ? 'translate-x-[23px]' : 'translate-x-[3px]',
          )}
        />
      </button>
    </label>
  );
}
