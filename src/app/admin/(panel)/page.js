'use client';

import Link from 'next/link';
import { FilePlus2, FileStack, Inbox, Newspaper, PenLine, TrendingUp } from 'lucide-react';
import { Badge, ErrorNote, Loading, PageTitle, useLoad } from '@/components/admin/ui';
import { formatDateTime } from '@/lib/utils';

const SOURCE_LABELS = { contact: 'Contact form', calculator: 'Cost calculator', callback: 'Call-back card', package: 'Package enquiry' };

function StatCard({ icon: IconCmp, label, value, note, href }) {
  return (
    <Link href={href} className="adm-card group block p-5 transition-shadow hover:shadow-lift">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-body">{label}</p>
        <span className="inline-flex size-9 items-center justify-center rounded-lg bg-mist text-royal transition-colors group-hover:bg-ink group-hover:text-white">
          <IconCmp className="size-[1.1rem]" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 font-display text-4xl font-bold leading-none text-ink tabular-nums">{value}</p>
      {note && <p className="mt-2 text-xs text-muted">{note}</p>}
    </Link>
  );
}

function EnquiryChart({ series }) {
  const max = Math.max(1, ...series.map((d) => d.count));
  const total = series.reduce((a, d) => a + d.count, 0);
  const label = (date) => new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

  return (
    <figure>
      <div className="flex h-44 items-end gap-1.5 border-b border-line sm:gap-2" role="img" aria-label={`Enquiries per day for the last ${series.length} days. ${total} in total.`}>
        {series.map((d) => (
          <div key={d.date} className="group relative flex h-full flex-1 flex-col justify-end" title={`${label(d.date)}: ${d.count}`}>
            <span className="mb-1 text-center text-[0.7rem] font-semibold tabular-nums text-ink opacity-0 transition-opacity group-hover:opacity-100">{d.count}</span>
            <div className={d.count ? 'rounded-t bg-ink transition-colors group-hover:bg-accent' : 'rounded-t bg-line'} style={{ height: d.count ? `${Math.max((d.count / max) * 82, 6)}%` : '3px' }} />
          </div>
        ))}
      </div>
      <figcaption className="mt-2 flex justify-between text-xs text-muted">
        <span>{label(series[0].date)}</span>
        <span>{label(series[Math.floor(series.length / 2)].date)}</span>
        <span>{label(series[series.length - 1].date)}</span>
      </figcaption>
    </figure>
  );
}

export default function DashboardPage() {
  const { data, loading, error, reload } = useLoad('/api/admin/stats');

  if (loading) return <Loading />;
  if (error) return <ErrorNote message={error} onRetry={reload} />;

  const { counts, series, bySource, recent } = data;
  const sources = Object.entries(bySource).sort((a, b) => b[1] - a[1]);

  return (
    <>
      <PageTitle title="Dashboard" text="What is happening on the website right now.">
        <Link href="/admin/pages/new" className="adm-btn adm-btn-plain"><FilePlus2 className="size-4" /> New page</Link>
        <Link href="/admin/posts/new" className="adm-btn adm-btn-primary"><PenLine className="size-4" /> Write a post</Link>
      </PageTitle>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Inbox} label="New enquiries" value={counts.leadsNew} note={`${counts.leadsTotal} in total`} href="/admin/leads?status=new" />
        <StatCard icon={TrendingUp} label="Enquiries, last 14 days" value={counts.leadsWindow} note="From every form on the site" href="/admin/leads" />
        <StatCard icon={FileStack} label="Published pages" value={counts.pages} note={counts.drafts ? `${counts.drafts} draft${counts.drafts === 1 ? '' : 's'}` : 'No drafts'} href="/admin/pages" />
        <StatCard icon={Newspaper} label="Published posts" value={counts.posts} note={`${counts.media} image${counts.media === 1 ? '' : 's'} in the library`} href="/admin/posts" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <section className="adm-card p-5 sm:p-6">
          <h2 className="font-sans text-base font-semibold tracking-normal" style={{ fontStretch: '100%' }}>Enquiries per day</h2>
          <p className="mb-5 mt-0.5 text-sm text-muted">Last 14 days</p>
          <EnquiryChart series={series} />
        </section>

        <section className="adm-card p-5 sm:p-6">
          <h2 className="font-sans text-base font-semibold tracking-normal" style={{ fontStretch: '100%' }}>Where enquiries come from</h2>
          <p className="mb-5 mt-0.5 text-sm text-muted">Last 14 days, by form</p>
          {sources.length === 0 ? (
            <p className="text-sm text-body">No enquiries in this period yet.</p>
          ) : (
            <ul className="space-y-4">
              {sources.map(([source, count]) => (
                <li key={source}>
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-ink">{SOURCE_LABELS[source] || source}</span>
                    <span className="tabular-nums text-body">{count}</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-mist">
                    <div className="h-full rounded-full bg-ink" style={{ width: `${(count / counts.leadsWindow) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="adm-card mt-4 overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
          <h2 className="font-sans text-base font-semibold tracking-normal" style={{ fontStretch: '100%' }}>Latest enquiries</h2>
          <Link href="/admin/leads" className="text-sm font-semibold text-royal hover:underline">View all</Link>
        </div>
        {recent.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-body">Enquiries from the website forms will appear here.</p>
        ) : (
          <ul className="divide-y divide-line">
            {recent.map((lead) => (
              <li key={lead._id}>
                <Link href={`/admin/leads?open=${lead._id}`} className="flex flex-col gap-1 px-5 py-3.5 transition-colors hover:bg-[#f8f9fd] sm:flex-row sm:items-center sm:gap-4 sm:px-6">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-ink">{lead.name || lead.phone || lead.email || 'Unnamed'}</span>
                    <span className="block truncate text-sm text-body">{lead.service || SOURCE_LABELS[lead.source] || lead.source}</span>
                  </span>
                  <span className="flex items-center gap-3 text-xs text-muted">
                    <Badge tone={lead.status} />
                    {formatDateTime(lead.createdAt)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
