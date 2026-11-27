import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Logo } from '../../components/brand/Logo';
import { Icon } from '../../components/common/Icon';
import { ConfirmDialog } from '../../components/ui/Modal';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useScrollLock } from '../../lib/hooks';
import { cn, initials } from '../../lib/utils';

const NAV = [
  { label: 'Dashboard', to: '/admin', icon: 'LayoutDashboard', end: true },
  { label: 'Products', to: '/admin/products', icon: 'Package' },
  { label: 'Categories', to: '/admin/categories', icon: 'Tag' },
  { label: 'Enquiries', to: '/admin/enquiries', icon: 'Mail' },
  { label: 'Company profile', to: '/admin/settings', icon: 'Settings' },
  { label: 'Account', to: '/admin/account', icon: 'ShieldCheck' },
];

function NavItems({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="flex flex-col gap-1" aria-label="Admin">
      {NAV.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'group flex items-center gap-3.5 border-l-2 px-5 py-3 transition-all duration-300',
              isActive
                ? 'border-gold-400 bg-white/[0.06] text-white'
                : 'border-transparent text-white/55 hover:border-white/20 hover:bg-white/[0.03] hover:text-white',
            )
          }
        >
          {({ isActive }) => (
            <>
              <Icon name={item.icon} className={cn('h-[17px] w-[17px]', isActive && 'text-gold-300')} />
              <span className="font-sans text-[12.5px] font-medium tracking-wide">{item.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawer, setDrawer] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  useScrollLock(drawer);

  const current = NAV.slice().reverse().find((item) => (item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)));

  return (
    <div className="min-h-screen bg-ivory-300/60 lg:grid lg:grid-cols-[264px_1fr]">
      {/* Sidebar (desktop) */}
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-white/10 bg-navy-950 lg:flex">
        <div className="border-b border-white/10 px-7 py-6">
          <Link to="/admin" aria-label="VAYORA GLOBAL admin">
            <Logo size="sm" tone="light" />
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto py-5">
          <p className="px-7 pb-3 font-sans text-[9.5px] uppercase tracking-[0.24em] text-white/30">
            Trade desk
          </p>
          <NavItems />
        </div>
        <div className="border-t border-white/10 p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center border border-gold-400/40 bg-white/[0.06] font-sans text-[12px] font-semibold text-gold-200">
              {initials(admin?.name ?? 'VG')}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-sans text-[12.5px] font-medium text-white">{admin?.name}</p>
              <p className="truncate text-[10.5px] text-white/40">{admin?.email}</p>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <Link
              to="/"
              className="flex flex-1 items-center justify-center gap-2 border border-white/15 px-3 py-2 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-white/65 transition-colors hover:border-white/40 hover:text-white"
            >
              <Icon name="ExternalLink" className="h-3.5 w-3.5" />
              Site
            </Link>
            <button
              type="button"
              onClick={() => setConfirmLogout(true)}
              className="flex flex-1 items-center justify-center gap-2 border border-white/15 px-3 py-2 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-white/65 transition-colors hover:border-red-400/50 hover:text-red-200"
            >
              <Icon name="LogOut" className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {drawer ? (
          <>
            <motion.div
              className="fixed inset-0 z-[70] bg-navy-950/60 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawer(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 left-0 z-[71] flex w-[280px] flex-col bg-navy-950 lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
                <Logo size="sm" tone="light" />
                <button
                  type="button"
                  onClick={() => setDrawer(false)}
                  aria-label="Close menu"
                  className="p-2 text-white/50 transition hover:text-white"
                >
                  <Icon name="X" className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto py-5">
                <NavItems onNavigate={() => setDrawer(false)} />
              </div>
              <div className="border-t border-white/10 p-5">
                <button
                  type="button"
                  onClick={() => {
                    setDrawer(false);
                    setConfirmLogout(true);
                  }}
                  className="flex w-full items-center justify-center gap-2 border border-white/15 px-4 py-3 font-sans text-[10.5px] font-medium uppercase tracking-[0.14em] text-white/70 transition-colors hover:border-red-400/50 hover:text-red-200"
                >
                  <Icon name="LogOut" className="h-3.5 w-3.5" />
                  Sign out
                </button>
              </div>
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>

      {/* Main */}
      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-40 border-b border-navy-900/10 glass-ivory">
          <div className="flex h-16 items-center justify-between gap-4 px-5 sm:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawer(true)}
                aria-label="Open menu"
                className="flex h-10 w-10 items-center justify-center border border-navy-900/15 text-navy-900 transition-colors hover:border-navy-900/40 lg:hidden"
              >
                <Icon name="Menu" className="h-5 w-5" />
              </button>
              <div>
                <p className="font-sans text-[9.5px] uppercase tracking-[0.22em] text-navy-900/40">
                  Admin console
                </p>
                <h1 className="font-serif text-[20px] leading-tight text-navy-900">
                  {current?.label ?? 'Dashboard'}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Link
                to="/"
                className="hidden items-center gap-2 border border-navy-900/15 px-3.5 py-2 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-navy-900/70 transition-colors hover:border-navy-900/40 hover:text-navy-900 sm:inline-flex"
              >
                <Icon name="ExternalLink" className="h-3.5 w-3.5" />
                View site
              </Link>
              <span className="flex h-9 w-9 items-center justify-center border border-navy-900/15 bg-white font-sans text-[11px] font-semibold text-navy-900">
                {initials(admin?.name ?? 'VG')}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 px-5 py-7 sm:px-8 sm:py-9">
          <Outlet />
        </main>
      </div>

      <ConfirmDialog
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        onConfirm={async () => {
          try {
            await logout();
            setConfirmLogout(false);
            toast.info('Signed out', 'You have been signed out of the console.');
            navigate('/admin/login', { replace: true });
          } catch {
            toast.error('Could not sign out', 'Please check your connection and try again.');
          }
        }}
        title="Sign out?"
        message="You will need to sign in again to manage products, enquiries and settings."
        confirmLabel="Sign out"
        tone="primary"
      />
    </div>
  );
}
