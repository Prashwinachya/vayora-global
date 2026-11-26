import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Logo } from '../../components/brand/Logo';
import { Icon } from '../../components/common/Icon';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/form';
import { describeAuthError, useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useSettings } from '../../context/SettingsContext';
import { PHOTO } from '../../lib/media';
import { SmartImage } from '../../components/common/SmartImage';
import { Seo } from '../../components/common/Seo';

export default function AdminLogin() {
  const { login, authenticated, loading } = useAuth();
  const { settings } = useSettings();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const from = (location.state as { from?: string } | null)?.from ?? '/admin';

  if (!loading && authenticated) return <Navigate to={from} replace />;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      toast.success('Signed in', 'Welcome back to the VAYORA GLOBAL console.');
      navigate(from, { replace: true });
    } catch (caught) {
      setError(describeAuthError(caught));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Seo title="Admin sign in" noIndex />

      <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
        {/* Brand panel */}
        <div className="relative hidden overflow-hidden bg-navy-950 lg:block">
          <SmartImage
            src={PHOTO.heroPort}
            alt=""
            ratio="aspect-auto"
            wrapperClassName="absolute inset-0 h-full w-full"
            className="opacity-35"
            priority
          />
          <div className="absolute inset-0 bg-[linear-gradient(150deg,rgba(10,19,34,0.92)_0%,rgba(10,19,34,0.72)_55%,rgba(16,29,50,0.9)_100%)]" />
          <div className="relative flex h-full flex-col justify-between p-12">
            <Link to="/" className="w-fit">
              <Logo size="md" tone="light" animate />
            </Link>
            <div>
              <p className="font-serif text-[42px] leading-tight text-white">
                {settings.tagline}
              </p>
              <p className="mt-5 max-w-md text-[14px] leading-relaxed text-white/55">
                The administration console for the {settings.companyName} trade desk — products,
                enquiries and company profile in one place.
              </p>
            </div>
            <p className="font-sans text-[10px] uppercase tracking-[0.24em] text-white/30">
              Authorised access only
            </p>
          </div>
        </div>

        {/* Form panel */}
        <div className="flex items-center justify-center bg-ivory-200 px-6 py-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-md"
          >
            <div className="lg:hidden">
              <Link to="/">
                <Logo size="md" tone="navy" />
              </Link>
            </div>

            <div className="mt-8 lg:mt-0">
              <span className="kicker text-gold-600">Admin console</span>
              <h1 className="mt-4 font-serif text-display-sm text-navy-900">Sign in</h1>
              <p className="mt-3 text-[13.5px] leading-relaxed text-navy-900/55">
                Enter your administrator credentials to manage the trade desk.
              </p>
            </div>

            <form onSubmit={onSubmit} noValidate className="mt-9 border border-navy-900/10 bg-white p-7 shadow-soft">
              <div className="space-y-5">
                <Input
                  label="E-mail"
                  type="email"
                  required
                  autoComplete="username"
                  iconName="Mail"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="admin@company.com"
                />
                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  iconName="ShieldCheck"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="••••••••"
                  suffix={
                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="rounded p-2 text-navy-900/40 transition hover:text-navy-900"
                    >
                      <Icon name={showPassword ? 'EyeOff' : 'Eye'} className="h-4 w-4" />
                    </button>
                  }
                />
              </div>

              {error ? (
                <div className="mt-5 flex items-start gap-3 border border-red-700/25 bg-red-700/[0.05] px-4 py-3" role="alert">
                  <Icon name="AlertTriangle" className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
                  <p className="text-[12.5px] leading-relaxed text-red-800">{error}</p>
                </div>
              ) : null}

              <Button type="submit" variant="primary" size="lg" className="mt-7 w-full" loading={submitting}>
                {submitting ? 'Signing in' : 'Sign in'}
              </Button>
            </form>

            <div className="mt-6 flex items-center justify-between">
              <Link
                to="/"
                className="inline-flex items-center gap-2 font-sans text-[11px] uppercase tracking-[0.14em] text-navy-900/50 transition-colors hover:text-navy-900"
              >
                <Icon name="ArrowLeft" className="h-3.5 w-3.5" />
                Back to website
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
}
