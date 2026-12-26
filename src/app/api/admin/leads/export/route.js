import Lead from '@/models/Lead';
import { handler } from '@/lib/api';
import { leadQuery } from '@/lib/admin-helpers';

// Spreadsheet apps treat cells starting with = + - @ as formulas; neutralise them.
function cell(value) {
  let s = value == null ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export const GET = handler(async ({ request }) => {
  const { searchParams } = new URL(request.url);
  const leads = await Lead.find(leadQuery(searchParams)).sort({ createdAt: -1 }).limit(5000).lean();

  const header = ['Date', 'Name', 'Phone', 'Email', 'Company', 'Service', 'Form', 'Page', 'Status', 'Details', 'Message', 'Notes'];
  const rows = leads.map((l) =>
    [
      new Date(l.createdAt).toISOString(),
      l.name,
      l.phone,
      l.email,
      l.company,
      l.service,
      l.source,
      l.page,
      l.status,
      Object.entries(l.details || {}).map(([k, v]) => `${k}: ${v}`).join(' | '),
      l.message,
      l.notes,
    ]
      .map(cell)
      .join(',')
  );

  const csv = `\uFEFF${[header.map(cell).join(','), ...rows].join('\r\n')}`;
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="centriz-enquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
});
