'use client';

import { use, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ExternalLink, LoaderCircle, Save } from 'lucide-react';
import { api, ErrorNote, Field, Loading, useToast, useUnsavedWarning } from '@/components/admin/ui';
import { BlockBuilder } from '@/components/admin/BlockBuilder';
import { SeoFields } from '@/components/admin/SeoFields';
import { createBlock } from '@/blocks/registry';
import { slugify } from '@/lib/utils';

const EMPTY = { title: '', slug: '', status: 'draft', blocks: [], seo: { title: '', description: '', image: '', noindex: false } };
const snapshot = (p) => JSON.stringify({ title: p.title, slug: p.slug, status: p.status, blocks: p.blocks, seo: p.seo });

export default function PageEditor({ params }) {
  const { id } = use(params);
  const isNew = id === 'new';
  const router = useRouter();
  const toast = useToast();

  const [page, setPage] = useState(isNew ? { ...EMPTY, blocks: [createBlock('pageHeader', { heading: '' })] } : null);
  const [saved, setSaved] = useState(isNew ? snapshot(EMPTY) : '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [slugTouched, setSlugTouched] = useState(!isNew);

  useEffect(() => {
    if (isNew) return;
    api(`/api/admin/pages/${id}`)
      .then(({ item }) => {
        const loaded = { ...EMPTY, ...item, seo: { ...EMPTY.seo, ...(item.seo || {}) } };
        setPage(loaded);
        setSaved(snapshot(loaded));
      })
      .catch((err) => setError(err.message));
  }, [id, isNew]);

  const dirty = useMemo(() => Boolean(page) && snapshot(page) !== saved, [page, saved]);
  useUnsavedWarning(dirty);

  if (error) return <ErrorNote message={error} />;
  if (!page) return <Loading />;

  const isHome = page.slug === 'home' && !isNew;
  const publicUrl = isHome ? '/' : `/${page.slug || slugify(page.title, { allowNested: true })}`;
  const set = (patch) => setPage((p) => ({ ...p, ...patch }));

  async function save(statusOverride) {
    if (!page.title.trim()) return toast('Give the page a title before saving.', 'error');
    setBusy(true);
    const body = { title: page.title, slug: page.slug, status: statusOverride || page.status, blocks: page.blocks, seo: page.seo };
    try {
      const { item } = isNew
        ? await api('/api/admin/pages', { method: 'POST', body })
        : await api(`/api/admin/pages/${id}`, { method: 'PUT', body });
      const next = { ...EMPTY, ...item, seo: { ...EMPTY.seo, ...(item.seo || {}) } };
      setPage(next);
      setSaved(snapshot(next));
      toast(next.status === 'published' ? 'Page saved and live on the website' : 'Draft saved');
      if (isNew) router.replace(`/admin/pages/${item._id}`);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {/* Sticky action bar */}
      <div className="sticky top-16 z-20 -mx-4 mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-[#f4f5fa]/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/admin/pages" className="adm-btn adm-btn-quiet adm-btn-icon" aria-label="Back to pages"><ArrowLeft className="size-4" /></Link>
          <div className="min-w-0">
            <p className="truncate font-display text-lg font-bold leading-tight text-ink">{isNew ? 'New page' : page.title || 'Untitled page'}</p>
            <p className="text-xs text-muted">{dirty ? 'Unsaved changes' : isNew ? 'Not saved yet' : 'All changes saved'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!isNew && (
            <a href={publicUrl} target="_blank" rel="noopener noreferrer" className="adm-btn adm-btn-plain">
              <ExternalLink className="size-4" /> <span className="max-sm:sr-only">{page.status === 'published' ? 'View' : 'Preview'}</span>
            </a>
          )}
          {page.status === 'draft' && (
            <button type="button" className="adm-btn adm-btn-plain" onClick={() => save('published')} disabled={busy}>Publish</button>
          )}
          <button type="button" className="adm-btn adm-btn-accent" onClick={() => save()} disabled={busy || (!dirty && !isNew)}>
            {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />}
            Save
          </button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6">
          <section className="adm-card grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
            <Field label="Page title" htmlFor="page-title" hint="Used in the browser tab, breadcrumbs and the admin list.">
              <input
                id="page-title"
                className="adm-input"
                value={page.title}
                onChange={(e) => {
                  const title = e.target.value;
                  set(slugTouched ? { title } : { title, slug: slugify(title) });
                }}
                placeholder="e.g. Golden visa services"
              />
            </Field>
            <Field label="Web address" htmlFor="page-slug" hint={isHome ? 'This is the front page of the website.' : 'Lowercase letters, numbers and dashes. Changing it breaks existing links to this page.'}>
              <div className="flex">
                <span className="inline-flex items-center rounded-l-lg border border-r-0 border-[#cfd4e4] bg-[#f4f5fa] px-3 text-sm text-muted">/</span>
                <input
                  id="page-slug"
                  className="adm-input !rounded-l-none"
                  value={isHome ? '' : page.slug}
                  disabled={isHome}
                  placeholder={isHome ? '(front page)' : 'page-address'}
                  onChange={(e) => {
                    setSlugTouched(true);
                    set({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9/-]+/g, '-') });
                  }}
                />
              </div>
            </Field>
          </section>

          <section>
            <div className="mb-3 flex items-end justify-between gap-3">
              <div>
                <h2 className="font-sans text-base font-semibold tracking-normal" style={{ fontStretch: '100%' }}>Page sections</h2>
                <p className="text-sm text-muted">Sections appear on the page in this order. Open one to edit it.</p>
              </div>
              <span className="text-xs text-muted">{page.blocks.length} section{page.blocks.length === 1 ? '' : 's'}</span>
            </div>
            <BlockBuilder blocks={page.blocks} onChange={(blocks) => set({ blocks })} />
          </section>
        </div>

        <aside className="space-y-6 xl:sticky xl:top-36 xl:self-start">
          <section className="adm-card p-5">
            <h2 className="mb-4 font-sans text-base font-semibold tracking-normal" style={{ fontStretch: '100%' }}>Visibility</h2>
            <Field label="Status" htmlFor="page-status" hint={page.status === 'published' ? 'Visible to everyone.' : 'Only signed-in admins can see a draft.'}>
              <select id="page-status" className="adm-input" value={page.status} onChange={(e) => set({ status: e.target.value })}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </Field>
          </section>

          <section className="adm-card p-5">
            <h2 className="mb-4 font-sans text-base font-semibold tracking-normal" style={{ fontStretch: '100%' }}>Search and sharing</h2>
            <SeoFields value={page.seo} onChange={(seo) => set({ seo })} fallbackTitle={page.title} url={publicUrl} />
          </section>
        </aside>
      </div>
    </>
  );
}
