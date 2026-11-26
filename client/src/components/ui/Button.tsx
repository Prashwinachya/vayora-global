import { Loader2 } from 'lucide-react';
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { cn } from '../../lib/utils';

export type ButtonVariant = 'primary' | 'gold' | 'outline' | 'light' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

const BASE =
  'group relative inline-flex select-none items-center justify-center gap-2.5 overflow-hidden rounded-[2px] border font-sans font-medium uppercase tracking-[0.16em] transition-all duration-500 ease-luxe disabled:pointer-events-none disabled:opacity-45';

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-[10.5px]',
  md: 'h-11 px-6 text-[11px]',
  lg: 'h-[54px] px-8 text-[11.5px]',
};

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'border-navy-900 bg-navy-900 text-white hover:border-navy-800 hover:bg-navy-800 hover:shadow-lift',
  gold: 'border-gold-600 bg-[linear-gradient(115deg,#8E6C33_0%,#B18A48_48%,#DCC28F_100%)] text-navy-950 hover:shadow-gold hover:brightness-[1.06]',
  outline:
    'border-navy-900/25 bg-transparent text-navy-900 hover:border-navy-900 hover:bg-navy-900 hover:text-white',
  light: 'border-white/30 bg-white/[0.06] text-white backdrop-blur hover:border-white/60 hover:bg-white/[0.14]',
  ghost: 'border-transparent bg-transparent text-navy-900 hover:border-navy-900/15 hover:bg-navy-900/[0.04]',
  danger: 'border-red-800/30 bg-red-700/[0.06] text-red-800 hover:border-red-800/60 hover:bg-red-700/12',
};

export function buttonClasses(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string) {
  return cn(BASE, SIZES[size], VARIANTS[variant], className);
}

/** A subtle light sweep that travels across the button on hover. */
function Sheen() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 -translate-x-full bg-[linear-gradient(105deg,transparent_20%,rgba(255,255,255,0.28)_48%,transparent_76%)] transition-transform duration-[900ms] ease-luxe group-hover:translate-x-full"
    />
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  sheen?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading, iconLeft, iconRight, sheen = true, className, children, disabled, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      className={buttonClasses(variant, size, className)}
      disabled={disabled || loading}
      {...rest}
    >
      {sheen && variant !== 'ghost' ? <Sheen /> : null}
      {loading ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
      ) : (
        iconLeft
      )}
      <span className="relative">{children}</span>
      {iconRight && !loading ? <span className="relative flex">{iconRight}</span> : null}
    </button>
  );
});

interface LinkButtonProps extends LinkProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
}

export function LinkButton({
  variant = 'primary',
  size = 'md',
  iconLeft,
  iconRight,
  className,
  children,
  ...rest
}: LinkButtonProps) {
  return (
    <Link className={buttonClasses(variant, size, className)} {...rest}>
      <Sheen />
      <span className="relative flex items-center gap-2.5">
        {iconLeft}
        {children}
        {iconRight}
      </span>
    </Link>
  );
}

/** Text link with a gold arrow that slides on hover. */
export function ArrowLink({
  to,
  children,
  className,
  tone = 'navy',
}: {
  to: string;
  children: ReactNode;
  className?: string;
  tone?: 'navy' | 'light';
}) {
  return (
    <Link
      to={to}
      className={cn(
        'group inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors duration-500',
        tone === 'navy' ? 'text-navy-900 hover:text-gold-600' : 'text-white/85 hover:text-gold-300',
        className,
      )}
    >
      <span className="link-underline">{children}</span>
      <span
        aria-hidden
        className="transition-transform duration-500 ease-luxe group-hover:translate-x-1.5"
      >
        →
      </span>
    </Link>
  );
}
