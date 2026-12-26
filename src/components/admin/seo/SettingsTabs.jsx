'use client';

import { CircleAlert, CircleCheck, ExternalLink } from 'lucide-react';
import { useUser } from '@/components/admin/ui';
import { FieldList } from '@/components/admin/FieldRenderer';
import { SaveBar, SettingsGate, useSettings } from '@/components/admin/SettingsForm';
import { ORG_SCHEMA_TYPES, POST_SCHEMA_TYPES, organisationSchema } from '@/lib/seo-shared';
import { siteUrl } from '@/lib/utils';

const H2 = ({ children }) => (
  <h2 className="font-sans text-base font-semibold tracking-normal text-ink" style={{ fontStretch: '100%' }}>{children}</h2>
);
const options = (list) => list.map((value) => ({ value, label: value }));

/** Site settings are saved by administrators only; editors can read them. */
export const useCanSaveSettings = () => useUser().role === 'admin';

/** SEO fields from the site settings. Read-only for editors. */
export function SeoSettingsFields({ fields, state, idPrefix }) {
  const canSave = useCanSaveSettings();
  return (
    <fieldset disabled={!canSave} className="min-w-0">
      {!canSave && <p className="mb-4 rounded-lg bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900">Only administrators can change these settings.</p>}
      <FieldList fields={fields} value={state.settings.seo} onChange={(v) => state.setSection('seo', v)} idPrefix={idPrefix} />
    </fieldset>
  );
}

/** A card that edits some of the SEO settings. `aside` receives the unsaved settings for live previews. */
function SeoForm({ title, intro, fields, saved, aside }) {
  const state = useSettings();
  const canSave = useCanSaveSettings();
  const { settings, dirty, busy, save, reset } = state;
  return (
    <SettingsGate state={state}>
      {settings && (
        <div className={aside ? 'grid gap-4 xl:grid-cols-2' : 'max-w-3xl'}>
          <section className="adm-card min-w-0 p-5 sm:p-6">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 max-w-xl">
                <H2>{title}</H2>
                <p className="mt-1 text-sm text-body">{intro}</p>
              </div>
              {canSave && <SaveBar dirty={dirty} busy={busy} onSave={() => save(saved)} onReset={reset} />}
            </div>
            <SeoSettingsFields fields={fields} state={state} idPrefix="seo-set" />
          </section>
          {aside && aside(settings)}
        </div>
      )}
    </SettingsGate>
  );
}

/* ----------------------------------------------------------- Global settings */

const GLOBAL_FIELDS = [
  { name: 'defaultTitle', label: 'Home page title', type: 'text' },
  { name: 'titleSuffix', label: 'Site name used in titles', type: 'text', hint: 'This replaces %site% in the templates below.' },
  { name: 'pageTitleTemplate', label: 'Title template for pages', type: 'text', width: 'half', placeholder: '%title% | %site%' },
  { name: 'postTitleTemplate', label: 'Title template for blog posts', type: 'text', width: 'half', placeholder: '%title% | %site%', hint: '%title% is the page or post title. A page with its own SEO title ignores the template.' },
  { name: 'description', label: 'Default meta description', type: 'textarea', rows: 3, hint: 'Used when a page has no description of its own.' },
  { name: 'ogImage', label: 'Default sharing image', type: 'image', hint: 'Used when a page has no sharing image. 1200 × 630 works best.' },
  { name: 'twitterHandle', label: 'X (Twitter) username', type: 'text', width: 'half', placeholder: 'centrizuae' },
  { name: 'noindexSite', label: 'Block search engines from the whole site', type: 'toggle', hint: 'For a staging copy only. Adds noindex to every page, empties the sitemap and closes robots.txt.' },
];

export function GlobalTab() {
  return <SeoForm title="Global SEO settings" intro="Defaults that apply to every page unless the page sets its own." fields={GLOBAL_FIELDS} saved="SEO settings saved" />;
}

/* ------------------------------------------------------------ Schema manager */

const SCHEMA_FIELDS = [
  { name: 'schemaOrgType', label: 'Organisation type', type: 'select', width: 'half', options: options(ORG_SCHEMA_TYPES), hint: 'Describes the business to Google.' },
  { name: 'schemaOpeningHours', label: 'Opening hours', type: 'text', width: 'half', placeholder: 'Mo-Sa 09:00-18:00', hint: 'In schema.org format.' },
  { name: 'defaultPostSchema', label: 'Schema for blog posts', type: 'select', width: 'half', options: options(POST_SCHEMA_TYPES), hint: 'A post can override this in its own SEO panel.' },
  { name: 'schemaBreadcrumbs', label: 'Breadcrumb schema on every page', type: 'toggle', hint: 'Lets Google show "Home › Blog › Article" above the result.' },
  { name: 'schemaWebsite', label: 'Website schema', type: 'toggle', hint: 'Tells Google the official name of the site.' },
];

