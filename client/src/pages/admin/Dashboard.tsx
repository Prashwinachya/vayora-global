import { Link } from 'react-router-dom';
import { Icon } from '../../components/common/Icon';
import { Reveal } from '../../components/common/Reveal';
import { StatusBadge } from '../../components/ui/Badge';
import { ErrorState, LoadingBlock } from '../../components/ui/Feedback';
import { api } from '../../lib/api';
import { useAsync } from '../../lib/hooks';
import type { DashboardStats, EnquiryStatus } from '../../lib/types';
import { ENQUIRY_STATUS_META, ENQUIRY_TYPE_LABEL, formatDate, relativeTime } from '../../lib/utils';
import { cn } from '../../lib/utils';

const STATUS_ORDER: EnquiryStatus[] = ['NEW', 'IN_REVIEW', 'CONTACTED', 'QUOTED', 'CLOSED', 'SPAM'];

function KpiCard({
  label,
  value,
  hint,
  icon,
  accent,
  to,
}: {
  label: string;
  value: number;
  hint: string;
  icon: string;
  accent?: boolean;
  to: string;
}) {
  return (
    <Link
      to={to}
      className={cn(
        'group flex flex-col justify-between border p-6 transition-all duration-500 ease-luxe',
        accent
          ? 'border-gold-500/40 bg-[linear-gradient(140deg,#101D32_0%,#182740_100%)] text-white hover:shadow-gold'
          : 'border-navy-900/10 bg-white hover:border-gold-500/40 hover:shadow-soft',
      )}
    >
      <div className="flex items-start justify-between">
        <span
          className={cn(
            'flex h-10 w-10 items-center justify-center border',
            accent ? 'border-gold-400/40 text-gold-300' : 'border-navy-900/12 text-gold-600',
          )}
        >
          <Icon name={icon} className="h-4.5 w-4.5" />
        </span>
        <Icon
          name="ArrowUpRight"
          className={cn(
            'h-4 w-4 transition-transform duration-500 ease-luxe group-hover:-translate-y-0.5 group-hover:translate-x-0.5',
            accent ? 'text-white/40' : 'text-navy-900/25',
          )}
        />
      </div>
      <p className={cn('mt-7 font-serif text-[40px] leading-none', accent ? 'text-white' : 'text-navy-900')}>
        {value}
      </p>
      <p
        className={cn(
          'mt-2 font-sans text-[10px] uppercase tracking-[0.2em]',
          accent ? 'text-gold-200' : 'text-navy-900/45',
        )}
      >
        {label}
      </p>
      <p className={cn('mt-1 text-[12px]', accent ? 'text-white/50' : 'text-navy-900/45')}>{hint}</p>
    </Link>
  );
}

