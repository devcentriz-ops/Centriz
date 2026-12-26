import { notFound } from 'next/navigation';
import { Section, SectionHeading, SmartLink, ButtonLink } from '@/components/site/primitives';
import { Rosette } from '@/components/site/Decor';
import { CmsImage } from '@/components/site/CmsImage';
import Post from '@/models/Post';
import { getPosts } from '@/lib/content';
import { cn, formatDate, resolveHref } from '@/lib/utils';

export function PostCard({ post, dark = false }) {
  return (
    <article className="group/post relative flex h-full flex-col">
      <div className={cn('relative aspect-[16/10] overflow-hidden rounded-card', dark ? 'bg-white/10' : 'bg-ink')}>
        {post.cover ? (
          <CmsImage src={post.cover} alt={post.title} loading="lazy" className="size-full object-cover transition-transform duration-700 ease-out group-hover/post:scale-[1.04]" />
        ) : (
          <>
            <Rosette className="absolute -right-24 -top-24 size-80 text-white/15 transition-transform duration-700 ease-out group-hover/post:rotate-12" lines={24} />
            {post.category && (
              <span className="absolute bottom-4 left-5 font-display text-2xl font-semibold text-white" style={{ fontStretch: 'var(--cz-display-stretch)' }}>
                {post.category}
              </span>
            )}
          </>
        )}
      </div>
      <p className={cn('mt-5 text-sm', dark ? 'text-white/60' : 'text-muted')}>
        <time dateTime={post.publishedAt || post.createdAt}>{formatDate(post.publishedAt || post.createdAt)}</time>
      </p>
      <h3 className="display-3 mt-2 !text-[1.3rem]">
        <SmartLink href={`/${post.slug}`} className="after:absolute after:inset-0 group-hover/post:underline group-hover/post:decoration-accent group-hover/post:decoration-2 group-hover/post:underline-offset-4">
          {post.title}
        </SmartLink>
      </h3>
      {post.excerpt && <p className="mt-2.5 line-clamp-3 text-[0.975rem] leading-relaxed">{post.excerpt}</p>}
    </article>
  );
}

// Crawlable page links: page 1 is the plain address, later pages add ?page=N.
function Pagination({ base, current, pages, dark }) {
  const href = (n) => (n === 1 ? base : `${base}?page=${n}`);
  const item = 'inline-flex h-11 min-w-11 items-center justify-center rounded-ctl border px-3.5 text-[0.95rem] font-semibold transition-colors';
  const idle = dark ? 'border-white/20 text-white hover:bg-white/10' : 'border-line bg-white text-ink hover:border-ink';
  return (
    <nav aria-label="Article pages" className="mt-14 flex flex-wrap items-center justify-center gap-2">
      {current > 1 && <SmartLink href={href(current - 1)} rel="prev" className={cn(item, idle)}>Previous</SmartLink>}
      {Array.from({ length: pages }, (_, i) => i + 1).map((n) =>
        n === current ? (
          <span key={n} aria-current="page" className={cn(item, 'border-ink bg-ink text-white')}>{n}</span>
        ) : (
          <SmartLink key={n} href={href(n)} aria-label={`Page ${n}`} className={cn(item, idle)}>{n}</SmartLink>
        )
      )}
      {current < pages && <SmartLink href={href(current + 1)} rel="next" className={cn(item, idle)}>Next</SmartLink>}
    </nav>
  );
}

export async function BlogList({ data, settings, page, pageNumber = 1 }) {
  const perPage = Math.min(Math.max(Number(data.count) || 3, 1), 24);
  const dark = data.tone === 'dark';

  // With "Split into pages" on, the list is paginated and each page is a real, indexable address.
  let pages = 1;
  let current = 1;
  let posts = await getPosts(perPage); // also connects to the database
  if (data.paginate) {
    pages = Math.max(1, Math.ceil((await Post.countDocuments({ status: 'published' })) / perPage));
    current = pageNumber;
    if (current > pages) notFound();
    if (current > 1) posts = await getPosts(perPage, (current - 1) * perPage);
  }
  const base = page?.slug && page.slug !== 'home' ? `/${page.slug}` : '/';

  return (
    <Section tone={data.tone}>
      {(data.heading || data.text) && (
        <div className="mb-10 flex flex-col gap-6 lg:mb-14 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading heading={data.heading} text={data.text} stacked className="!mb-0" />
          {data.showAll && posts.length > 0 && (
            <ButtonLink href={resolveHref(data.allHref || '/blogs', settings)} variant={dark ? 'ghost-light' : 'outline'} className="self-start lg:self-auto">
              All articles
            </ButtonLink>
          )}
        </div>
      )}
      {posts.length === 0 ? (
        <p className={cn('rounded-card border border-dashed p-8 text-center', dark ? 'border-white/20' : 'border-line')}>
          Articles will appear here once they are published.
        </p>
      ) : (
        <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post._id} post={post} dark={dark} />
          ))}
        </div>
      )}
      {pages > 1 && <Pagination base={base} current={current} pages={pages} dark={dark} />}
    </Section>
  );
}
