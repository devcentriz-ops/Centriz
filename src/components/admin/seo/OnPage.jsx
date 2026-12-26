'use client';

import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Pencil, Search } from 'lucide-react';
import { api, Badge, EmptyState, Field, Loading, Modal, useToast } from '@/components/admin/ui';
import { SeoFields } from '@/components/admin/SeoFields';
import { DESC_MAX, DESC_MIN, SEO_DEFAULT, TITLE_MAX, TITLE_MIN } from '@/lib/seo-shared';
import { cn } from '@/lib/utils';

const endpoint = (row) => `/api/admin/${row.kind === 'page' ? 'pages' : 'posts'}/${row.id}`;

function Length({ value, min, max }) {
  const n = value.length;
  const tone = n === 0 ? 'text-rose-600' : n > max || n < min ? 'text-amber-700' : 'text-emerald-600';
  return <span className={cn('tabular-nums font-semibold', tone)}>{n === 0 ? 'Missing' : n}</span>;
}

function Score({ value }) {
  if (value === null) return <span className="text-xs text-muted">Draft</span>;
  const tone = value >= 80 ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' : value >= 50 ? 'bg-amber-50 text-amber-800 ring-amber-600/25' : 'bg-rose-50 text-rose-700 ring-rose-600/20';
  return <span className={cn('inline-flex min-w-11 justify-center rounded-full px-2 py-0.5 text-xs font-bold tabular-nums ring-1 ring-inset', tone)}>{value}</span>;
}

