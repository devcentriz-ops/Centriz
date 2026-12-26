import { cache } from 'react';
import { ready } from '@/lib/bootstrap';
import Page from '@/models/Page';
import Post from '@/models/Post';
import Setting from '@/models/Setting';
import { mergeSettings } from '@/lib/settings-defaults';
import { plain } from '@/lib/utils';

// Data loading for the public site. `cache` de-duplicates calls within one request,
// so the layout, the page and its metadata can all ask for the same thing cheaply.

export const getSettings = cache(async () => {
  await ready();
  const doc = await Setting.findOne({ key: 'site' }).lean();
  return mergeSettings(doc?.data || {});
});

export const getPage = cache(async (slug, includeDrafts = false) => {
  await ready();
  const query = { slug };
  if (!includeDrafts) query.status = 'published';
  return plain(await Page.findOne(query).lean());
});

export const getPost = cache(async (slug, includeDrafts = false) => {
  await ready();
  const query = { slug };
  if (!includeDrafts) query.status = 'published';
  return plain(await Post.findOne(query).lean());
});

export const getPosts = cache(async (limit = 12, skip = 0) => {
  await ready();
  const posts = await Post.find({ status: 'published' })
    .select('-content')
    .sort({ publishedAt: -1, createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();
  return plain(posts);
});

export async function getSitemapEntries() {
  await ready();
  const [pages, posts] = await Promise.all([
    Page.find({ status: 'published', 'seo.noindex': { $ne: true } }).select('slug updatedAt').lean(),
    Post.find({ status: 'published', 'seo.noindex': { $ne: true } }).select('slug updatedAt').lean(),
  ]);
  return { pages: plain(pages), posts: plain(posts) };
}
