import bcrypt from 'bcryptjs';
import Page from '../../models/Page.js';
import Post from '../../models/Post.js';
import Setting from '../../models/Setting.js';
import User from '../../models/User.js';
import { SETTINGS_DEFAULTS } from '../settings-defaults.js';
import { CORE_PAGES } from './pages.js';
import { SERVICE_PAGES } from './services.js';
import { POSTS } from './posts.js';

const say = (log, msg) => (log ? log(msg) : null);

/** Create the first admin account from ADMIN_EMAIL / ADMIN_PASSWORD when there are no users yet. */
export async function ensureAdminUser({ log } = {}) {
  if ((await User.countDocuments()) > 0) return null;

  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  if (!email || password.length < 8) {
    console.warn(
      '[centriz] No admin account exists yet. Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters) in your environment and restart, or run "npm run seed".'
    );
    return null;
  }

  const user = await User.create({
    name: process.env.ADMIN_NAME || 'Admin',
    email,
    passwordHash: await bcrypt.hash(password, 12),
    role: 'admin',
    active: true,
  });
  say(log, `Created admin account ${email}`);
  return user;
}

/**
 * Load the starting content. Existing pages and posts are never overwritten:
 * only missing slugs are added, so it is safe to run more than once.
 * With reset: true, pages, posts and settings are wiped first (users, enquiries and media are kept).
 */
export async function seedDatabase({ reset = false, log } = {}) {
  if (reset) {
    await Promise.all([Page.deleteMany({}), Post.deleteMany({}), Setting.deleteMany({})]);
    say(log, 'Removed existing pages, posts and settings');
  }

  if (!(await Setting.exists({ key: 'site' }))) {
    await Setting.create({ key: 'site', data: structuredClone(SETTINGS_DEFAULTS) });
    say(log, 'Saved site settings');
  }

  let pages = 0;
  for (const doc of [...CORE_PAGES, ...SERVICE_PAGES]) {
    if (await Page.exists({ slug: doc.slug })) continue;
    await Page.create(doc);
    pages += 1;
  }
  say(log, `Added ${pages} page(s)`);

  let posts = 0;
  for (const doc of POSTS) {
    if (await Post.exists({ slug: doc.slug })) continue;
    await Post.create({ ...doc, status: 'published', publishedAt: new Date(doc.publishedAt) });
    posts += 1;
  }
  say(log, `Added ${posts} blog post(s)`);

  await ensureAdminUser({ log });
}

/** Runs once per server start: seeds a brand-new database, and makes sure an admin can sign in. */
export async function ensureSeeded() {
  if (!(await Setting.exists({ key: 'site' }))) {
    await seedDatabase({ log: (m) => console.log(`[centriz] ${m}`) });
  } else {
    await ensureAdminUser({ log: (m) => console.log(`[centriz] ${m}`) });
  }
}
