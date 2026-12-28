import { z } from 'zod';
import { slugify } from '@/lib/utils';
import { isHex, HEADING_FONTS, BODY_FONTS, RADII } from '@/lib/theme';
import { mergeSettings, SETTINGS_DEFAULTS } from '@/lib/settings-defaults';
import Page from '@/models/Page';
import Post from '@/models/Post';
import { ApiError } from '@/lib/api';
import { SEO_DEFAULT } from '@/lib/seo-shared';

const RESERVED = ['admin', 'api', '_next', 'media', 'sitemap.xml', 'robots.txt', 'favicon.ico'];

export const seoSchema = z
  .object({
    title: z.string().max(200).default(''),
    description: z.string().max(400).default(''),
    image: z.string().max(500).default(''),
    noindex: z.boolean().default(false),
    nofollow: z.boolean().default(false),
    focusKeyword: z.string().trim().max(120).default(''),
    keywords: z.string().trim().max(400).default(''),
    canonical: z.union([z.literal(''), z.string().trim().max(500).regex(/^(\/|https?:\/\/)/i, 'The canonical URL must start with / or https://')]).default(''),
    ogTitle: z.string().max(200).default(''),
    ogDescription: z.string().max(400).default(''),
    twitterCard: z.enum(['summary_large_image', 'summary']).default('summary_large_image'),
    schemaType: z.string().max(40).default(''),
  })
  .default(SEO_DEFAULT);

export const pageSchema = z.object({
  title: z.string().trim().min(1, 'Give the page a title').max(160),
  slug: z.string().trim().max(200).optional().default(''),
  status: z.enum(['draft', 'published']).default('draft'),
  blocks: z.array(z.any()).default([]),
  seo: seoSchema,
});

export const postSchema = z.object({
  title: z.string().trim().min(1, 'Give the post a title').max(200),
  slug: z.string().trim().max(200).optional().default(''),
  excerpt: z.string().max(400).default(''),
  cover: z.string().max(500).default(''),
  content: z.string().max(200000).default(''),
  author: z.string().max(120).default(''),
  category: z.string().max(80).default(''),
  status: z.enum(['draft', 'published']).default('draft'),
  publishedAt: z.string().nullable().optional(),
  seo: seoSchema,
});

export const leadSchema = z.object({
  name: z.string().trim().max(120).default(''),
  email: z.union([z.literal(''), z.string().trim().email('Enter a valid email address').max(160)]).default(''),
  phone: z.string().trim().max(40).default(''),
  company: z.string().trim().max(160).default(''),
  service: z.string().trim().max(160).default(''),
  message: z.string().trim().max(4000).default(''),
  source: z.string().trim().max(40).default('contact'),
  page: z.string().trim().max(300).default(''),
  details: z.record(z.string().max(80), z.union([z.string().max(500), z.number(), z.boolean()])).default({}),
  website: z.string().max(200).optional().default(''), // honeypot — real visitors leave this empty
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter your email address'),
  password: z.string().min(1, 'Enter your password').max(200),
});

export const userCreateSchema = z.object({
  name: z.string().trim().min(1, 'Enter a name').max(80),
  email: z.string().trim().toLowerCase().email('Enter a valid email address').max(160),
  password: z.string().min(8, 'Use at least 8 characters for the password').max(200),
  role: z.enum(['admin', 'editor']).default('editor'),
  active: z.boolean().default(true),
});

export const userUpdateSchema = userCreateSchema.extend({
  password: z.union([z.literal(''), z.string().min(8, 'Use at least 8 characters for the password').max(200)]).optional().default(''),
});

/** Make a clean, unique slug for a page or post, checking both collections. */
export async function resolveSlug({ wanted, title, kind, currentId }) {
  // A typed page address may contain slashes (nested URLs); one made from the title never does.
  const slug = wanted ? slugify(wanted, { allowNested: kind === 'page' }) : slugify(title);
  if (!slug) throw new ApiError(400, 'The URL slug cannot be empty.');
  const first = slug.split('/')[0];
  if (RESERVED.includes(first)) throw new ApiError(400, `"${first}" is reserved by the system. Choose a different URL.`);
  if (kind === 'post' && slug === 'home') throw new ApiError(400, '"home" is reserved for the front page.');

  const [page, post] = await Promise.all([
    Page.findOne({ slug }).select('_id').lean(),
    Post.findOne({ slug }).select('_id').lean(),
  ]);
  const clash =
    (page && !(kind === 'page' && String(page._id) === String(currentId))) ||
    (post && !(kind === 'post' && String(post._id) === String(currentId)));
  if (clash) throw new ApiError(409, `The URL "/${slug}" is already used by another page or post.`);
  return slug;
}

const text = (v, max = 500) => (typeof v === 'string' ? v.slice(0, max) : '');
const link = (item) => ({ label: text(item?.label, 120), href: text(item?.href, 500) });