export function SchemaTab() {
  return (
    <SeoForm
      title="Schema manager"
      intro="Structured data added to the site automatically. Name, logo, address, phone and social profiles come from Settings."
      fields={SCHEMA_FIELDS}
      saved="Schema settings saved"
      aside={(settings) => (
        <section className="adm-card min-w-0 p-5 sm:p-6">
          <H2>What is added, and where</H2>
          <ul className="mt-3 grid gap-2 text-sm text-body">
            <li><span className="font-semibold text-ink">{settings.seo.schemaOrgType}</span> on every page</li>
            <li><span className="font-semibold text-ink">{settings.seo.defaultPostSchema}</span> on blog posts (Article and NewsArticle can be chosen per post)</li>
            <li><span className="font-semibold text-ink">WebPage, AboutPage, ContactPage, Service</span> on pages, chosen in each page's SEO panel</li>
            <li><span className="font-semibold text-ink">FAQPage</span> wherever a FAQ section is used</li>
            {settings.seo.schemaBreadcrumbs && <li><span className="font-semibold text-ink">BreadcrumbList</span> on every inner page and post</li>}
          </ul>
          <p className="mb-2 mt-5 text-xs font-semibold text-ink">Organisation data sent to Google</p>
          <pre className="max-h-80 overflow-auto rounded-lg bg-ink p-4 text-xs leading-relaxed text-white/85">{JSON.stringify(organisationSchema(settings, siteUrl()), null, 2)}</pre>
          <a href="https://search.google.com/test/rich-results" target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-royal hover:underline">
            Test a page in Google's Rich Results Test <ExternalLink className="size-3.5" />
          </a>
        </section>
      )}
    />
  );
}

/* ------------------------------------------------------------- SEO analytics */

const ANALYTICS_FIELDS = [
  { name: 'googleVerification', label: 'Google Search Console verification code', type: 'text', hint: 'In Search Console choose the "HTML tag" method and paste only the content value.' },
  { name: 'bingVerification', label: 'Bing Webmaster verification code', type: 'text' },
  { name: 'gaId', label: 'Google Analytics 4 ID', type: 'text', width: 'half', placeholder: 'G-XXXXXXXXXX' },
  { name: 'gtmId', label: 'Google Tag Manager ID', type: 'text', width: 'half', placeholder: 'GTM-XXXXXXX' },
  { name: 'lookerUrl', label: 'Looker Studio report (embed address)', type: 'text', placeholder: 'https://lookerstudio.google.com/embed/reporting/…', hint: 'Build a free Looker Studio report from Search Console and GA4, choose File → Embed report, and paste the address here to see it on this screen.' },
];

function Status({ ok, label, detail, href }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
      <span className="min-w-0">
        <span className="block text-[0.95rem] text-ink">{label}</span>
        <span className="block truncate text-xs text-muted">{detail}</span>
      </span>
      <span className="flex shrink-0 items-center gap-3">
        <span className={`inline-flex items-center gap-1.5 text-sm font-semibold ${ok ? 'text-emerald-600' : 'text-amber-700'}`}>
          {ok ? <CircleCheck className="size-4" /> : <CircleAlert className="size-4" />}
          {ok ? 'Connected' : 'Not connected'}
        </span>
        <a href={href} target="_blank" rel="noopener noreferrer" className="adm-btn adm-btn-plain !min-h-9 !text-[0.82rem]">Open <ExternalLink className="size-3.5" /></a>
      </span>
    </li>
  );
}

export function AnalyticsTab() {
  return (
    <SeoForm
      title="SEO analytics"
      intro="Connect Google Search Console and Google Analytics 4. Search data stays in your Google account; embed a report to read it here."
      fields={ANALYTICS_FIELDS}
      saved="Analytics settings saved"
      aside={(settings) => {
        const { seo } = settings;
        return (
          <section className="adm-card min-w-0 p-5 sm:p-6">
            <H2>Connections</H2>
            <ul className="mt-2 divide-y divide-line">
              <Status ok={Boolean(seo.googleVerification)} label="Google Search Console" detail={seo.googleVerification ? 'Verification tag is on the site' : 'Add the verification code, then submit /sitemap.xml'} href={`https://search.google.com/search-console?resource_id=${encodeURIComponent(`${siteUrl()}/`)}`} />
              <Status ok={Boolean(seo.gaId || seo.gtmId)} label="Google Analytics 4" detail={seo.gaId || seo.gtmId || 'Add a GA4 or Tag Manager ID'} href="https://analytics.google.com/" />
              <Status ok={Boolean(seo.bingVerification)} label="Bing Webmaster Tools" detail={seo.bingVerification ? 'Verification tag is on the site' : 'Optional'} href="https://www.bing.com/webmasters" />
            </ul>
            {seo.lookerUrl ? (
              <iframe src={seo.lookerUrl} title="Search and traffic report" className="mt-5 h-[34rem] w-full rounded-lg border border-line" allowFullScreen />
            ) : (
              <p className="mt-5 rounded-lg border border-dashed border-[#cfd4e4] px-4 py-6 text-center text-sm text-body">
                Clicks, impressions and visitor numbers appear here once a Looker Studio report address is saved.
              </p>
            )}
          </section>
        );
      }}
    />
  );
}