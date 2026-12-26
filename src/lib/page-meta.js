import { absoluteUrl, stripHtml, truncate } from '@/lib/utils';
import { docTitle } from '@/lib/seo-shared';

/**
 * Next.js metadata (title, description, canonical, robots, Open Graph, Twitter)
 * for a page or blog post, from its SEO fields with site-wide fallbacks.
 * pageNumber > 1 is used for paginated lists such as /blogs?page=2.
 */
export function buildMetadata({ doc, settings, path, type = 'website', pageNumber = 1 }) {
  const { seo: site, general } = settings;
  const seo = doc.seo || {};
  const paged = pageNumber > 1;

  const baseTitle = docTitle(doc, settings, type === 'article' ? 'post' : 'page');
  const title = paged ? `${baseTitle} - Page ${pageNumber}` : baseTitle;
  const description = seo.description || doc.excerpt || truncate(stripHtml(doc.content || ''), 160) || site.description;
  const image = seo.image || doc.cover || site.ogImage;
  const images = image ? [absoluteUrl(image)] : undefined;

  // Each paginated page is its own canonical; otherwise a custom canonical wins over the page's own address.
  const selfUrl = absoluteUrl(paged ? `${path}?page=${pageNumber}` : path);
  const canonical = seo.canonical && !paged ? absoluteUrl(seo.canonical) : selfUrl;

  const hidden = site.noindexSite || seo.noindex || doc.status !== 'published';
  const keywords = [seo.focusKeyword, ...String(seo.keywords || '').split(',')].map((k) => String(k || '').trim()).filter(Boolean);
  const socialTitle = seo.ogTitle || title;
  const socialDescription = seo.ogDescription || description;

  return {
    title,
    description,
    keywords: keywords.length ? keywords : undefined,
    alternates: { canonical },
    robots: hidden || seo.nofollow ? { index: !hidden, follow: !seo.nofollow } : undefined,
    openGraph: {
      title: socialTitle,
      description: socialDescription,
      url: selfUrl,
      type,
      siteName: general.legalName || general.siteName,
      locale: 'en_AE',
      images,
      ...(type === 'article' && doc.publishedAt ? { publishedTime: doc.publishedAt, modifiedTime: doc.updatedAt } : {}),
    },
    twitter: {
      card: seo.twitterCard === 'summary' ? 'summary' : 'summary_large_image',
      title: socialTitle,
      description: socialDescription,
      images,
      site: site.twitterHandle ? `@${site.twitterHandle}` : undefined,
    },
  };
}