'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Copy, ExternalLink, FilePlus2, FileStack, Pencil, Search, Trash2 } from 'lucide-react';
import { api, Badge, EmptyState, ErrorNote, Loading, PageTitle, useConfirm, useLoad, useToast } from '@/components/admin/ui';
import { formatDate } from '@/lib/utils';

export default function PagesListPage() {
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const { data, loading, error, reload } = useLoad('/api/admin/pages');
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');

  const items = useMemo(() => {
    const term = q.trim().toLowerCase();
    return (data?.items || [])
      .filter((p) => filter === 'all' || p.status === filter)
      .filter((p) => !term || p.title.toLowerCase().includes(term) || p.slug.includes(term))
      .sort((a, b) => (a.slug === 'home' ? -1 : b.slug === 'home' ? 1 : a.title.localeCompare(b.title)));
  }, [data, q, filter]);

  async function duplicate(page) {
    try {
      const { item } = await api('/api/admin/pages', { method: 'POST', body: { duplicateOf: page._id } });
      toast('Page duplicated as a draft');
      router.push(`/admin/pages/${item._id}`);
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function remove(page) {
    const ok = await confirm({
      title: `Delete "${page.title}"?`,
      message: `The page at /${page.slug} will be removed from the website straight away. This cannot be undone.`,
      confirmLabel: 'Delete page',
    });
    if (!ok) return;
    try {
      await api(`/api/admin/pages/${page._id}`, { method: 'DELETE' });
      toast('Page deleted');
      reload();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  return (
    <>
      <PageTitle title="Pages" text="Every page on the website. Open one to edit its sections, or create a new page.">
        <Link href="/admin/pages/new" className="adm-btn adm-btn-primary"><FilePlus2 className="size-4" /> New page</Link>
      </PageTitle>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input className="adm-input pl-9" placeholder="Search by title or URL" aria-label="Search pages" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="inline-flex rounded-lg border border-[#cfd4e4] bg-white p-0.5" role="group" aria-label="Filter by status">
          {['all', 'published', 'draft'].map((f) => (
            <button key={f} type="button" onClick={() => setFilter(f)} aria-pressed={filter === f} className={`rounded-md px-3 py-1.5 text-sm font-semibold capitalize ${filter === f ? 'bg-ink text-white' : 'text-body hover:text-ink'}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorNote message={error} onRetry={reload} />
      ) : items.length === 0 ? (
        <EmptyState icon={FileStack} title={q || filter !== 'all' ? 'No pages match' : 'No pages yet'} text={q || filter !== 'all' ? 'Try a different search or filter.' : 'Create your first page to get started.'}>
          <Link href="/admin/pages/new" className="adm-btn adm-btn-primary"><FilePlus2 className="size-4" /> New page</Link>
        </EmptyState>
      ) : (
        <div className="adm-card overflow-hidden">
          <ul className="divide-y divide-line">
            {items.map((page) => {
              const url = page.slug === 'home' ? '/' : `/${page.slug}`;
              return (
                <li key={page._id} className="flex flex-col gap-2 px-4 py-3 transition-colors hover:bg-[#f8f9fd] sm:flex-row sm:items-center sm:gap-4 sm:px-5">
                  <Link href={`/admin/pages/${page._id}`} className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate font-semibold text-ink">{page.title}</span>
                      {page.slug === 'home' && <span className="rounded bg-mist px-1.5 py-0.5 text-[0.68rem] font-semibold text-royal">Front page</span>}
                    </span>
                    <span className="block truncate text-sm text-muted">{url}</span>
                  </Link>
                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <span className="flex items-center gap-3 text-xs text-muted">
                      <Badge tone={page.status} />
                      <span className="hidden md:inline">Updated {formatDate(page.updatedAt, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    </span>
                    <span className="flex items-center">
                      <Link href={`/admin/pages/${page._id}`} className="adm-btn adm-btn-quiet adm-btn-icon" aria-label={`Edit ${page.title}`} title="Edit"><Pencil className="size-4" /></Link>
                      <a href={url} target="_blank" rel="noopener noreferrer" className="adm-btn adm-btn-quiet adm-btn-icon" aria-label={`View ${page.title}`} title="View on the website"><ExternalLink className="size-4" /></a>
                      <button type="button" onClick={() => duplicate(page)} className="adm-btn adm-btn-quiet adm-btn-icon" aria-label={`Duplicate ${page.title}`} title="Duplicate"><Copy className="size-4" /></button>
                      {page.slug !== 'home' && (
                        <button type="button" onClick={() => remove(page)} className="adm-btn adm-btn-quiet adm-btn-icon hover:!bg-rose-50 hover:!text-rose-700" aria-label={`Delete ${page.title}`} title="Delete"><Trash2 className="size-4" /></button>
                      )}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {!loading && !error && <p className="mt-3 text-xs text-muted">{items.length} page{items.length === 1 ? '' : 's'}</p>}
    </>
  );
}
