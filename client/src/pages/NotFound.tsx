import { LinkButton } from '../components/ui/Button';
import { Logo } from '../components/brand/Logo';
import { Seo } from '../components/common/Seo';
import { NAV_ITEMS } from '../lib/content';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <>
      <Seo title="Page not found" description="The page you were looking for could not be found." noIndex />

      <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-navy-950 text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(circle_at_25%_25%,rgba(177,138,72,0.16),transparent_55%),radial-gradient(circle_at_80%_75%,rgba(177,138,72,0.1),transparent_50%)]"
        />
        <div className="shell relative py-24">
          <Logo size="md" tone="light" animate />
          <p className="mt-12 font-serif text-[clamp(5rem,18vw,11rem)] leading-none text-gold-200">
            404
          </p>
          <h1 className="mt-4 font-serif text-display-sm">This page has sailed.</h1>
          <p className="mt-5 max-w-lg text-[15px] leading-[1.85] text-white/60">
            The page you were looking for could not be found. It may have been moved, or the link may
            be out of date.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <LinkButton to="/" variant="gold" size="lg">
              Back to home
            </LinkButton>
            <LinkButton to="/products" variant="light" size="lg">
              Browse catalogue
            </LinkButton>
          </div>

          <nav className="mt-14 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/10 pt-8">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="link-underline font-sans text-[11px] uppercase tracking-[0.16em] text-white/50 transition-colors hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </section>
    </>
  );
}
