import Page from '@/models/Page';
import Post from '@/models/Post';
import { getSettings } from '@/lib/content';
import { absoluteUrl } from '@/lib/utils';

export const dynamic = 'force-dynamic';

// sitemap.xml: every published page and post that search engines may index.
export default async function sitemap() {
  const settings = await getSettings(); // also connects to the database
  if (settings.seo.noindexSite) return [];

  const filter = { status: 'published', 'seo.noindex': { $ne: true } };
  const [pages, posts] = await Promise.all([
    Page.find(filter).select('slug updatedAt seo.canonical').lean(),
    Post.find(filter).select('slug updatedAt seo.canonical').lean(),
  ]);

  // A page whose canonical points somewhere else is a duplicate, so it stays out of the sitemap.
  const own = (doc, path) => !doc.seo?.canonical || absoluteUrl(doc.seo.canonical) === absoluteUrl(path);
  const entry = (doc, path, priority, changeFrequency = 'monthly') => ({ url: absoluteUrl(path), lastModified: doc.updatedAt, changeFrequency, priority });

  return [
    ...pages
      .map((p) => [p, p.slug === 'home' ? '/' : `/${p.slug}`])
      .filter(([p, path]) => own(p, path))
      .map(([p, path]) => (path === '/' ? entry(p, path, 1, 'weekly') : entry(p, path, 0.7))),
    ...posts.filter((p) => own(p, `/${p.slug}`)).map((p) => entry(p, `/${p.slug}`, 0.6)),
  ];
}