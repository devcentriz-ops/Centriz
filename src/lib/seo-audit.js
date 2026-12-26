import Page from '@/models/Page';
import Post from '@/models/Post';
import Media from '@/models/Media';
import Redirect from '@/models/Redirect';
import NotFoundLog from '@/models/NotFoundLog';
import Setting from '@/models/Setting';
import { mergeSettings } from '@/lib/settings-defaults';
import { docTitle, TITLE_MIN, TITLE_MAX, DESC_MIN, DESC_MAX } from '@/lib/seo-shared';
import { siteUrl, stripHtml, truncate } from '@/lib/utils';

// ---------------------------------------------------------------------------
// The SEO audit. Reads every page, post, image and menu and returns:
//   totals     numbers for the dashboard cards
//   checklist  issue counts per check
//   technical  status of sitemap, robots.txt, HTTPS, structured data…
//   docs       one row per page/post (used by the On-page SEO table)
//   issues     every problem found, with a link to where it is fixed
// Severity: "error" (hurts ranking), "warning" (should fix), "tip" (recommendation).
// ---------------------------------------------------------------------------

const NOT_TEXT = /^(image|photo|cover|icon|anchor|tone|side|columns|code|count|featured|hidden)$/i;

/** Collect readable text and links from any nested block data. */
function scan(value, key, out) {
  if (typeof value === 'string') {
    if (!value) return;
    if (/href$/i.test(key)) out.links.push(value);
    else if (!NOT_TEXT.test(key)) {
      if (value.includes('<a ')) for (const m of value.matchAll(/href="([^"]+)"/g)) out.links.push(m[1]);
      out.text.push(stripHtml(value));
    }
  } else if (Array.isArray(value)) value.forEach((v) => scan(v, key, out));
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) scan(v, k, out);
}

