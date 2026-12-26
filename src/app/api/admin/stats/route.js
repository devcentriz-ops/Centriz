import Page from '@/models/Page';
import Post from '@/models/Post';
import Lead from '@/models/Lead';
import Media from '@/models/Media';
import { handler, ok } from '@/lib/api';

const DAYS = 14;
const dayKey = (d) => new Date(d).toLocaleDateString('en-CA', { timeZone: 'Asia/Dubai' }); // YYYY-MM-DD

export const GET = handler(async () => {
  const since = new Date(Date.now() - DAYS * 24 * 60 * 60 * 1000);

  const [pages, drafts, posts, media, leadsTotal, leadsNew, recent, window] = await Promise.all([
    Page.countDocuments({ status: 'published' }),
    Page.countDocuments({ status: 'draft' }),
    Post.countDocuments({ status: 'published' }),
    Media.countDocuments(),
    Lead.countDocuments(),
    Lead.countDocuments({ status: 'new' }),
    Lead.find().sort({ createdAt: -1 }).limit(6).lean(),
    Lead.find({ createdAt: { $gte: since } }).select('createdAt source').lean(),
  ]);

  const perDay = new Map();
  for (let i = DAYS - 1; i >= 0; i -= 1) perDay.set(dayKey(Date.now() - i * 24 * 60 * 60 * 1000), 0);
  const bySource = {};
  for (const lead of window) {
    const key = dayKey(lead.createdAt);
    if (perDay.has(key)) perDay.set(key, perDay.get(key) + 1);
    bySource[lead.source || 'contact'] = (bySource[lead.source || 'contact'] || 0) + 1;
  }

  return ok({
    counts: { pages, drafts, posts, media, leadsTotal, leadsNew, leadsWindow: window.length },
    series: [...perDay.entries()].map(([date, count]) => ({ date, count })),
    bySource,
    recent,
  });
});
