/** Join class names, skipping falsy values. */
export function cn(...parts) {
  return parts.flat().filter(Boolean).join(' ');
}

/** "My Page Title" → "my-page-title". Slashes are kept when allowNested is true. */
export function slugify(input = '', { allowNested = false } = {}) {
  const clean = (s) =>
    s
      .toString()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  if (!allowNested) return clean(input);
  return input
    .split('/')
    .map(clean)
    .filter(Boolean)
    .join('/');
}

/** Split a textarea value into trimmed, non-empty lines. */
export function lines(value) {
  if (Array.isArray(value)) return value.filter(Boolean);
  return String(value || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
}

export function formatDate(value, opts = { day: 'numeric', month: 'long', year: 'numeric' }) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', ...opts }).format(d);
}

export function formatDateTime(value) {
  return formatDate(value, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

/** Digits only — for wa.me and tel: links. */
export function digits(value = '') {
  return String(value).replace(/[^\d]/g, '');
}

export function telHref(phone = '') {
  const d = digits(phone);
  return d ? `tel:+${d}` : '#';
}

export function whatsappHref(number = '', message = '') {
  const d = digits(number);
  if (!d) return '#';
  return `https://wa.me/${d}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
}

/**
 * Turn a link typed in the admin into a real href.
 *   "whatsapp:Hello"  → WhatsApp chat with that message
 *   "about"           → "/about"
 */
export function resolveHref(href, settings) {
  const value = String(href || '').trim();
  if (!value) return '#';
  if (value.toLowerCase().startsWith('whatsapp:')) {
    return whatsappHref(settings?.contact?.whatsapp, value.slice(9).trim() || settings?.widgets?.whatsappMessage);
  }
  if (/^(https?:|mailto:|tel:|#|\/)/i.test(value)) return value;
  return `/${value}`;
}

export function isExternal(href = '') {
  return /^https?:\/\//i.test(href);
}

export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '');
}

export function absoluteUrl(path = '/') {
  if (/^https?:\/\//i.test(path)) return path;
  return `${siteUrl()}${path.startsWith('/') ? path : `/${path}`}`;
}

/** Plain text from HTML, for excerpts and meta descriptions. */
export function stripHtml(html = '') {
  return String(html)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

export function truncate(text = '', max = 160) {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
}

/** Mongoose documents → plain JSON that can cross to client components. */
export function plain(doc) {
  return doc == null ? doc : JSON.parse(JSON.stringify(doc));
}
