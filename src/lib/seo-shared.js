// SEO helpers that are safe in both server and browser code (no database access here).
import { absoluteUrl } from './utils.js';

export const SEO_DEFAULT = {
  title: '', description: '', image: '', noindex: false, nofollow: false, focusKeyword: '', keywords: '',
  canonical: '', ogTitle: '', ogDescription: '', twitterCard: 'summary_large_image', schemaType: '',
};

// Recommended lengths, in characters
export const TITLE_MIN = 30;
export const TITLE_MAX = 60;
export const DESC_MIN = 70;
export const DESC_MAX = 160;

export const PAGE_SCHEMA_TYPES = ['WebPage', 'AboutPage', 'ContactPage', 'CollectionPage', 'Service'];
export const POST_SCHEMA_TYPES = ['BlogPosting', 'Article', 'NewsArticle'];
export const ORG_SCHEMA_TYPES = ['ProfessionalService', 'Organization', 'LocalBusiness', 'AccountingService', 'LegalService'];

/** Fill a title template such as "%title% | %site%". */
export function applyTemplate(template, { title, site }) {
  const pattern = template && template.includes('%title%') ? template : '%title% | %site%';
  return pattern
    .replace(/%title%/g, () => title)
    .replace(/%site%/g, () => site || '')
    .replace(/\s*[|\-–]\s*$/, '')
    .trim();
}

/** The title search engines see for a page or post. */
export function docTitle(doc, settings, kind = 'page') {
  const { seo, general } = settings;
  if (doc.seo?.title) return doc.seo.title;
  if (kind === 'page' && doc.slug === 'home') return seo.defaultTitle || general.legalName;
  return applyTemplate(kind === 'post' ? seo.postTitleTemplate : seo.pageTitleTemplate, {
    title: doc.title,
    site: seo.titleSuffix || general.legalName || general.siteName,
  });
}

/** robots.txt rules used when no custom rules are saved. */
export function defaultRobotsTxt() {
  return ['User-agent: *', 'Allow: /', 'Disallow: /admin', 'Disallow: /api/admin', 'Disallow: /api/auth'].join('\n');
}

const clean = (obj) => Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined && v !== '' && !(Array.isArray(v) && !v.length)));

/** Organisation structured data, built from Settings. */
export function organisationSchema(settings, siteUrl) {
  const { general, contact, social, seo } = settings;
  return clean({
    '@context': 'https://schema.org',
    '@type': ORG_SCHEMA_TYPES.includes(seo.schemaOrgType) ? seo.schemaOrgType : 'ProfessionalService',
    '@id': `${siteUrl}/#organization`,
    name: general.legalName || general.siteName,
    url: siteUrl,
    logo: general.logo ? absoluteUrl(general.logo) : undefined,
    image: seo.ogImage ? absoluteUrl(seo.ogImage) : undefined,
    description: seo.description,
    email: contact.email,
    telephone: contact.phone,
    address: contact.address ? { '@type': 'PostalAddress', streetAddress: contact.address, addressLocality: 'Dubai', addressCountry: 'AE' } : undefined,
    openingHours: seo.schemaOpeningHours,
    sameAs: Object.values(social || {}).filter(Boolean),
  });
}

export function websiteSchema(settings, siteUrl) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    name: settings.general.legalName || settings.general.siteName,
    url: siteUrl,
    publisher: { '@id': `${siteUrl}/#organization` },
  };
}

/** items: [{ name, url }] from the home page down to the current page. */
export function breadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: item.url })),
  };
}

/** Structured data for one page or blog post. */
export function docSchema({ doc, kind, settings, url, siteUrl, title, description }) {
  const { general, seo } = settings;
  const org = { '@type': 'Organization', '@id': `${siteUrl}/#organization`, name: general.legalName || general.siteName, url: siteUrl };

  if (kind === 'post') {
    const fallback = POST_SCHEMA_TYPES.includes(seo.defaultPostSchema) ? seo.defaultPostSchema : 'BlogPosting';
    const image = doc.seo?.image || doc.cover || seo.ogImage;
    return clean({
      '@context': 'https://schema.org',
      '@type': POST_SCHEMA_TYPES.includes(doc.seo?.schemaType) ? doc.seo.schemaType : fallback,
      headline: doc.title,
      description,
      datePublished: doc.publishedAt || doc.createdAt,
      dateModified: doc.updatedAt,
      image: image ? absoluteUrl(image) : undefined,
      keywords: [doc.seo?.focusKeyword, doc.seo?.keywords].filter(Boolean).join(', '),
      articleSection: doc.category,
      author: { '@type': 'Organization', name: doc.author || org.name },
      publisher: org,
      mainEntityOfPage: url,
    });
  }

  const type = PAGE_SCHEMA_TYPES.includes(doc.seo?.schemaType) ? doc.seo.schemaType : 'WebPage';
  if (type === 'Service') {
    return clean({ '@context': 'https://schema.org', '@type': 'Service', name: doc.title, description, url, provider: org, areaServed: { '@type': 'Country', name: 'United Arab Emirates' } });
  }
  return clean({ '@context': 'https://schema.org', '@type': type, name: title, description, url, isPartOf: { '@id': `${siteUrl}/#website` }, about: { '@id': `${siteUrl}/#organization` } });
}