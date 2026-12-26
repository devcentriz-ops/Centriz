'use client';

import { use, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ExternalLink, LoaderCircle, Save } from 'lucide-react';
import { api, ErrorNote, Field, Loading, useToast, useUnsavedWarning } from '@/components/admin/ui';
import { RichTextEditor } from '@/components/admin/RichTextEditor';
import { ImageField } from '@/components/admin/MediaPicker';
import { SeoFields } from '@/components/admin/SeoFields';
import { slugify, stripHtml, truncate } from '@/lib/utils';

const EMPTY = {
  title: '', slug: '', excerpt: '', cover: '', content: '', author: '', category: '', status: 'draft', publishedAt: null,
  seo: { title: '', description: '', image: '', noindex: false },
};
const FIELDS = ['title', 'slug', 'excerpt', 'cover', 'content', 'author', 'category', 'status', 'publishedAt', 'seo'];
const snapshot = (p) => JSON.stringify(FIELDS.map((k) => p[k]));

// <input type="datetime-local"> works in the browser's local time
const toLocalInput = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

export default function PostEditor({ params }) {
  const { id } = use(params);
  const isNew = id === 'new';
  const router = useRouter();
  const toast = useToast();

  const [post, setPost] = useState(isNew ? EMPTY : null);
  const [saved, setSaved] = useState(isNew ? snapshot(EMPTY) : '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [slugTouched, setSlugTouched] = useState(!isNew);

  useEffect(() => {
    if (isNew) return;
    api(`/api/admin/posts/${id}`)
      .then(({ item }) => {
        const loaded = { ...EMPTY, ...item, seo: { ...EMPTY.seo, ...(item.seo || {}) } };
        setPost(loaded);
        setSaved(snapshot(loaded));
      })
      .catch((err) => setError(err.message));
  }, [id, isNew]);

  const dirty = useMemo(() => Boolean(post) && snapshot(post) !== saved, [post, saved]);
  useUnsavedWarning(dirty);

  if (error) return <ErrorNote message={error} />;
  if (!post) return <Loading />;

  const set = (patch) => setPost((p) => ({ ...p, ...patch }));
  const publicUrl = `/${post.slug || slugify(post.title)}`;

  async function save(statusOverride) {
    if (!post.title.trim()) return toast('Give the post a title before saving.', 'error');
    setBusy(true);
    const body = Object.fromEntries(FIELDS.map((k) => [k, post[k]]));
    if (statusOverride) body.status = statusOverride;
    try {
      const { item } = isNew
        ? await api('/api/admin/posts', { method: 'POST', body })
        : await api(`/api/admin/posts/${id}`, { method: 'PUT', body });
      const next = { ...EMPTY, ...item, seo: { ...EMPTY.seo, ...(item.seo || {}) } };
      setPost(next);
      setSaved(snapshot(next));
      toast(next.status === 'published' ? 'Post saved and live on the website' : 'Draft saved');
      if (isNew) router.replace(`/admin/posts/${item._id}`);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="sticky top-16 z-20 -mx-4 mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-[#f4f5fa]/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/admin/posts" className="adm-btn adm-btn-quiet adm-btn-icon" aria-label="Back to posts"><ArrowLeft className="size-4" /></Link>
          <div className="min-w-0">
            <p className="truncate font-display text-lg font-bold leading-tight text-ink">{isNew ? 'New post' : post.title || 'Untitled post'}</p>
            <p className="text-xs text-muted">{dirty ? 'Unsaved changes' : isNew ? 'Not saved yet' : 'All changes saved'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!isNew && (
            <a href={publicUrl} target="_blank" rel="noopener noreferrer" className="adm-btn adm-btn-plain">
              <ExternalLink className="size-4" /> <span className="max-sm:sr-only">{post.status === 'published' ? 'View' : 'Preview'}</span>
            </a>
          )}
          {post.status === 'draft' && (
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
          <section className="adm-card grid gap-4 p-5 sm:p-6">
            <Field label="Title" htmlFor="post-title">
              <input
                id="post-title"
                className="adm-input !min-h-12 !text-lg font-semibold"
                value={post.title}
                placeholder="Article headline"
                onChange={(e) => {
                  const title = e.target.value;
                  set(slugTouched ? { title } : { title, slug: slugify(title) });
                }}
              />
            </Field>
            <Field label="Summary" htmlFor="post-excerpt" hint={`${post.excerpt.length}/400. Shown on the blog page and under the headline.`}>
              <textarea id="post-excerpt" rows={2} maxLength={400} className="adm-input" value={post.excerpt} onChange={(e) => set({ excerpt: e.target.value })} />
            </Field>
            <Field label="Article">
              <RichTextEditor value={post.content} onChange={(content) => set({ content })} minHeight="26rem" placeholder="Write the article…" />
            </Field>
          </section>
        </div>

        <aside className="space-y-6 xl:sticky xl:top-36 xl:self-start">
          <section className="adm-card grid gap-4 p-5">
            <h2 className="font-sans text-base font-semibold tracking-normal" style={{ fontStretch: '100%' }}>Publishing</h2>
            <Field label="Status" htmlFor="post-status">
              <select id="post-status" className="adm-input" value={post.status} onChange={(e) => set({ status: e.target.value })}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </Field>
            <Field label="Publish date" htmlFor="post-date" hint="Leave empty to use the moment you publish.">
              <input id="post-date" type="datetime-local" className="adm-input" value={toLocalInput(post.publishedAt)} onChange={(e) => set({ publishedAt: e.target.value ? new Date(e.target.value).toISOString() : null })} />
            </Field>
            <Field label="Web address" htmlFor="post-slug">
              <div className="flex">
                <span className="inline-flex items-center rounded-l-lg border border-r-0 border-[#cfd4e4] bg-[#f4f5fa] px-3 text-sm text-muted">/</span>
                <input
                  id="post-slug"
                  className="adm-input !rounded-l-none"
                  value={post.slug}
                  placeholder="article-address"
                  onChange={(e) => {
                    setSlugTouched(true);
                    set({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-') });
                  }}
                />
              </div>
            </Field>
            <Field label="Category" htmlFor="post-category">
              <input id="post-category" className="adm-input" value={post.category} placeholder="e.g. Licensing" onChange={(e) => set({ category: e.target.value })} />
            </Field>
            <Field label="Author" htmlFor="post-author" hint="Leave empty to use your name.">
              <input id="post-author" className="adm-input" value={post.author} onChange={(e) => set({ author: e.target.value })} />
            </Field>
            <Field label="Cover image">
              <ImageField value={post.cover} onChange={(cover) => set({ cover })} />
            </Field>
          </section>

          <section className="adm-card p-5">
            <h2 className="mb-4 font-sans text-base font-semibold tracking-normal" style={{ fontStretch: '100%' }}>Search and sharing</h2>
            <SeoFields
              value={post.seo}
              onChange={(seo) => set({ seo })}
              fallbackTitle={post.title}
              fallbackDescription={post.excerpt || truncate(stripHtml(post.content), 160)}
              url={publicUrl}
            />
          </section>
        </aside>
      </div>
    </>
  );
}
