'use client';

import { useCallback, useEffect, useState } from 'react';
import { Download, Inbox, Mail, Phone, Search, Trash2 } from 'lucide-react';
import { api, Badge, EmptyState, ErrorNote, Field, Loading, Modal, PageTitle, useConfirm, useToast } from '@/components/admin/ui';
import { WhatsAppIcon } from '@/components/icons';
import { cn, digits, formatDateTime } from '@/lib/utils';

const STATUSES = ['new', 'contacted', 'qualified', 'won', 'lost'];
const SOURCE_LABELS = { contact: 'Contact form', calculator: 'Cost calculator', callback: 'Call-back card', package: 'Package enquiry' };

function LeadDetail({ lead, onClose, onChange, onDelete }) {
  const toast = useToast();
  const [notes, setNotes] = useState(lead.notes || '');
  const [busy, setBusy] = useState(false);

  useEffect(() => setNotes(lead.notes || ''), [lead._id, lead.notes]);

  async function patch(body, message) {
    setBusy(true);
    try {
      const { item } = await api(`/api/admin/leads/${lead._id}`, { method: 'PATCH', body });
      onChange(item);
      if (message) toast(message);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  const phone = digits(lead.phone);
  const details = Object.entries(lead.details || {});

  return (
    <Modal
      open
      onClose={onClose}
      title={lead.name || 'Enquiry'}
      size="md"
      footer={
        <>
          <button type="button" className="adm-btn adm-btn-danger mr-auto" onClick={() => onDelete(lead)}>
            <Trash2 className="size-4" /> Delete
          </button>
          <button type="button" className="adm-btn adm-btn-plain" onClick={onClose}>Close</button>
          <button type="button" className="adm-btn adm-btn-primary" disabled={busy || notes === (lead.notes || '')} onClick={() => patch({ notes }, 'Notes saved')}>Save notes</button>
        </>
      }
    >
      <div className="flex flex-wrap gap-2">
        {phone && (
          <a href={`tel:+${phone}`} className="adm-btn adm-btn-plain"><Phone className="size-4" /> {lead.phone}</a>
        )}
        {phone && (
          <a href={`https://wa.me/${phone}`} target="_blank" rel="noopener noreferrer" className="adm-btn adm-btn-plain"><WhatsAppIcon className="size-4 text-whatsapp" /> WhatsApp</a>
        )}
        {lead.email && (
          <a href={`mailto:${lead.email}`} className="adm-btn adm-btn-plain"><Mail className="size-4" /> {lead.email}</a>
        )}
      </div>

      <dl className="mt-5 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
        {[
          ['Received', formatDateTime(lead.createdAt)],
          ['Form', SOURCE_LABELS[lead.source] || lead.source],
          ['Service', lead.service],
          ['Company', lead.company],
          ['Page', lead.page],
          ...details,
        ]
          .filter(([, v]) => v !== '' && v !== undefined && v !== null)
          .map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-muted">{k}</dt>
              <dd className="font-medium text-ink">{String(v)}</dd>
            </div>
          ))}
      </dl>

      {lead.message && (
        <div className="mt-5">
          <p className="text-xs text-muted">Message</p>
          <p className="mt-1 whitespace-pre-wrap rounded-lg bg-[#f4f5fa] p-3.5 text-sm leading-relaxed text-ink">{lead.message}</p>
        </div>
      )}

      <div className="mt-5 grid gap-4">
        <Field label="Status">
          <div className="flex flex-wrap gap-1.5">
            {STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                disabled={busy}
                onClick={() => lead.status !== s && patch({ status: s }, `Marked as ${s}`)}
                aria-pressed={lead.status === s}
                className={cn('rounded-full border px-3 py-1.5 text-xs font-semibold capitalize transition-colors', lead.status === s ? 'border-ink bg-ink text-white' : 'border-[#cfd4e4] bg-white text-body hover:border-ink hover:text-ink')}
              >
                {s}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Internal notes" htmlFor="lead-notes" hint="Only visible in the dashboard.">
          <textarea id="lead-notes" rows={3} className="adm-input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Call outcome, quote sent, next step…" />
        </Field>
      </div>
    </Modal>
  );
}

export default function LeadsPage() {
  const toast = useToast();
  const confirm = useConfirm();
  const [status, setStatus] = useState('all');
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ loading: true, error: '', data: null });
  const [openLead, setOpenLead] = useState(null);
  const [ready, setReady] = useState(false);

  // Read ?status= and ?open= once (links from the dashboard)
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    if (STATUSES.includes(sp.get('status'))) setStatus(sp.get('status'));
    const open = sp.get('open');
    setReady(true);
    if (open) {
      api(`/api/admin/leads?q=`)
        .then((d) => setOpenLead(d.items.find((l) => l._id === open) || null))
        .catch(() => {});
    }
  }, []);

  // Debounce the search box
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(q.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const query = new URLSearchParams({ ...(status !== 'all' ? { status } : {}), ...(search ? { q: search } : {}) });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    try {
      const params = new URLSearchParams({ page: String(page), ...(status !== 'all' ? { status } : {}), ...(search ? { q: search } : {}) });
      const data = await api(`/api/admin/leads?${params}`);
      setState({ loading: false, error: '', data });
    } catch (err) {
      setState({ loading: false, error: err.message, data: null });
    }
  }, [page, status, search]);

  useEffect(() => {
    if (ready) load();
  }, [load, ready]);

  async function remove(lead) {
    const ok = await confirm({
      title: 'Delete this enquiry?',
      message: `The enquiry from ${lead.name || lead.phone || lead.email || 'this visitor'} will be deleted permanently.`,
      confirmLabel: 'Delete enquiry',
    });
    if (!ok) return;
    try {
      await api(`/api/admin/leads/${lead._id}`, { method: 'DELETE' });
      toast('Enquiry deleted');
      setOpenLead(null);
      load();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  function onLeadChange(item) {
    setOpenLead(item);
    setState((s) => (s.data ? { ...s, data: { ...s.data, items: s.data.items.map((l) => (l._id === item._id ? item : l)) } } : s));
    load();
  }

  const { data, loading, error } = state;
  const counts = data?.counts || {};

  return (
    <>
      <PageTitle title="Enquiries" text="Every message sent through the website forms, the cost calculator and the call-back card.">
        <a href={`/api/admin/leads/export?${query}`} className="adm-btn adm-btn-plain"><Download className="size-4" /> Export CSV</a>
      </PageTitle>

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1" role="group" aria-label="Filter by status">
          {['all', ...STATUSES].map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={status === s}
              onClick={() => {
                setStatus(s);
                setPage(1);
              }}
              className={cn('inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-semibold capitalize transition-colors', status === s ? 'border-ink bg-ink text-white' : 'border-[#cfd4e4] bg-white text-body hover:text-ink')}
            >
              {s}
              <span className={cn('rounded-full px-1.5 text-xs tabular-nums', status === s ? 'bg-white/20' : 'bg-mist')}>{counts[s] ?? 0}</span>
            </button>
          ))}
        </div>
        <div className="relative lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input className="adm-input pl-9" placeholder="Search name, phone, email" aria-label="Search enquiries" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      {loading && !data ? (
        <Loading />
      ) : error ? (
        <ErrorNote message={error} onRetry={load} />
      ) : data.items.length === 0 ? (
        <EmptyState icon={Inbox} title={search || status !== 'all' ? 'No enquiries match' : 'No enquiries yet'} text={search || status !== 'all' ? 'Try a different search or status.' : 'When a visitor sends a form on the website, it appears here.'} />
      ) : (
        <>
          <div className={cn('adm-card overflow-hidden transition-opacity', loading && 'opacity-60')}>
            <ul className="divide-y divide-line">
              {data.items.map((lead) => (
                <li key={lead._id}>
                  <button type="button" onClick={() => setOpenLead(lead)} className="flex w-full flex-col gap-1.5 px-4 py-3.5 text-left transition-colors hover:bg-[#f8f9fd] sm:flex-row sm:items-center sm:gap-4 sm:px-5">
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        {lead.status === 'new' && <span className="size-2 shrink-0 rounded-full bg-accent" aria-hidden="true" />}
                        <span className={cn('truncate text-ink', lead.status === 'new' ? 'font-bold' : 'font-semibold')}>{lead.name || 'Unnamed'}</span>
                      </span>
                      <span className="block truncate text-sm text-body">{[lead.phone, lead.email].filter(Boolean).join(', ')}</span>
                    </span>
                    <span className="min-w-0 text-sm text-body sm:w-56">
                      <span className="block truncate font-medium text-ink">{lead.service || SOURCE_LABELS[lead.source] || lead.source}</span>
                      <span className="block truncate text-xs text-muted">{SOURCE_LABELS[lead.source] || lead.source}</span>
                    </span>
                    <span className="flex items-center gap-3 text-xs text-muted sm:w-52 sm:justify-end">
                      <Badge tone={lead.status} />
                      {formatDateTime(lead.createdAt)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 flex items-center justify-between text-sm text-muted">
            <span>{data.total} enquir{data.total === 1 ? 'y' : 'ies'}</span>
            {data.pages > 1 && (
              <span className="flex items-center gap-2">
                <button type="button" className="adm-btn adm-btn-plain !min-h-9" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
                <span className="tabular-nums">Page {data.page} of {data.pages}</span>
                <button type="button" className="adm-btn adm-btn-plain !min-h-9" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)}>Next</button>
              </span>
            )}
          </div>
        </>
      )}

      {openLead && <LeadDetail lead={openLead} onClose={() => setOpenLead(null)} onChange={onLeadChange} onDelete={remove} />}
    </>
  );
}
