'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CircleAlert, CircleCheck, ExternalLink } from 'lucide-react';
import { EmptyState } from '@/components/admin/ui';
import { cn, formatDateTime } from '@/lib/utils';

const H2 = ({ children }) => (
  <h2 className="font-sans text-base font-semibold tracking-normal text-ink" style={{ fontStretch: '100%' }}>{children}</h2>
);

const SEVERITY = {
  error: { label: 'Error', many: 'Errors', pill: 'bg-rose-50 text-rose-700 ring-rose-600/20' },
  warning: { label: 'Warning', many: 'Warnings', pill: 'bg-amber-50 text-amber-800 ring-amber-600/25' },
  tip: { label: 'Recommendation', many: 'Recommendations', pill: 'bg-sky-50 text-sky-700 ring-sky-600/20' },
};

function Stat({ label, value, tone = 'text-ink', note }) {
  return (
    <div className="adm-card p-5">
      <p className="text-sm font-medium text-body">{label}</p>
      <p className={cn('mt-2 font-display text-4xl font-bold leading-none tabular-nums', tone)}>{value}</p>
      {note && <p className="mt-2 text-xs text-muted">{note}</p>}
    </div>
  );
}

/** SEO dashboard: overview numbers, health checklist and technical status. */
export function Dashboard({ audit, go }) {
  const { totals, checklist, technical, score } = audit;
  const scoreTone = score >= 80 ? 'bg-emerald-500' : score >= 50 ? 'bg-amber-500' : 'bg-rose-500';

  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat label="Total pages" value={totals.pages} note={totals.drafts ? `${totals.drafts} still in draft` : 'Pages and blog posts'} />
        <Stat label="Indexed pages" value={totals.indexed} tone="text-emerald-600" note="Published and open to search engines" />
        <Stat label="SEO issues" value={totals.issues} tone={totals.issues ? 'text-rose-600' : 'text-emerald-600'} note={`${totals.errors} errors, ${totals.warnings} warnings`} />
        <Stat label="Redirects" value={totals.redirects} note={totals.notFound ? `${totals.notFound} addresses returning 404` : 'No 404s recorded'} />
      </div>

      <section className="adm-card p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <H2>SEO health score</H2>
            <p className="mt-0.5 text-sm text-muted">Average across published pages. Checked {formatDateTime(audit.generatedAt)}.</p>
          </div>
          <p className="font-display text-3xl font-bold tabular-nums text-ink">
            {score}
            <span className="text-base font-semibold text-muted"> / 100</span>
          </p>
        </div>
        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-mist">
          <div className={cn('h-full rounded-full transition-all duration-700', scoreTone)} style={{ width: `${score}%` }} />
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className="adm-card p-5 sm:p-6">
          <div className="mb-3 flex items-center justify-between gap-3">
            <H2>SEO health checklist</H2>
            <button type="button" className="text-sm font-semibold text-royal hover:underline" onClick={() => go('audit')}>Open the audit</button>
          </div>
          <ul className="divide-y divide-line">
            {checklist.map((item) => (
              <li key={item.code} className="flex items-center justify-between gap-4 py-3 text-[0.95rem]">
                <span className="text-ink">{item.label}</span>
                {item.count ? (
                  <button type="button" onClick={() => go('audit')} className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 ring-1 ring-inset ring-rose-600/20 hover:bg-rose-100">
                    {item.count} issue{item.count === 1 ? '' : 's'}
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600">
                    <CircleCheck className="size-4" /> Good
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section className="adm-card p-5 sm:p-6">
          <div className="mb-3 flex items-center justify-between gap-3">
            <H2>Technical SEO</H2>
            <button type="button" className="text-sm font-semibold text-royal hover:underline" onClick={() => go('technical')}>Manage</button>
          </div>
          <ul className="divide-y divide-line">
            {technical.map((item) => (
              <li key={item.label} className="flex items-center justify-between gap-4 py-3 text-[0.95rem]">
                <span className="min-w-0">
                  <span className="block text-ink">
                    {item.label}
                    {item.href && (
                      <a href={item.href} target="_blank" rel="noopener noreferrer" aria-label={`Open ${item.label}`} className="ml-2 inline-block align-middle text-muted hover:text-royal">
                        <ExternalLink className="size-3.5" />
                      </a>
                    )}
                  </span>
                  <span className="block truncate text-xs text-muted">{item.detail}</span>
                </span>
                <span className={cn('inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold', item.ok ? 'text-emerald-600' : 'text-amber-700')}>
                  {item.ok ? <CircleCheck className="size-4" /> : <CircleAlert className="size-4" />}
                  {item.ok ? 'Active' : 'Check'}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

/** SEO audit: every error, warning and recommendation, with a link to where it is fixed. */
export function Audit({ audit, go }) {
  const [filter, setFilter] = useState('all');
  const { totals } = audit;
  const counts = { all: audit.issues.length, error: totals.errors, warning: totals.warnings, tip: totals.tips };
  const order = { error: 0, warning: 1, tip: 2 };
  const issues = audit.issues.filter((i) => filter === 'all' || i.severity === filter).sort((a, b) => order[a.severity] - order[b.severity]);

  return (
    <>
      <div className="-mx-1 mb-4 flex gap-1 overflow-x-auto px-1 pb-1" role="group" aria-label="Filter by severity">
        {['all', 'error', 'warning', 'tip'].map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
            className={cn('inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors', filter === key ? 'border-ink bg-ink text-white' : 'border-[#cfd4e4] bg-white text-body hover:text-ink')}
          >
            {key === 'all' ? 'Everything' : SEVERITY[key].many}
            <span className={cn('rounded-full px-1.5 text-xs tabular-nums', filter === key ? 'bg-white/20' : 'bg-mist')}>{counts[key]}</span>
          </button>
        ))}
      </div>

      {issues.length === 0 ? (
        <EmptyState icon={CircleCheck} title="Nothing to fix here" text="No issues of this kind were found in the last audit." />
      ) : (
        <div className="adm-card overflow-hidden">
          <ul className="divide-y divide-line">
            {issues.map((issue, i) => {
              const tab = issue.editUrl.startsWith('/admin/seo?tab=') ? issue.editUrl.split('=')[1] : null;
              return (
                <li key={`${issue.code}-${issue.id}-${i}`} className="flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:gap-4 sm:px-5">
                  <span className={cn('inline-flex w-fit shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset sm:w-32 sm:justify-center', SEVERITY[issue.severity].pill)}>
                    {SEVERITY[issue.severity].label}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[0.95rem] text-ink">{issue.message}</span>
                    <span className="block truncate text-xs text-muted">
                      {issue.title}
                      {issue.url && !issue.url.startsWith('/api/') ? ` (${issue.url})` : ''}
                    </span>
                  </span>
                  {tab ? (
                    <button type="button" onClick={() => go(tab)} className="adm-btn adm-btn-plain !min-h-9 shrink-0 !text-[0.82rem]">Fix</button>
                  ) : (
                    <Link href={issue.editUrl} className="adm-btn adm-btn-plain !min-h-9 shrink-0 !text-[0.82rem]">Fix</Link>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </>
  );
}