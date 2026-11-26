import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Icon } from '../../components/common/Icon';
import { Badge, StatusBadge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/form';
import { ConfirmDialog, Modal } from '../../components/ui/Modal';
import { EmptyState, ErrorState, LoadingBlock, Pagination } from '../../components/ui/Feedback';
import { ApiError, api } from '../../lib/api';
import { useAsync, useDebounced } from '../../lib/hooks';
import { useToast } from '../../context/ToastContext';
import type { Enquiry, EnquiryStatus } from '../../lib/types';
import {
  ENQUIRY_STATUS_META,
  ENQUIRY_TYPE_LABEL,
  cn,
  formatDateTime,
  mailtoHref,
  relativeTime,
  telHref,
} from '../../lib/utils';

const STATUS_ORDER: EnquiryStatus[] = ['NEW', 'IN_REVIEW', 'CONTACTED', 'QUOTED', 'CLOSED', 'SPAM'];

const TYPE_FILTER = [
  { value: '', label: 'All enquiry types' },
  { value: 'BUYER', label: 'Buyer enquiry' },
  { value: 'SUPPLIER', label: 'Supplier partnership' },
  { value: 'SOURCING', label: 'Sourcing request' },
  { value: 'GENERAL', label: 'General enquiry' },
];

const SORT_FILTER = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
];

const ACTIVITY_ICON: Record<string, string> = {
  CREATED: 'Sparkles',
  STATUS_CHANGE: 'RefreshCw',
  NOTE: 'ClipboardList',
  EMAIL: 'Mail',
};

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="font-sans text-[10px] uppercase tracking-[0.16em] text-navy-900/40">{label}</dt>
      <dd className="break-words text-[13px] text-navy-900">{children}</dd>
    </div>
  );
}