/** A link → the path on this site it points to, or null for external / non-page links. */
function internalPath(href, origin) {
  let link = String(href).trim();
  if (!link || /^(#|mailto:|tel:|whatsapp:|sms:|javascript:)/i.test(link)) return null;
  if (/^https?:\/\//i.test(link)) {
    if (!link.toLowerCase().startsWith(origin.toLowerCase())) return null;
    link = link.slice(origin.length) || '/';
  }
  if (!link.startsWith('/')) link = `/${link}`;
  link = link.split('#')[0].split('?')[0].replace(/\/+$/, '') || '/';
  if (link.startsWith('/api/') || link.startsWith('/admin')) return null;
  return link.toLowerCase();
}

const words = (text) => (text.trim() ? text.trim().split(/\s+/).length : 0);

export async function runAudit() {
  const origin = siteUrl();
  const [pages, posts, media, redirects, notFound, settingDoc] = await Promise.all([
    Page.find().lean(),
    Post.find().lean(),
    Media.find().select('filename alt').lean(),
    Redirect.find().select('from to active').lean(),
    NotFoundLog.countDocuments(),
    Setting.findOne({ key: 'site' }).lean(),
  ]);
  const settings = mergeSettings(settingDoc?.data || {});
  const site = settings.seo;

  // Every address that exists
  const valid = new Set(['/', '/sitemap.xml', '/robots.txt']);
  for (const p of pages) if (p.status === 'published') valid.add(p.slug === 'home' ? '/' : `/${p.slug}`);
  for (const p of posts) if (p.status === 'published') valid.add(`/${p.slug}`);
  for (const r of redirects) if (r.active) valid.add(r.from);

  const issues = [];
  const add = (severity, code, message, doc) =>
    issues.push({ severity, code, message, kind: doc.kind, id: doc.id, title: doc.title, url: doc.url, editUrl: doc.editUrl });

  // ---- one record per page / post -----------------------------------------
  const docs = [
    ...pages.map((p) => {
      const out = { text: [], links: [] };
      const visible = (p.blocks || []).filter((b) => b && !b.hidden);
      visible.forEach((b) => scan(b.data, '', out));
      const h1 = visible.filter((b) => ['hero', 'pageHeader'].includes(b.type) && b.data?.heading).length;
      return { raw: p, kind: 'page', h1, text: out.text.join(' '), links: out.links, url: p.slug === 'home' ? '/' : `/${p.slug}`, editUrl: `/admin/pages/${p._id}` };
    }),
    ...posts.map((p) => {
      const links = [...String(p.content || '').matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
      return { raw: p, kind: 'post', h1: 1, text: `${p.excerpt || ''} ${stripHtml(p.content || '')}`, links, url: `/${p.slug}`, editUrl: `/admin/posts/${p._id}` };
    }),
  ].map((d) => {
    const seo = d.raw.seo || {};
    const description = seo.description || d.raw.excerpt || '';
    return {
      ...d,
      id: String(d.raw._id),
      title: d.raw.title,
      status: d.raw.status,
      seo,
      seoTitle: docTitle(d.raw, settings, d.kind),
      description,
      words: words(d.text),
      indexable: d.raw.status === 'published' && !seo.noindex && !site.noindexSite,
    };
  });

  const live = docs.filter((d) => d.status === 'published');
  const count = (list, pick) => list.reduce((map, d) => map.set(pick(d), (map.get(pick(d)) || 0) + 1), new Map());
  const titleCounts = count(live.filter((d) => d.indexable), (d) => d.seoTitle.toLowerCase());
  const descCounts = count(live.filter((d) => d.indexable && d.description), (d) => d.description.toLowerCase());

  for (const d of live) {
    const { seo } = d;
    const keyword = (seo.focusKeyword || '').trim().toLowerCase();

    // Errors
    if (!d.description) add('error', 'missing-description', 'No meta description. Search engines will pick their own text.', d);
    if (d.indexable && titleCounts.get(d.seoTitle.toLowerCase()) > 1) add('error', 'duplicate-title', `Another page uses the same SEO title: "${truncate(d.seoTitle, 70)}".`, d);
    if (d.kind === 'page' && d.h1 === 0) add('error', 'missing-h1', 'No main heading (H1). Add a "Page header" or "Home hero" section.', d);
    for (const link of new Set(d.links)) {
      const path = internalPath(link, origin);
      if (path && !valid.has(path)) add('error', 'broken-link', `Links to ${path}, which does not exist.`, d);
    }

    // Warnings
    if (d.seoTitle.length > TITLE_MAX) add('warning', 'title-length', `SEO title is ${d.seoTitle.length} characters; Google cuts it off after about ${TITLE_MAX}.`, d);
    else if (d.seoTitle.length < TITLE_MIN) add('warning', 'title-length', `SEO title is only ${d.seoTitle.length} characters. Aim for ${TITLE_MIN} to ${TITLE_MAX}.`, d);
    if (d.description.length > DESC_MAX) add('warning', 'description-length', `Meta description is ${d.description.length} characters; keep it under ${DESC_MAX}.`, d);
    else if (d.description && d.description.length < DESC_MIN) add('warning', 'description-length', `Meta description is only ${d.description.length} characters. Aim for ${DESC_MIN} to ${DESC_MAX}.`, d);
    if (d.indexable && d.description && descCounts.get(d.description.toLowerCase()) > 1) add('warning', 'duplicate-description', 'Another page uses the same meta description.', d);
    if (d.kind === 'page' && d.h1 > 1) add('warning', 'multiple-h1', 'More than one main heading (H1). Keep one header section per page.', d);
    if (d.url.length > 75 || /[_A-Z ]/.test(d.url)) add('warning', 'url-structure', 'The address is long or uses underscores. Short, lowercase, dash-separated addresses rank best.', d);
    if (seo.noindex && !site.noindexSite) add('warning', 'noindex', 'Published but hidden from search engines (noindex).', d);

    // Recommendations
    if (!keyword) add('tip', 'no-keyword', 'No focus keyword set.', d);
    else {
      const missing = [
        !d.seoTitle.toLowerCase().includes(keyword) && 'SEO title',
        !d.description.toLowerCase().includes(keyword) && 'meta description',
        !d.text.toLowerCase().includes(keyword) && 'page content',
      ].filter(Boolean);
      if (missing.length) add('tip', 'keyword-usage', `Focus keyword "${seo.focusKeyword}" is missing from the ${missing.join(', ')}.`, d);
    }
    if (d.kind === 'post' && d.words < 300) add('tip', 'thin-content', `Only ${d.words} words. Articles under 300 words rarely rank.`, d);
    if (!seo.image && !d.raw.cover && !site.ogImage) add('tip', 'no-share-image', 'No sharing image, so links shared on WhatsApp and LinkedIn show no picture.', d);
  }

  // ---- site-wide checks -----------------------------------------------------
  const menu = { text: [], links: [] };
  scan(settings.header.nav, '', menu);
  scan(settings.footer, '', menu);
  scan({ ctaHref: settings.header.ctaHref, topHref: settings.header.topbarLinkHref }, '', menu);
  const menuDoc = { kind: 'menu', id: 'menus', title: 'Header and footer menus', url: '', editUrl: '/admin/menus' };
  for (const link of new Set(menu.links)) {
    const path = internalPath(link, origin);
    if (path && !valid.has(path)) add('error', 'broken-link', `A menu links to ${path}, which does not exist.`, menuDoc);
  }

  for (const m of media) {
    if (!m.alt) add('warning', 'image-alt', `Image "${m.filename}" has no ALT text.`, { kind: 'image', id: String(m._id), title: m.filename, url: `/api/media/${m._id}`, editUrl: '/admin/seo?tab=images' });
  }

  const targets = new Map(redirects.filter((r) => r.active).map((r) => [r.from, r.to]));
  for (const r of redirects) {
    if (r.active && r.to.startsWith('/') && targets.has(r.to.split('?')[0].toLowerCase())) {
      add('warning', 'redirect-chain', `Redirect ${r.from} points to ${r.to}, which redirects again. Point it straight at the final address.`, { kind: 'redirect', id: String(r._id), title: r.from, url: r.from, editUrl: '/admin/seo?tab=technical' });
    }
  }
  if (notFound > 0) {
    add('tip', 'not-found', `${notFound} address${notFound === 1 ? '' : 'es'} returned "page not found" to visitors. Redirect the ones that matter.`, { kind: 'site', id: '404', title: '404 errors', url: '', editUrl: '/admin/seo?tab=technical' });
  }

  // ---- per-document score and summary ---------------------------------------
  const COST = { error: 20, warning: 8, tip: 3 };
  const rows = docs.map((d) => {
    const mine = issues.filter((i) => i.id === d.id);
    const n = (s) => mine.filter((i) => i.severity === s).length;
    return {
      kind: d.kind, id: d.id, title: d.title, url: d.url, editUrl: d.editUrl, status: d.status,
      seoTitle: d.seoTitle, customTitle: Boolean(d.seo.title), description: d.description, focusKeyword: d.seo.focusKeyword || '',
      noindex: Boolean(d.seo.noindex), words: d.words, errors: n('error'), warnings: n('warning'), tips: n('tip'),
      score: d.status === 'published' ? Math.max(0, 100 - mine.reduce((sum, i) => sum + COST[i.severity], 0)) : null,
    };
  });
  const scored = rows.filter((r) => r.score !== null);
  const total = (severity) => issues.filter((i) => i.severity === severity).length;
  const tally = (code) => issues.filter((i) => i.code === code).length;
  const https = origin.startsWith('https://');

  return {
    generatedAt: new Date().toISOString(),
    score: scored.length ? Math.round(scored.reduce((sum, r) => sum + r.score, 0) / scored.length) : 100,
    totals: {
      pages: docs.length,
      indexed: docs.filter((d) => d.indexable).length,
      drafts: docs.length - live.length,
      redirects: redirects.filter((r) => r.active).length,
      notFound,
      errors: total('error'),
      warnings: total('warning'),
      tips: total('tip'),
      issues: total('error') + total('warning'),
    },
    checklist: [
      ['missing-description', 'Missing meta descriptions'],
      ['image-alt', 'Missing image ALT text'],
      ['duplicate-title', 'Duplicate SEO titles'],
      ['broken-link', 'Broken links'],
      ['missing-h1', 'Pages without a main heading'],
      ['title-length', 'SEO titles too long or too short'],
      ['description-length', 'Meta descriptions too long or too short'],
      ['no-keyword', 'Pages without a focus keyword'],
    ].map(([code, label]) => ({ code, label, count: tally(code) })),
    technical: [
      { label: 'XML Sitemap', ok: !site.noindexSite, detail: site.noindexSite ? 'Empty while indexing is blocked' : `${docs.filter((d) => d.indexable).length} addresses`, href: '/sitemap.xml' },
      { label: 'Robots.txt', ok: true, detail: site.noindexSite ? 'Blocking all crawlers' : site.robotsTxt ? 'Custom rules' : 'Default rules', href: '/robots.txt' },
      { label: 'HTTPS', ok: https, detail: https ? (site.forceHttps ? 'Secure, http is redirected' : 'Secure') : `Site address is ${origin}` },
      { label: 'Structured Data', ok: true, detail: `${site.schemaOrgType}, ${site.defaultPostSchema}, FAQ${site.schemaBreadcrumbs ? ', Breadcrumb' : ''}` },
      { label: 'Canonical tags', ok: true, detail: 'On every page' },
      { label: 'Search engine indexing', ok: !site.noindexSite, detail: site.noindexSite ? 'Blocked for the whole site' : 'Allowed' },
      { label: 'Google Search Console', ok: Boolean(site.googleVerification), detail: site.googleVerification ? 'Verification code added' : 'Not connected' },
      { label: 'Analytics', ok: Boolean(site.gaId || site.gtmId), detail: site.gaId || site.gtmId || 'Not connected' },
    ],
    docs: rows,
    issues,
  };
}