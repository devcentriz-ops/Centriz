'use client';

import Link from 'next/link';
import { ExternalLink, Newspaper, Pencil, PenLine, Trash2 } from 'lucide-react';
import { api, Badge, EmptyState, ErrorNote, Loading, PageTitle, useConfirm, useLoad, useToast } from '@/components/admin/ui';
import { formatDate } from '@/lib/utils';

export default function PostsListPage() {
  const toast = useToast();
  const confirm = useConfirm();
  const { data, loading, error, reload } = useLoad('/api/admin/posts');
  const items = data?.items || [];

  async function remove(post) {
    const ok = await confirm({
      title: `Delete "${post.title}"?`,
      message: 'The article will be removed from the website straight away. This cannot be undone.',
      confirmLabel: 'Delete post',
    });
    if (!ok) return;
    try {
      await api(`/api/admin/posts/${post._id}`, { method: 'DELETE' });
      toast('Post deleted');
      reload();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  return (
    <>
      <PageTitle title="Blog posts" text="Articles shown on the blog page and in the “Latest articles” section.">
        <Link href="/admin/posts/new" className="adm-btn adm-btn-primary"><PenLine className="size-4" /> Write a post</Link>
      </PageTitle>

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorNote message={error} onRetry={reload} />
      ) : items.length === 0 ? (
        <EmptyState icon={Newspaper} title="No posts yet" text="Publish guides and updates to bring visitors from search.">
          <Link href="/admin/posts/new" className="adm-btn adm-btn-primary"><PenLine className="size-4" /> Write a post</Link>
        </EmptyState>
      ) : (
        <div className="adm-card overflow-hidden">
          <ul className="divide-y divide-line">
            {items.map((post) => (
              <li key={post._id} className="flex flex-col gap-2 px-4 py-3 transition-colors hover:bg-[#f8f9fd] sm:flex-row sm:items-center sm:gap-4 sm:px-5">
                <Link href={`/admin/posts/${post._id}`} className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-ink">{post.title}</span>
                  <span className="flex items-center gap-2 text-sm text-muted">
                    <span className="truncate">/{post.slug}</span>
                    {post.category && <span className="shrink-0 rounded bg-mist px-1.5 py-0.5 text-[0.68rem] font-semibold text-royal">{post.category}</span>}
                  </span>
                </Link>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span className="flex items-center gap-3 text-xs text-muted">
                    <Badge tone={post.status} />
                    <span className="hidden md:inline">{post.publishedAt ? formatDate(post.publishedAt, { day: 'numeric', month: 'short', year: 'numeric' }) : 'Not published'}</span>
                  </span>
                  <span className="flex items-center">
                    <Link href={`/admin/posts/${post._id}`} className="adm-btn adm-btn-quiet adm-btn-icon" aria-label={`Edit ${post.title}`} title="Edit"><Pencil className="size-4" /></Link>
                    <a href={`/${post.slug}`} target="_blank" rel="noopener noreferrer" className="adm-btn adm-btn-quiet adm-btn-icon" aria-label={`View ${post.title}`} title="View on the website"><ExternalLink className="size-4" /></a>
                    <button type="button" onClick={() => remove(post)} className="adm-btn adm-btn-quiet adm-btn-icon hover:!bg-rose-50 hover:!text-rose-700" aria-label={`Delete ${post.title}`} title="Delete"><Trash2 className="size-4" /></button>
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