function navTree(items, depth = 0) {
  if (!Array.isArray(items)) return [];
  return items.slice(0, 40).map((item) => ({
    ...link(item),
    children: depth < 2 ? navTree(item?.children, depth + 1) : [],
  }));
}

/** Clean a settings object coming from the admin before it is saved. */
export function cleanSettings(input) {
  const merged = mergeSettings(input && typeof input === 'object' ? input : {});

  const out = structuredClone(merged);
  for (const section of ['general', 'social', 'seo', 'leads']) {
    for (const key of Object.keys(SETTINGS_DEFAULTS[section])) out[section][key] = text(merged[section][key], 600).trim();
  }

  out.contact = {
    phone: text(merged.contact.phone, 40),
    phone2: text(merged.contact.phone2, 40),
    whatsapp: text(merged.contact.whatsapp, 40).replace(/[^\d]/g, ''),
    email: text(merged.contact.email, 160).trim(),
    address: text(merged.contact.address, 300),
    hours: text(merged.contact.hours, 200),
    mapEmbed: /^https:\/\//i.test(merged.contact.mapEmbed || '') ? text(merged.contact.mapEmbed, 1000) : '',
    offices: (Array.isArray(merged.contact.offices) ? merged.contact.offices : []).slice(0, 12).map((o) => ({
      name: text(o?.name, 120),
      address: text(o?.address, 300),
      phone: text(o?.phone, 40),
    })),
  };

  out.header = {
    showTopbar: Boolean(merged.header.showTopbar),
    topbarLinkLabel: text(merged.header.topbarLinkLabel, 60),
    topbarLinkHref: text(merged.header.topbarLinkHref, 300),
    ctaLabel: text(merged.header.ctaLabel, 60),
    ctaHref: text(merged.header.ctaHref, 300),
    nav: navTree(merged.header.nav),
  };

  out.footer = {
    about: text(merged.footer.about, 600),
    columns: (Array.isArray(merged.footer.columns) ? merged.footer.columns : []).slice(0, 8).map((c) => ({
      title: text(c?.title, 80),
      links: (Array.isArray(c?.links) ? c.links : []).slice(0, 30).map(link),
    })),
    bottomLinks: (Array.isArray(merged.footer.bottomLinks) ? merged.footer.bottomLinks : []).slice(0, 10).map(link),
    copyright: text(merged.footer.copyright, 200),
  };

  out.theme = {
    version: SETTINGS_DEFAULTS.theme.version, // marks the theme as saved under the current look
    ink: isHex(merged.theme.ink) ? merged.theme.ink : SETTINGS_DEFAULTS.theme.ink,
    royal: isHex(merged.theme.royal) ? merged.theme.royal : SETTINGS_DEFAULTS.theme.royal,
    accent: isHex(merged.theme.accent) ? merged.theme.accent : SETTINGS_DEFAULTS.theme.accent,
    headingFont: HEADING_FONTS[merged.theme.headingFont] ? merged.theme.headingFont : SETTINGS_DEFAULTS.theme.headingFont,
    bodyFont: BODY_FONTS[merged.theme.bodyFont] ? merged.theme.bodyFont : SETTINGS_DEFAULTS.theme.bodyFont,
    radius: RADII[merged.theme.radius] ? merged.theme.radius : SETTINGS_DEFAULTS.theme.radius,
  };

  const delay = Number(merged.widgets.callbackDelay);
  out.widgets = {
    whatsappButton: Boolean(merged.widgets.whatsappButton),
    whatsappMessage: text(merged.widgets.whatsappMessage, 300),
    callbackCard: Boolean(merged.widgets.callbackCard),
    callbackDelay: Number.isFinite(delay) ? Math.min(Math.max(Math.round(delay), 3), 600) : 25,
    callbackHeading: text(merged.widgets.callbackHeading, 80),
    callbackText: text(merged.widgets.callbackText, 200),
  };

  // Tracking IDs end up inside <script> tags, so only allow their real formats.
  out.seo.gtmId = /^GTM-[A-Z0-9]+$/i.test(out.seo.gtmId) ? out.seo.gtmId.toUpperCase() : '';
  out.seo.gaId = /^G-[A-Z0-9]+$/i.test(out.seo.gaId) ? out.seo.gaId.toUpperCase() : '';

  // SEO module: switches, the robots.txt text (multi-line) and the embedded report address
  for (const key of ['noindexSite', 'forceHttps', 'schemaBreadcrumbs', 'schemaWebsite']) out.seo[key] = Boolean(merged.seo[key]);
  out.seo.robotsTxt = text(merged.seo.robotsTxt, 5000).replace(/\r\n/g, '\n').trim();
  out.seo.lookerUrl = /^https:\/\/(lookerstudio|datastudio)\.google\.com\//i.test(out.seo.lookerUrl) ? out.seo.lookerUrl : '';
  out.seo.twitterHandle = out.seo.twitterHandle.replace(/^@+/, '');

  return out;
}
