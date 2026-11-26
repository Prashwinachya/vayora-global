import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Icon } from '../common/Icon';
import { Logo } from '../brand/Logo';
import { LinkButton } from '../ui/Button';
import { NAV_ITEMS } from '../../lib/content';
import { useScrollLock } from '../../lib/hooks';
import { cn } from '../../lib/utils';

export function Header() {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useScrollLock(open);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  // Every public page opens on a navy hero, so the translucent header keeps
  // its light treatment until the bar is scrolled or the mobile menu opens.
  const overHero = !scrolled && !open;
  const dark = overHero;

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-luxe',
          scrolled || open
            ? 'border-b border-navy-900/10 glass-ivory'
            : 'border-b border-transparent',
        )}
        style={{ height: 'var(--header-height)' }}
      >
        <div className="shell flex h-full items-center justify-between gap-3 xl:gap-6">
          <Link to="/" aria-label="VAYORA GLOBAL home" className="shrink-0">
            <Logo size="sm" tone={dark ? 'light' : 'navy'} />
          </Link>

          <nav className="hidden min-w-0 items-center gap-0.5 lg:flex xl:gap-1" aria-label="Primary">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'relative whitespace-nowrap px-2.5 py-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.13em] transition-colors duration-400 xl:px-4 xl:text-[11px] xl:tracking-[0.16em]',
                    dark ? 'text-white/75 hover:text-white' : 'text-navy-900/70 hover:text-navy-900',
                    isActive && (dark ? 'text-white' : 'text-navy-900'),
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {item.label}
                    <span
                      aria-hidden
                      className={cn(
                        'absolute inset-x-2.5 -bottom-px h-px origin-left scale-x-0 bg-gold-500 transition-transform duration-500 ease-luxe xl:inset-x-4',
                        isActive && 'scale-x-100',
                      )}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="hidden shrink-0 items-center gap-3 lg:flex">
            <LinkButton to="/contact" variant="gold" size="sm">
              Request a Quote
            </LinkButton>
          </div>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            className={cn(
              'flex h-10 w-10 items-center justify-center rounded-[2px] border transition-colors duration-400 lg:hidden',
              dark
                ? 'border-white/25 text-white hover:border-white/60'
                : 'border-navy-900/15 text-navy-900 hover:border-navy-900/40',
            )}
          >
            <Icon name={open ? 'X' : 'Menu'} className="h-5 w-5" />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="mobile-nav"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40 bg-navy-950 pt-[var(--header-height)] lg:hidden"
          >
            <div className="shell flex h-full flex-col overflow-y-auto py-8">
              <nav className="flex flex-col" aria-label="Mobile">
                {NAV_ITEMS.map((item, index) => (
                  <motion.div
                    key={item.to}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.06 + index * 0.05, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <NavLink
                      to={item.to}
                      end={item.to === '/'}
                      className={({ isActive }) =>
                        cn(
                          'flex items-baseline justify-between border-b border-white/10 py-5 font-serif text-[26px] transition-colors',
                          isActive ? 'text-gold-300' : 'text-white/85',
                        )
                      }
                    >
                      <span>{item.label}</span>
                      <span className="font-sans text-[10px] tracking-[0.3em] text-white/30">
                        0{index + 1}
                      </span>
                    </NavLink>
                  </motion.div>
                ))}
              </nav>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="mt-10"
              >
                <LinkButton to="/contact" variant="gold" size="lg" className="w-full">
                  Request a Quote
                </LinkButton>
              </motion.div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

export default Header;
