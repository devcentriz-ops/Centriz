import { dbConnect } from '@/lib/db';
import Redirect from '@/models/Redirect';
import NotFoundLog from '@/models/NotFoundLog';
import Setting from '@/models/Setting';

// Redirect rules are kept in memory and refreshed from the database every 30 seconds,
// so checking a request costs one Map lookup instead of a database query.
const TTL = 30_000;
const state = globalThis.__czRedirects ?? (globalThis.__czRedirects = { at: 0, map: new Map(), forceHttps: false, loading: null });

/** "/Old-Page/?x=1" → "/old-page" */
export function normalizePath(input = '') {
  let path = String(input).trim();
  try {
    if (/^https?:\/\//i.test(path)) path = new URL(path).pathname;
  } catch {
    /* keep as typed */
  }
  path = path.split('#')[0].split('?')[0];
  if (!path.startsWith('/')) path = `/${path}`;
  path = path.replace(/\/{2,}/g, '/');
  if (path.length > 1) path = path.replace(/\/+$/, '');
  try {
    path = decodeURIComponent(path);
  } catch {
    /* keep encoded */
  }
  return path.toLowerCase();
}

async function refresh() {
  await dbConnect();
  const [rules, setting] = await Promise.all([
    Redirect.find({ active: true }).select('from to type').lean(),
    Setting.findOne({ key: 'site' }).select('data').lean(),
  ]);
  state.map = new Map(rules.map((rule) => [rule.from, rule]));
  state.forceHttps = Boolean(setting?.data?.seo?.forceHttps);
}

/** Current redirect rules: { map, forceHttps }. Never throws; on a database problem it keeps the last known rules. */
export async function redirectState() {
  if (Date.now() - state.at > TTL) {
    state.loading ??= refresh()
      .catch((err) => console.warn('[redirects] could not refresh rules:', err.message))
      .finally(() => {
        state.at = Date.now();
        state.loading = null;
      });
    await state.loading;
  }
  return state;
}

/** Call after rules or the HTTPS setting change so the next request reloads them. */
export function clearRedirectCache() {
  state.at = 0;
}

export function countRedirectHit(rule) {
  Redirect.updateOne({ _id: rule._id }, { $inc: { hits: 1 }, $set: { lastHitAt: new Date() } })
    .exec()
    .catch(() => {});
}

// The API wrapper (src/lib/api.js) answers errors named "ValidationError" with a 400 and this message.
function invalid(message) {
  const err = new Error(message);
  err.name = 'ValidationError';
  return err;
}

/** Validate redirect input from the admin. Returns clean fields or throws a 400 error. */
export function parseRedirect(body = {}) {
  const from = normalizePath(body.from);
  const to = String(body.to || '').trim();
  if (!body.from || from === '/admin' || from.startsWith('/admin/') || from.startsWith('/api/') || from.startsWith('/_next')) {
    throw invalid('Enter the old address as a path on this site, for example /old-page.');
  }
  if (!/^(\/|https?:\/\/)/i.test(to)) throw invalid('The new address must start with / or https://');
  if (to.startsWith('/') && normalizePath(to) === from) throw invalid('The old and new address are the same.');
  return {
    from,
    to: to.slice(0, 500),
    type: Number(body.type) === 302 ? 302 : 301,
    active: body.active !== false,
    note: String(body.note || '').slice(0, 200),
  };
}

const IGNORE = /\.(php|aspx?|env|git|map|js|css|json|xml|txt|ico|png|jpe?g|gif|svg|webp|avif|woff2?|ttf)$|^\/(wp-|\.|cgi-bin|vendor\/)/i;

/** Record a 404 so it shows up in Admin → SEO → Technical. Probes for scripts and assets are ignored. */
export async function logNotFound(path, referrer = '') {
  const clean = normalizePath(path);
  if (clean.length > 200 || IGNORE.test(clean)) return;
  try {
    const set = { lastHitAt: new Date() };
    if (referrer) set.referrer = String(referrer).slice(0, 500);
    await NotFoundLog.updateOne({ path: clean }, { $inc: { hits: 1 }, $set: set }, { upsert: true });
  } catch {
    /* logging must never break the 404 page */
  }
}