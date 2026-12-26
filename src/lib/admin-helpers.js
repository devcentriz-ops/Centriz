import { LEAD_STATUSES } from '@/models/Lead';
import { cleanRichText } from '@/lib/sanitize';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** MongoDB filter for the enquiries list and its CSV export (?status=&q=). */
export function leadQuery(searchParams) {
  const query = {};
  const status = searchParams.get('status');
  if (LEAD_STATUSES.includes(status)) query.status = status;

  const q = (searchParams.get('q') || '').trim().slice(0, 80);
  if (q) {
    const rx = { $regex: escapeRegex(q), $options: 'i' };
    query.$or = [{ name: rx }, { email: rx }, { phone: rx }, { company: rx }, { service: rx }];
  }
  return query;
}

/** Fields saved for a blog post, from validated editor input. */
export function postFields(data, user) {
  const publishedAt = data.publishedAt ? new Date(data.publishedAt) : null;
  const validDate = publishedAt && !Number.isNaN(publishedAt.getTime());
  return {
    title: data.title,
    excerpt: data.excerpt,
    cover: data.cover,
    content: cleanRichText(data.content),
    author: data.author || user?.name || '',
    category: data.category,
    status: data.status,
    seo: data.seo,
    // A published post always needs a date; use now when none was chosen.
    publishedAt: validDate ? publishedAt : data.status === 'published' ? new Date() : null,
  };
}
