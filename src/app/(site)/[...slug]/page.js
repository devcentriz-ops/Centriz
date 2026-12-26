import { headers } from 'next/headers';
import { notFound, permanentRedirect } from 'next/navigation';
import { BlockRenderer } from '@/components/blocks';
import { PostView } from '@/components/site/PostView';
import { getPage, getPost, getPosts, getSettings } from '@/lib/content';
import { getSession } from '@/lib/auth';
import { buildMetadata } from '@/lib/page-meta';
import { logNotFound } from '@/lib/redirects';
import { breadcrumbSchema, docSchema, docTitle } from '@/lib/seo-shared';
import { absoluteUrl, siteUrl } from '@/lib/utils';

export const dynamic = 'force-dynamic';

// One route serves both CMS pages and blog posts, so every URL sits directly
// under the domain exactly as it did on the previous website.
async function load(params, searchParams) {
  const { slug: parts } = await params;
  const query = (await searchParams) || {};
  const slug = parts.map((p) => decodeURIComponent(p).toLowerCase()).join('/');
  const [settings, session] = await Promise.all([getSettings(), getSession()]);
  const preview = Boolean(session);

  const page = slug === 'home' ? null : await getPage(slug, preview);
  const post = page ? null : await getPost(slug, preview);

  // ?page=2 only counts on pages that contain a paginated article list.
  const paginated = page?.blocks?.some((b) => b?.type === 'blogList' && !b.hidden && b.data?.paginate);
  const pageNumber = paginated ? Math.max(1, Number.parseInt(query.page, 10) || 1) : 1;

  return { slug, settings, page, post, pageNumber };
}

export async function generateMetadata({ params, searchParams }) {
  const { slug, settings, page, post, pageNumber } = await load(params, searchParams);
  if (page) return buildMetadata({ doc: page, settings, path: `/${slug}`, pageNumber });
  if (post) return buildMetadata({ doc: post, settings, path: `/${slug}`, type: 'article' });
  return { title: 'Page not found', robots: { index: false } };
}

function JsonLd({ data }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

export default async function CatchAllPage({ params, searchParams }) {
  const { slug, settings, page, post, pageNumber } = await load(params, searchParams);
  if (slug === 'home') permanentRedirect('/');

  const doc = page || post;
  if (!doc) {
    // Remember the miss so it shows up under Admin → SEO → Technical SEO → 404 errors.
    await logNotFound(`/${slug}`, (await headers()).get('referer') || '');
    notFound();
  }

  const kind = page ? 'page' : 'post';
  const url = absoluteUrl(`/${slug}`);
  const meta = buildMetadata({ doc, settings, path: `/${slug}`, type: post ? 'article' : 'website' });
  const crumbs = [{ name: 'Home', url: absoluteUrl('/') }, ...(post ? [{ name: 'Blog', url: absoluteUrl('/blogs') }] : []), { name: doc.title, url }];

  return (
    <>
      <JsonLd data={docSchema({ doc, kind, settings, url, siteUrl: siteUrl(), title: docTitle(doc, settings, kind), description: meta.description })} />
      {settings.seo.schemaBreadcrumbs && <JsonLd data={breadcrumbSchema(crumbs)} />}

      {page ? (
        <BlockRenderer blocks={page.blocks} settings={settings} page={page} pageNumber={pageNumber} />
      ) : (
        <PostView post={post} more={(await getPosts(4)).filter((p) => p.slug !== post.slug).slice(0, 3)} settings={settings} />
      )}
    </>
  );
}
