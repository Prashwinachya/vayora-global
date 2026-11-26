import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { cn } from '../lib/utils';

type ToastVariant = 'success' | 'error' | 'info' | 'warning';

interface Toast {
  id: number;
  message: string;
  description?: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  toast: (message: string, options?: { variant?: ToastVariant; description?: string }) => void;
  success: (message: string, description?: string) => void;
  error: (message: string, description?: string) => void;
  info: (message: string, description?: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const VARIANT_STYLES: Record<ToastVariant, { icon: typeof Info; accent: string; ring: string }> = {
  success: { icon: CheckCircle2, accent: 'text-emerald-700', ring: 'border-emerald-700/25' },
  error: { icon: XCircle, accent: 'text-red-700', ring: 'border-red-700/25' },
  info: { icon: Info, accent: 'text-navy-600', ring: 'border-navy-900/15' },
  warning: { icon: AlertTriangle, accent: 'text-gold-700', ring: 'border-gold-500/35' },
};

let counter = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback<ToastContextValue['toast']>(
    (message, options) => {
      counter += 1;
      const id = counter;
      setToasts((current) => [
        ...current.slice(-3),
        { id, message, description: options?.description, variant: options?.variant ?? 'info' },
      ]);
      window.setTimeout(() => dismiss(id), options?.variant === 'error' ? 7000 : 5000);
    },
    [dismiss],
  );

  const value = useMemo<ToastContextValue>(
    () => ({
      toast,
      success: (message, description) => toast(message, { variant: 'success', description }),
      error: (message, description) => toast(message, { variant: 'error', description }),
      info: (message, description) => toast(message, { variant: 'info', description }),
    }),
    [toast],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[90] flex flex-col items-center gap-3 px-4 pb-6 sm:items-end sm:px-6"
        role="status"
        aria-live="polite"
      >
        <AnimatePresence initial={false}>
          {toasts.map((item) => {
            const { icon: Icon, accent, ring } = VARIANT_STYLES[item.variant];
            return (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 24, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.97 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  'pointer-events-auto flex w-full max-w-sm items-start gap-3 border bg-white/95 p-4 shadow-lift backdrop-blur',
                  ring,
                )}
              >
                <Icon className={cn('mt-0.5 h-[18px] w-[18px] shrink-0', accent)} strokeWidth={1.75} />
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-medium leading-snug text-navy-900">{item.message}</p>
                  {item.description ? (
                    <p className="mt-1 text-[12.5px] leading-relaxed text-navy-900/60">{item.description}</p>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(item.id)}
                  className="-mr-1 -mt-1 rounded p-1 text-navy-900/40 transition hover:bg-navy-900/5 hover:text-navy-900"
                  aria-label="Dismiss notification"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside <ToastProvider>');
  return context;
}