/** Edit the SEO settings (and address) of one page or post without opening its full editor. */
function SeoEditor({ row, onClose, onSaved }) {
  const toast = useToast();
  const [item, setItem] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api(endpoint(row))
      .then((d) => setItem({ ...d.item, seo: { ...SEO_DEFAULT, ...(d.item.seo || {}) } }))
      .catch((err) => {
        toast(err.message, 'error');
        onClose();
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [row.id]);

  async function save() {
    setBusy(true);
    try {
      await api(endpoint(row), { method: 'PUT', body: item });
      toast('SEO settings saved');
      onSaved();
    } catch (err) {
      toast(err.message, 'error');
      setBusy(false);
    }
  }

  const isHome = row.kind === 'page' && row.url === '/';
  return (
    <Modal
      open
      onClose={onClose}
      title={`SEO: ${row.title}`}
      size="md"
      footer={
        <>
          <button type="button" className="adm-btn adm-btn-plain" onClick={onClose}>Cancel</button>
          <button type="button" className="adm-btn adm-btn-accent" onClick={save} disabled={!item || busy}>Save SEO settings</button>
        </>
      }
    >
      {!item ? (
        <Loading />
      ) : (
        <div className="grid gap-4">
          {!isHome && (
            <Field label="URL slug" htmlFor="seo-slug" hint="Lowercase words separated by dashes. Changing it breaks existing links, so add a redirect from the old address.">
              <div className="flex">
                <span className="inline-flex items-center rounded-l-lg border border-r-0 border-[#cfd4e4] bg-[#f4f5fa] px-3 text-sm text-muted">/</span>
                <input id="seo-slug" className="adm-input !rounded-l-none" value={item.slug} onChange={(e) => setItem({ ...item, slug: e.target.value.toLowerCase().replace(/[^a-z0-9/-]+/g, '-') })} />
              </div>
            </Field>
          )}
          <SeoFields value={item.seo} onChange={(seo) => setItem({ ...item, seo })} fallbackTitle={row.seoTitle} fallbackDescription={item.excerpt || ''} url={isHome ? '/' : `/${item.slug}`} kind={row.kind} />
        </div>
      )}
    </Modal>
  );
}

/** On-page SEO: titles, descriptions, keywords and index status for every page and post in one table. */
export function OnPage({ audit, reload }) {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [editing, setEditing] = useState(null);

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return audit.docs
      .filter((r) => (filter === 'all' ? true : filter === 'issues' ? r.errors + r.warnings > 0 : r.kind === filter))
      .filter((r) => !term || r.title.toLowerCase().includes(term) || r.url.includes(term) || r.focusKeyword.toLowerCase().includes(term))
      .sort((a, b) => (a.score ?? 101) - (b.score ?? 101));
  }, [audit.docs, q, filter]);

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="inline-flex w-fit rounded-lg border border-[#cfd4e4] bg-white p-0.5" role="group" aria-label="Filter">
          {[['all', 'All'], ['issues', 'With issues'], ['page', 'Pages'], ['post', 'Blog posts']].map(([key, label]) => (
            <button key={key} type="button" onClick={() => setFilter(key)} aria-pressed={filter === key} className={cn('rounded-md px-3 py-1.5 text-sm font-semibold', filter === key ? 'bg-ink text-white' : 'text-body hover:text-ink')}>
              {label}
            </button>
          ))}
        </div>
        <div className="relative lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input className="adm-input pl-9" placeholder="Search title, address or keyword" aria-label="Search" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={Search} title="Nothing matches" text="Try a different search or filter." />
      ) : (
        <div className="adm-card overflow-x-auto">
          <table className="w-full min-w-[52rem] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs text-muted">
                <th scope="col" className="px-4 py-3 font-semibold sm:px-5">Page</th>
                <th scope="col" className="px-3 py-3 font-semibold">SEO title</th>
                <th scope="col" className="px-3 py-3 font-semibold">Description</th>
                <th scope="col" className="px-3 py-3 font-semibold">Focus keyword</th>
                <th scope="col" className="px-3 py-3 font-semibold">Robots</th>
                <th scope="col" className="px-3 py-3 font-semibold">Score</th>
                <th scope="col" className="px-3 py-3" aria-label="Actions" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((row) => (
                <tr key={`${row.kind}-${row.id}`} className="align-top hover:bg-[#f8f9fd]">
                  <td className="max-w-[18rem] px-4 py-3 sm:px-5">
                    <button type="button" onClick={() => setEditing(row)} className="block max-w-full truncate text-left font-semibold text-ink hover:text-royal">{row.title}</button>
                    <span className="flex items-center gap-2 text-xs text-muted">
                      <span className="truncate">{row.url}</span>
                      <span className="shrink-0 rounded bg-mist px-1.5 py-0.5 font-semibold text-royal">{row.kind === 'page' ? 'Page' : 'Blog'}</span>
                    </span>
                  </td>
                  <td className="max-w-[15rem] px-3 py-3">
                    <span className="line-clamp-2 text-ink" title={row.seoTitle}>{row.seoTitle}</span>
                    <span className="text-xs text-muted"><Length value={row.seoTitle} min={TITLE_MIN} max={TITLE_MAX} /> / {TITLE_MAX}{row.customTitle ? '' : ', from template'}</span>
                  </td>
                  <td className="max-w-[15rem] px-3 py-3">
                    <span className="line-clamp-2" title={row.description}>{row.description || 'No description'}</span>
                    <span className="text-xs text-muted"><Length value={row.description} min={DESC_MIN} max={DESC_MAX} /> / {DESC_MAX}</span>
                  </td>
                  <td className="px-3 py-3">{row.focusKeyword || <span className="text-muted">Not set</span>}</td>
                  <td className="px-3 py-3">{row.status !== 'published' ? <Badge tone="draft" /> : row.noindex ? <Badge tone="lost">Noindex</Badge> : <Badge tone="published">Index</Badge>}</td>
                  <td className="px-3 py-3"><Score value={row.score} /></td>
                  <td className="whitespace-nowrap px-3 py-3 text-right">
                    <button type="button" className="adm-btn adm-btn-quiet adm-btn-icon" onClick={() => setEditing(row)} aria-label={`Edit SEO for ${row.title}`} title="Edit SEO"><Pencil className="size-4" /></button>
                    <a href={row.url} target="_blank" rel="noopener noreferrer" className="adm-btn adm-btn-quiet adm-btn-icon" aria-label={`View ${row.title}`} title="View"><ExternalLink className="size-4" /></a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-3 text-xs text-muted">{rows.length} of {audit.docs.length} pages and posts. Lowest scores first.</p>

      {editing && (
        <SeoEditor
          row={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}
    </>
  );
}