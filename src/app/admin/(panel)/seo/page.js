'use client';

import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { ErrorNote, Loading, PageTitle, useLoad } from '@/components/admin/ui';
import { Audit, Dashboard } from '@/components/admin/seo/Overview';
import { OnPage } from '@/components/admin/seo/OnPage';
import { Technical } from '@/components/admin/seo/Technical';
import { ImageSeo } from '@/components/admin/seo/ImageSeo';
import { AnalyticsTab, GlobalTab, SchemaTab } from '@/components/admin/seo/SettingsTabs';
import { cn } from '@/lib/utils';

const TABS = [
  ['dashboard', 'SEO dashboard'],
  ['onpage', 'On-page SEO'],
  ['technical', 'Technical SEO'],
  ['schema', 'Schema manager'],
  ['images', 'Image SEO'],
  ['analytics', 'SEO analytics'],
  ['audit', 'SEO audit'],
  ['settings', 'Global settings'],
];
const USES_AUDIT = ['dashboard', 'onpage', 'audit'];

export default function SeoPage() {
  const [tab, setTab] = useState('dashboard');
  const audit = useLoad('/api/admin/seo/audit');

  // Open the tab named in the address, e.g. /admin/seo?tab=technical
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get('tab');
    if (TABS.some(([key]) => key === wanted)) setTab(wanted);
  }, []);

  const go = (next) => {
    setTab(next);
    window.history.replaceState(null, '', `/admin/seo?tab=${next}`);
    if (USES_AUDIT.includes(next)) audit.reload();
  };

  let body;
  if (USES_AUDIT.includes(tab) && !audit.data) {
    body = audit.error ? <ErrorNote message={audit.error} onRetry={audit.reload} /> : <Loading label="Checking every page…" />;
  } else if (tab === 'dashboard') body = <Dashboard audit={audit.data} go={go} />;
  else if (tab === 'onpage') body = <OnPage audit={audit.data} reload={audit.reload} />;
  else if (tab === 'audit') body = <Audit audit={audit.data} go={go} />;
  else if (tab === 'technical') body = <Technical />;
  else if (tab === 'schema') body = <SchemaTab />;
  else if (tab === 'images') body = <ImageSeo />;
  else if (tab === 'analytics') body = <AnalyticsTab />;
  else body = <GlobalTab />;

  return (
    <>
      <PageTitle title="SEO" text="How search engines see the website: titles and descriptions, redirects, sitemap, structured data and an audit of every page.">
        <button type="button" className="adm-btn adm-btn-plain" onClick={audit.reload} disabled={audit.loading}>
          <RefreshCw className={cn('size-4', audit.loading && 'animate-spin')} /> Run audit
        </button>
      </PageTitle>

      <nav aria-label="SEO sections" className="-mx-1 mb-6 flex gap-1 overflow-x-auto px-1 pb-1">
        {TABS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => go(key)}
            aria-current={tab === key ? 'page' : undefined}
            className={cn('shrink-0 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors', tab === key ? 'bg-ink text-white' : 'bg-white text-body ring-1 ring-inset ring-line hover:text-ink')}
          >
            {label}
          </button>
        ))}
      </nav>

      {body}
    </>
  );
}