export default function Dashboard() {
  const { data, loading, error, reload } = useAsync(
    (signal) => api.get<DashboardStats>('/admin/enquiries/stats', true, signal),
    [],
  );

  if (loading) return <LoadingBlock label="Loading dashboard" />;
  if (error || !data) return <ErrorState message={error ?? 'Dashboard unavailable.'} onRetry={reload} />;

  const maxSeries = Math.max(1, ...data.series.map((point) => point.count));

  return (
    <div className="space-y-8">
      {/* KPIs */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Total enquiries"
          value={data.totals.enquiries}
          hint="All time, from the website"
          icon="Mail"
          accent
          to="/admin/enquiries"
        />
        <KpiCard
          label="Open enquiries"
          value={data.totals.openEnquiries}
          hint="New, in review, contacted or quoted"
          icon="Clock"
          to="/admin/enquiries"
        />
        <KpiCard
          label="Products"
          value={data.totals.products}
          hint="In the catalogue"
          icon="Package"
          to="/admin/products"
        />
        <KpiCard
          label="Active products"
          value={data.totals.activeProducts}
          hint="Visible to buyers"
          icon="CheckCircle2"
          to="/admin/products"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr]">
        {/* Volume chart */}
        <Reveal>
          <section className="border border-navy-900/10 bg-white p-6 sm:p-7">
            <div className="flex items-end justify-between gap-4">
              <div>
                <span className="kicker text-gold-600">Enquiry volume</span>
                <h2 className="mt-3 font-serif text-[24px] leading-tight text-navy-900">
                  Last 14 days
                </h2>
              </div>
              <p className="text-right text-[11.5px] leading-snug text-navy-900/45">
                Peak day
                <span className="mt-0.5 block font-serif text-[19px] text-navy-900">{maxSeries}</span>
              </p>
            </div>

            <div className="mt-8 flex h-44 items-end gap-1.5">
              {data.series.map((point) => (
                <div key={point.date} className="group relative flex flex-1 flex-col items-center justify-end">
                  <span className="pointer-events-none absolute -top-7 whitespace-nowrap border border-navy-900/10 bg-navy-950 px-2 py-1 font-sans text-[10px] text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    {formatDate(point.date)} · {point.count}
                  </span>
                  <div
                    className={cn(
                      'w-full rounded-t-[2px] transition-all duration-500 ease-luxe',
                      point.count > 0
                        ? 'bg-[linear-gradient(180deg,#B18A48_0%,#8E6C33_100%)] group-hover:brightness-110'
                        : 'bg-navy-900/8',
                    )}
                    style={{ height: `${point.count === 0 ? 3 : Math.max(8, (point.count / maxSeries) * 100)}%` }}
                  />
                  <span className="mt-2 font-sans text-[8.5px] text-navy-900/35">
                    {point.date.slice(8)}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </Reveal>

        {/* Status breakdown */}
        <Reveal delay={0.08}>
          <section className="border border-navy-900/10 bg-white p-6 sm:p-7">
            <span className="kicker text-gold-600">Pipeline</span>
            <h2 className="mt-3 font-serif text-[24px] leading-tight text-navy-900">
              Enquiries by status
            </h2>
            <ul className="mt-7 space-y-3.5">
              {STATUS_ORDER.map((status) => {
                const meta = ENQUIRY_STATUS_META[status];
                const count = data.statusCounts[status] ?? 0;
                const percent = data.totals.enquiries ? Math.round((count / data.totals.enquiries) * 100) : 0;
                return (
                  <li key={status}>
                    <div className="flex items-center justify-between gap-4">
                      <span className="flex items-center gap-2.5 text-[12.5px] text-navy-900/70">
                        <span className={cn('h-2 w-2 rounded-full', meta.dot)} />
                        {meta.label}
                      </span>
                      <span className="font-sans text-[12.5px] tabular-nums text-navy-900">
                        {count}
                        <span className="ml-2 text-navy-900/35">{percent}%</span>
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden bg-navy-900/8">
                      <div
                        className="h-full rounded-full bg-[linear-gradient(90deg,#8E6C33,#B18A48)] transition-all duration-700 ease-luxe"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>

            <Link
              to="/admin/enquiries"
              className="mt-7 inline-flex items-center gap-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.16em] text-navy-900/55 transition-colors hover:text-gold-600"
            >
              Manage enquiries
              <span aria-hidden>→</span>
            </Link>
          </section>
        </Reveal>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr]">
        {/* Recent */}
        <Reveal>
          <section className="border border-navy-900/10 bg-white">
            <div className="flex items-center justify-between border-b border-navy-900/10 px-6 py-5">
              <h2 className="font-serif text-[22px] text-navy-900">Recent enquiries</h2>
              <Link
                to="/admin/enquiries"
                className="font-sans text-[10.5px] font-medium uppercase tracking-[0.16em] text-navy-900/50 transition-colors hover:text-gold-600"
              >
                View all →
              </Link>
            </div>

            {data.recent.length === 0 ? (
              <p className="px-6 py-10 text-center text-[13px] text-navy-900/50">
                No enquiries have been received yet.
              </p>
            ) : (
              <ul className="divide-y divide-navy-900/8">
                {data.recent.map((item) => {
                  const meta = ENQUIRY_STATUS_META[item.status];
                  return (
                    <li key={item.id}>
                      <Link
                        to="/admin/enquiries"
                        className="flex items-center gap-4 px-6 py-4 transition-colors duration-300 hover:bg-ivory-100"
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-navy-900/10 bg-ivory-200 font-sans text-[10px] font-semibold text-navy-900">
                          {item.reference.slice(-4)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13.5px] font-medium text-navy-900">
                            {item.fullName}
                            {item.company ? <span className="text-navy-900/45"> · {item.company}</span> : null}
                          </p>
                          <p className="mt-0.5 truncate font-sans text-[11px] text-navy-900/45">
                            {ENQUIRY_TYPE_LABEL[item.type]} · {relativeTime(item.createdAt)}
                          </p>
                        </div>
                        <StatusBadge label={meta.label} className={meta.className} dotClassName={meta.dot} />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </Reveal>

        {/* Enquiry types + quick actions */}
        <Reveal delay={0.08}>
          <div className="space-y-6">
            <section className="border border-navy-900/10 bg-white p-6 sm:p-7">
              <span className="kicker text-gold-600">Channels</span>
              <h2 className="mt-3 font-serif text-[22px] leading-tight text-navy-900">
                Enquiries by type
              </h2>
              <ul className="mt-6 space-y-3">
                {(Object.keys(ENQUIRY_TYPE_LABEL) as Array<keyof typeof ENQUIRY_TYPE_LABEL>).map((type) => (
                  <li key={type} className="flex items-center justify-between border-b border-navy-900/8 pb-3 last:border-0 last:pb-0">
                    <span className="text-[12.5px] text-navy-900/65">{ENQUIRY_TYPE_LABEL[type]}</span>
                    <span className="font-sans text-[13px] font-medium tabular-nums text-navy-900">
                      {data.typeCounts[type as keyof typeof data.typeCounts] ?? 0}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="border border-navy-900/10 bg-navy-950 p-6 text-white sm:p-7">
              <h2 className="font-serif text-[22px] leading-tight">Quick actions</h2>
              <div className="mt-5 flex flex-col gap-2.5">
                {[
                  { label: 'Add a product', to: '/admin/products', icon: 'Plus' },
                  { label: 'Manage categories', to: '/admin/categories', icon: 'Tag' },
                  { label: 'Edit company profile', to: '/admin/settings', icon: 'Settings' },
                ].map((action) => (
                  <Link
                    key={action.label}
                    to={action.to}
                    className="flex items-center justify-between border border-white/12 px-4 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-white/70 transition-colors duration-400 hover:border-gold-400/50 hover:text-white"
                  >
                    <span className="flex items-center gap-3">
                      <Icon name={action.icon} className="h-4 w-4 text-gold-300" />
                      {action.label}
                    </span>
                    <span aria-hidden>→</span>
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