function EnquiryDetail({
  enquiryId,
  open,
  onClose,
  onChanged,
}: {
  enquiryId: string | null;
  open: boolean;
  onClose: () => void;
  onChanged: () => void;
}) {
  const toast = useToast();
  const [data, setData] = useState<Enquiry | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<EnquiryStatus>('NEW');
  const [notes, setNotes] = useState('');
  const [noteText, setNoteText] = useState('');
  const [saving, setSaving] = useState(false);
  const [addingNote, setAddingNote] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    if (!enquiryId) return;
    setLoading(true);
    setError(null);
    try {
      const response = await api.get<{ enquiry: Enquiry }>(`/admin/enquiries/${enquiryId}`, true);
      setData(response.enquiry);
      setStatus(response.enquiry.status);
      setNotes(response.enquiry.adminNotes ?? '');
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'We could not load this enquiry.');
    } finally {
      setLoading(false);
    }
  }, [enquiryId]);

  useEffect(() => {
    if (open && enquiryId) load();
  }, [open, enquiryId, load]);

  useEffect(() => {
    if (!open) setNoteText('');
  }, [open]);

  const save = async () => {
    if (!enquiryId) return;
    setSaving(true);
    try {
      const response = await api.patch<{ enquiry: Enquiry }>(
        `/admin/enquiries/${enquiryId}`,
        { status, adminNotes: notes },
        true,
      );
      setData(response.enquiry);
      setStatus(response.enquiry.status);
      setNotes(response.enquiry.adminNotes ?? '');
      toast.success('Enquiry updated', `${response.enquiry.reference} has been saved.`);
      onChanged();
    } catch (caught) {
      toast.error('Could not update', caught instanceof ApiError ? caught.message : 'Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const addNote = async () => {
    if (!enquiryId || !noteText.trim()) return;
    setAddingNote(true);
    try {
      const response = await api.post<{ enquiry: Enquiry }>(
        `/admin/enquiries/${enquiryId}/notes`,
        { message: noteText.trim() },
        true,
      );
      setData(response.enquiry);
      setNoteText('');
      toast.success('Note added', 'The note is now on the timeline.');
      onChanged();
    } catch (caught) {
      toast.error('Could not add note', caught instanceof ApiError ? caught.message : 'Please try again.');
    } finally {
      setAddingNote(false);
    }
  };

  const remove = async () => {
    if (!enquiryId) return;
    setDeleting(true);
    try {
      await api.del(`/admin/enquiries/${enquiryId}`, true);
      toast.success('Enquiry deleted', 'The record has been removed.');
      setConfirmDelete(false);
      onChanged();
      onClose();
    } catch (caught) {
      toast.error('Could not delete', caught instanceof ApiError ? caught.message : 'Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const meta = data ? ENQUIRY_STATUS_META[data.status] : null;

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        size="xl"
        title={data ? data.reference : 'Enquiry'}
        description={data ? `${ENQUIRY_TYPE_LABEL[data.type]} · received ${formatDateTime(data.createdAt)}` : undefined}
        footer={
          <>
            <Button
              variant="danger"
              onClick={() => setConfirmDelete(true)}
              disabled={!data || saving || deleting}
              iconLeft={<Icon name="Trash2" className="h-4 w-4" />}
              sheen={false}
            >
              Delete
            </Button>
            <div className="flex-1" />
            <Button variant="ghost" onClick={onClose} sheen={false}>
              Close
            </Button>
            <Button variant="primary" onClick={save} loading={saving} disabled={!data}>
              Save changes
            </Button>
          </>
        }
      >
        {loading && !data ? (
          <LoadingBlock label="Loading enquiry" />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : !data ? (
          <EmptyState title="No enquiry selected" />
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
            {/* Left: enquiry content */}
            <div className="space-y-7">
              <div className="flex flex-wrap items-center gap-2">
                {meta ? <StatusBadge label={meta.label} className={meta.className} dotClassName={meta.dot} /> : null}
                <Badge tone="navy">{ENQUIRY_TYPE_LABEL[data.type]}</Badge>
                {data.source ? <Badge tone="muted">{data.source}</Badge> : null}
              </div>

              <dl className="grid grid-cols-2 gap-4">
                <DetailRow label="Contact">{data.fullName}</DetailRow>
                <DetailRow label="Email">
                  <a href={mailtoHref(data.email)} className="text-gold-700 hover:underline">
                    {data.email}
                  </a>
                </DetailRow>
                <DetailRow label="Phone">
                  {data.phone ? (
                    <a href={telHref(data.phone)} className="text-gold-700 hover:underline">
                      {data.phone}
                    </a>
                  ) : (
                    <span className="text-navy-900/40">—</span>
                  )}
                </DetailRow>
                <DetailRow label="Company">{data.company ?? <span className="text-navy-900/40">—</span>}</DetailRow>
                <DetailRow label="Country">{data.country ?? <span className="text-navy-900/40">—</span>}</DetailRow>
                <DetailRow label="Job title">{data.jobTitle ?? <span className="text-navy-900/40">—</span>}</DetailRow>
              </dl>

              <div className="grid grid-cols-2 gap-4 border-t border-navy-900/8 pt-5">
                <DetailRow label="Product">
                  {data.product ? (
                    <Link to={`/products/${data.product.slug}`} className="text-gold-700 hover:underline">
                      {data.product.name}
                    </Link>
                  ) : (
                    <span className="text-navy-900/40">—</span>
                  )}
                </DetailRow>
                <DetailRow label="Quantity">{data.quantity ?? <span className="text-navy-900/40">—</span>}</DetailRow>
                <DetailRow label="Target price">
                  {data.targetPrice ?? <span className="text-navy-900/40">—</span>}
                </DetailRow>
                <DetailRow label="Incoterm">
                  {data.incoterm ?? <span className="text-navy-900/40">—</span>}
                </DetailRow>
                <DetailRow label="Destination">
                  {data.destination ?? <span className="text-navy-900/40">—</span>}
                </DetailRow>
                <DetailRow label="Subject">{data.subject ?? <span className="text-navy-900/40">—</span>}</DetailRow>
              </div>

              <div className="border-t border-navy-900/8 pt-5">
                <p className="font-sans text-[10px] uppercase tracking-[0.16em] text-navy-900/40">Message</p>
                <p className="mt-2 whitespace-pre-wrap text-[13.5px] leading-relaxed text-navy-900/80">
                  {data.message}
                </p>
              </div>

              <div className="border-t border-navy-900/8 pt-5">
                <p className="font-sans text-[10px] uppercase tracking-[0.16em] text-navy-900/40">Timeline</p>
                <ol className="mt-3 space-y-3.5">
                  {(data.activities ?? []).map((activity) => (
                    <li key={activity.id} className="flex gap-3">
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center border border-navy-900/12 bg-ivory-100 text-navy-900/55">
                        <Icon name={ACTIVITY_ICON[activity.type] ?? 'Info'} className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[12.5px] leading-snug text-navy-900">{activity.message}</p>
                        <p className="mt-0.5 font-sans text-[10.5px] uppercase tracking-[0.1em] text-navy-900/35">
                          {activity.actor ?? 'System'} · {relativeTime(activity.createdAt)}
                        </p>
                      </div>
                    </li>
                  ))}
                  {(data.activities ?? []).length === 0 ? (
                    <li className="text-[12.5px] text-navy-900/40">No activity recorded yet.</li>
                  ) : null}
                </ol>
              </div>

              <div className="border-t border-navy-900/8 pt-5">
                <p className="font-sans text-[10px] uppercase tracking-[0.16em] text-navy-900/40">Add a note</p>
                <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                  <input
                    value={noteText}
                    onChange={(event) => setNoteText(event.target.value)}
                    placeholder="e.g. Sent FOB quotation, awaiting buyer confirmation."
                    className="h-11 flex-1 rounded-[2px] border border-navy-900/15 bg-white px-3.5 text-[13px] outline-none transition focus:border-gold-500 focus:ring-2 focus:ring-gold-500/15"
                  />
                  <Button
                    variant="outline"
                    onClick={addNote}
                    loading={addingNote}
                    disabled={!noteText.trim()}
                    className="shrink-0"
                  >
                    Add note
                  </Button>
                </div>
              </div>
            </div>

            {/* Right: workflow */}
            <aside className="space-y-6 lg:border-l lg:border-navy-900/8 lg:pl-8">
              <div>
                <p className="font-sans text-[10px] uppercase tracking-[0.16em] text-navy-900/40">Status</p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {STATUS_ORDER.map((value) => {
                    const option = ENQUIRY_STATUS_META[value];
                    const active = status === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setStatus(value)}
                        className={cn(
                          'flex items-center gap-2 border px-3 py-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.12em] transition',
                          active
                            ? 'border-navy-900 bg-navy-900 text-white'
                            : 'border-navy-900/15 text-navy-900/70 hover:border-navy-900/40',
                        )}
                      >
                        <span className={cn('h-1.5 w-1.5 rounded-full', active ? 'bg-gold-300' : option.dot)} />
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="enquiry-notes"
                  className="font-sans text-[10px] uppercase tracking-[0.16em] text-navy-900/40"
                >
                  Internal notes
                </label>
                <Textarea
                  id="enquiry-notes"
                  rows={6}
                  className="mt-3"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Private notes for the trade desk. Never shown to the buyer."
                />
              </div>

              <div className="border border-navy-900/10 bg-ivory-100 p-4">
                <p className="font-sans text-[10px] uppercase tracking-[0.16em] text-navy-900/40">Quick actions</p>
                <div className="mt-3 flex flex-col gap-2">
                  <a
                    href={mailtoHref(data.email, `Re: ${data.reference} — VAYORA GLOBAL`)}
                    className="flex items-center gap-2 border border-navy-900/15 px-3.5 py-2.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.14em] text-navy-900 transition hover:border-navy-900/45"
                  >
                    <Icon name="Mail" className="h-3.5 w-3.5" />
                    Reply by e-mail
                  </a>
                  {data.phone ? (
                    <a
                      href={telHref(data.phone)}
                      className="flex items-center gap-2 border border-navy-900/15 px-3.5 py-2.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.14em] text-navy-900 transition hover:border-navy-900/45"
                    >
                      <Icon name="Phone" className="h-3.5 w-3.5" />
                      Call contact
                    </a>
                  ) : null}
                </div>
                <p className="mt-3 text-[11px] leading-relaxed text-navy-900/45">
                  Setting the status to Contacted, Quoted or Closed sends the enquirer an automatic status e-mail.
                </p>
              </div>
            </aside>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={remove}
        busy={deleting}
        title="Delete enquiry?"
        message={`${data?.reference ?? 'This enquiry'} and its activity history will be permanently removed.`}
        confirmLabel="Delete enquiry"
      />
    </>
  );
}

export default function AdminEnquiries() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const status = params.get('status') ?? '';
  const type = params.get('type') ?? '';
  const sort = params.get('sort') ?? 'newest';
  const page = Math.max(1, Number(params.get('page') ?? '1') || 1);
  const debouncedQ = useDebounced(q, 350);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [exporting, setExporting] = useState<'csv' | 'json' | null>(null);

  const update = useCallback(
    (patch: Record<string, string | number | undefined>) => {
      const next = new URLSearchParams(params);
      Object.entries(patch).forEach(([key, value]) => {
        if (value === undefined || value === '') next.delete(key);
        else next.set(key, String(value));
      });
      setParams(next, { replace: true });
    },
    [params, setParams],
  );

  const query = (() => {
    const search = new URLSearchParams();
    if (debouncedQ) search.set('q', debouncedQ);
    if (status) search.set('status', status);
    if (type) search.set('type', type);
    search.set('sort', sort);
    search.set('page', String(page));
    search.set('limit', '15');
    return search.toString();
  })();

  const listQuery = useAsync(
    (signal) =>
      api.get<{ enquiries: Enquiry[]; counts: Record<string, number>; pagination: { pages: number; total: number } }>(
        `/admin/enquiries?${query}`,
        true,
        signal,
      ),
    [query],
  );

  const enquiries = listQuery.data?.enquiries ?? [];
  const counts = listQuery.data?.counts ?? {};
  const pagination = listQuery.data?.pagination;
  const totalAll = Object.values(counts).reduce((sum, value) => sum + value, 0);

  const exportRecords = async (format: 'csv' | 'json') => {
    setExporting(format);
    try {
      const search = new URLSearchParams();
      search.set('format', format);
      if (debouncedQ) search.set('q', debouncedQ);
      if (status) search.set('status', status);
      if (type) search.set('type', type);
      await api.download(`/admin/enquiries/export?${search.toString()}`, `vayora-enquiries.${format}`);
      toast.success('Export ready', `Your ${format.toUpperCase()} file has been downloaded.`);
    } catch (error) {
      toast.error('Export failed', error instanceof ApiError ? error.message : 'Please try again.');
    } finally {
      setExporting(null);
    }
  };

  const openDetail = (id: string) => {
    setSelectedId(id);
    setDetailOpen(true);
  };

  const tabs: Array<{ value: string; label: string; count: number }> = [
    { value: '', label: 'All', count: totalAll },
    ...STATUS_ORDER.map((value) => ({
      value,
      label: ENQUIRY_STATUS_META[value].label,
      count: counts[value] ?? 0,
    })),
  ];

  return (
    <div className="space-y-6">
      {/* Status tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.value || 'all'}
            type="button"
            onClick={() => update({ status: tab.value || undefined, page: undefined })}
            className={cn(
              'inline-flex items-center gap-2 border px-3.5 py-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.14em] transition',
              status === tab.value
                ? 'border-navy-900 bg-navy-900 text-white'
                : 'border-navy-900/15 bg-white text-navy-900/70 hover:border-navy-900/40',
            )}
          >
            {tab.label}
            <span
              className={cn(
                'rounded-[2px] px-1.5 py-0.5 text-[10px] tabular-nums',
                status === tab.value ? 'bg-white/15 text-white' : 'bg-navy-900/[0.06] text-navy-900/55',
              )}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-4 border border-navy-900/10 bg-white p-5 xl:flex-row xl:items-end xl:justify-between">
        <div className="grid w-full gap-4 sm:grid-cols-3 xl:max-w-2xl">
          <Input
            iconName="Search"
            placeholder="Search references, names…"
            value={q}
            onChange={(event) => update({ q: event.target.value, page: undefined })}
            aria-label="Search enquiries"
          />
          <Select
            options={TYPE_FILTER}
            value={type}
            onChange={(event) => update({ type: event.target.value, page: undefined })}
            aria-label="Filter by type"
          />
          <Select
            options={SORT_FILTER}
            value={sort}
            onChange={(event) => update({ sort: event.target.value, page: undefined })}
            aria-label="Sort enquiries"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            onClick={() => exportRecords('csv')}
            loading={exporting === 'csv'}
            iconLeft={<Icon name="FileSpreadsheet" className="h-4 w-4" />}
          >
            Export CSV
          </Button>
          <Button
            variant="outline"
            onClick={() => exportRecords('json')}
            loading={exporting === 'json'}
            iconLeft={<Icon name="Download" className="h-4 w-4" />}
          >
            Export JSON
          </Button>
        </div>
      </div>

      {/* List */}
      <div className="border border-navy-900/10 bg-white">
        <div className="flex items-center justify-between border-b border-navy-900/10 px-5 py-4">
          <p className="font-sans text-[11px] uppercase tracking-[0.16em] text-navy-900/50">
            {listQuery.loading ? 'Loading' : `${pagination?.total ?? enquiries.length} results`}
          </p>
          <span className="font-sans text-[10.5px] uppercase tracking-[0.14em] text-navy-900/35">
            Click a row to open
          </span>
        </div>

        {listQuery.error ? (
          <div className="p-6">
            <ErrorState message={listQuery.error} onRetry={listQuery.reload} />
          </div>
        ) : listQuery.loading ? (
          <LoadingBlock label="Loading enquiries" />
        ) : enquiries.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Icon name="Mail" className="h-5 w-5" />}
              title="No enquiries found"
              message="New enquiries from the website will appear here. Try adjusting the filters."
            />
          </div>
        ) : (
          <ul className="divide-y divide-navy-900/8">
            {enquiries.map((enquiry) => {
              const meta = ENQUIRY_STATUS_META[enquiry.status];
              return (
                <li key={enquiry.id}>
                  <button
                    type="button"
                    onClick={() => openDetail(enquiry.id)}
                    className="grid w-full gap-3 px-5 py-4 text-left transition-colors duration-300 hover:bg-ivory-100 lg:grid-cols-[130px_1fr_200px_150px_120px] lg:items-center"
                  >
                    <div>
                      <p className="font-mono text-[12px] text-navy-900">{enquiry.reference}</p>
                      <p className="mt-0.5 font-sans text-[10px] uppercase tracking-[0.12em] text-navy-900/35">
                        {ENQUIRY_TYPE_LABEL[enquiry.type]}
                      </p>
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-medium text-navy-900">{enquiry.fullName}</p>
                      <p className="truncate text-[12px] text-navy-900/50">
                        {enquiry.company ? `${enquiry.company} · ` : ''}
                        {enquiry.email}
                      </p>
                    </div>

                    <div className="min-w-0 text-[12px] text-navy-900/55">
                      <p className="truncate">{enquiry.product?.name ?? enquiry.subject ?? 'General enquiry'}</p>
                      <p className="truncate text-navy-900/40">
                        {[enquiry.country, enquiry.quantity].filter(Boolean).join(' · ') || '—'}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <StatusBadge label={meta.label} className={meta.className} dotClassName={meta.dot} />
                    </div>

                    <div className="flex items-center justify-between gap-3 lg:justify-end">
                      <span className="font-sans text-[11px] text-navy-900/45">{relativeTime(enquiry.createdAt)}</span>
                      <Icon name="ChevronRight" className="h-4 w-4 text-navy-900/30" />
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {pagination && pagination.pages > 1 ? (
          <div className="border-t border-navy-900/10 px-5 py-5">
            <Pagination page={page} pages={pagination.pages} onChange={(next) => update({ page: next })} />
          </div>
        ) : null}
      </div>

      <EnquiryDetail
        enquiryId={selectedId}
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        onChanged={listQuery.reload}
      />
    </div>
  );
}
