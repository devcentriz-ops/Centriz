import { cache } from 'react';
import Media from '@/models/Media';
import { ready } from '@/lib/bootstrap';

const MEDIA_ID = /\/api\/media\/([a-f0-9]{24})/i;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** ALT text and title of every library image that has one. Loaded once per request. */
export const getMediaMeta = cache(async () => {
  await ready();
  const items = await Media.find({ $or: [{ alt: { $ne: '' } }, { title: { $ne: '' } }] }).select('alt title').lean();
  return new Map(items.map((m) => [String(m._id), { alt: m.alt || '', title: m.title || '' }]));
});

export async function mediaMetaFor(src) {
  const id = MEDIA_ID.exec(src || '')?.[1];
  return id ? (await getMediaMeta()).get(id) : undefined;
}

/** Add library ALT text and titles to <img> tags inside editor HTML that do not have their own. */
export async function applyImageMeta(html = '') {
  if (!html.includes('<img')) return html;
  const meta = await getMediaMeta();
  return html.replace(/<img\b[^>]*>/gi, (tag) => {
    const info = meta.get(MEDIA_ID.exec(tag)?.[1]);
    if (!info) return tag;
    let out = tag;
    if (info.alt && !/\salt="[^"]+"/i.test(out)) out = out.replace(/\salt=""/i, '').replace(/^<img/i, `<img alt="${esc(info.alt)}"`);
    if (info.title && !/\stitle="/i.test(out)) out = out.replace(/^<img/i, `<img title="${esc(info.title)}"`);
    return out;
  });
}