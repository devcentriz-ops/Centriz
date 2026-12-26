import Lead, { LEAD_STATUSES } from '@/models/Lead';
import { handler, ok } from '@/lib/api';
import { leadQuery } from '@/lib/admin-helpers';

export const GET = handler(async ({ request }) => {
  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const limit = 25;
  const query = leadQuery(searchParams);

  const [items, total, ...statusCounts] = await Promise.all([
    Lead.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Lead.countDocuments(query),
    ...LEAD_STATUSES.map((s) => Lead.countDocuments({ status: s })),
  ]);

  const counts = Object.fromEntries(LEAD_STATUSES.map((s, i) => [s, statusCounts[i]]));
  counts.all = statusCounts.reduce((a, b) => a + b, 0);

  return ok({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)), counts });
});
