import { ChevronRight } from 'lucide-react';
import { DarkBackdrop } from '@/components/site/Decor';
import { ButtonLink, SmartLink } from '@/components/site/primitives';
import { CmsImage } from '@/components/site/CmsImage';
import { PostCard } from '@/components/blocks/BlogList';
import { applyImageMeta } from '@/lib/media-meta';
import { formatDate, resolveHref } from '@/lib/utils';

/** A single blog article. Its structured data is added by app/(site)/[...slug]/page.js */
export async function PostView({ post, more = [], settings }) {
  const { header } = settings;
  // Images inside the article get their ALT text and title from the media library.
  const content = await applyImageMeta(post.content);

  return (
    <article>
      <header className="on-dark relative isolate overflow-hidden bg-ink">
        <DarkBackdrop compact />
        <div className="wrap py-12 sm:py-16 lg:py-20">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-white/60">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li><SmartLink href="/" className="hover:text-white">Home</SmartLink></li>
              <li aria-hidden="true"><ChevronRight className="size-3.5" /></li>
              <li><SmartLink href="/blogs" className="hover:text-white">Blog</SmartLink></li>
            </ol>
          </nav>
          <h1 className="display-2 max-w-4xl !text-[clamp(1.9rem,2.6vw+1.1rem,3.2rem)]">{post.title}</h1>
          <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-1 text-[0.95rem] text-white/70">
            <time dateTime={post.publishedAt || post.createdAt}>{formatDate(post.publishedAt || post.createdAt)}</time>
            {post.category && <span className="rounded-full border border-white/20 px-3 py-0.5 text-sm text-white/85">{post.category}</span>}
            {post.author && <span>By {post.author}</span>}
          </p>
        </div>
      </header>

      <div className="bg-white py-12 sm:py-16 lg:py-20">
        <div className="wrap">
          <div className="mx-auto max-w-3xl">
            <CmsImage src={post.cover} alt={post.title} className="mb-10 aspect-[16/9] w-full rounded-panel object-cover" />
            {post.excerpt && <p className="lede mb-8 border-l-[3px] border-accent pl-5 font-medium text-ink">{post.excerpt}</p>}
            <div className="prose-cz" dangerouslySetInnerHTML={{ __html: content }} />

            <aside className="mt-14 rounded-panel bg-mist p-7 sm:p-9">
              <h2 className="display-3">Need help with this?</h2>
              <p className="mt-2 max-w-xl">Speak to an advisor about how it applies to your business. The first consultation is free.</p>
              <ButtonLink href={resolveHref(header.ctaHref || '/contact', settings)} variant="ink" className="mt-6">
                {header.ctaLabel || 'Contact us'}
              </ButtonLink>
            </aside>
          </div>
        </div>
      </div>

      {more.length > 0 && (
        <section className="bg-mist py-16 sm:py-20">
          <div className="wrap">
            <h2 className="display-2 mb-10">More articles</h2>
            <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {more.map((p) => (
                <PostCard key={p._id} post={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}