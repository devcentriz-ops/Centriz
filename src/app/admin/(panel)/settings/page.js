'use client';

import { useState } from 'react';
import { PageTitle } from '@/components/admin/ui';
import { FieldList } from '@/components/admin/FieldRenderer';
import { SaveBar, SettingsGate, useSettings } from '@/components/admin/SettingsForm';
import { cn } from '@/lib/utils';

const TABS = [
  {
    key: 'general',
    label: 'General',
    intro: 'Your name and logo as they appear across the website.',
    fields: [
      { name: 'siteName', label: 'Short name', type: 'text', width: 'half', hint: 'Used as the wordmark when no logo is uploaded.' },
      { name: 'legalName', label: 'Full company name', type: 'text', width: 'half' },
      { name: 'tagline', label: 'Tagline under the wordmark', type: 'text' },
      { name: 'logo', label: 'Logo for light backgrounds (header)', type: 'image', hint: 'A transparent PNG or SVG, about 320 px wide.' },
      { name: 'logoLight', label: 'Logo for dark backgrounds (footer)', type: 'image', hint: 'Optional. A white or light version of the logo.' },
      { name: 'favicon', label: 'Browser tab icon', type: 'image', hint: 'A square PNG, SVG or ICO.' },
    ],
  },
  {
    key: 'contact',
    label: 'Contact details',
    intro: 'Shown in the header, footer, contact sections and the WhatsApp buttons.',
    fields: [
      { name: 'phone', label: 'Main phone', type: 'text', width: 'half', placeholder: '+971 52 000 0000' },
      { name: 'phone2', label: 'Second phone', type: 'text', width: 'half' },
      { name: 'whatsapp', label: 'WhatsApp number', type: 'text', width: 'half', placeholder: '971520000000', hint: 'Digits only, with the country code and no + sign.' },
      { name: 'email', label: 'Email', type: 'text', width: 'half' },
      { name: 'address', label: 'Main address', type: 'text' },
      { name: 'hours', label: 'Opening hours', type: 'text', placeholder: 'Monday to Saturday, 9am to 6pm' },
      { name: 'mapEmbed', label: 'Google Maps embed address', type: 'text', hint: 'In Google Maps choose Share → Embed a map and paste the https:// address from inside src="…".' },
      {
        name: 'offices',
        label: 'Offices',
        type: 'list',
        itemLabel: 'name',
        addLabel: 'Add office',
        fields: [
          { name: 'name', label: 'Name', type: 'text', width: 'half' },
          { name: 'phone', label: 'Phone', type: 'text', width: 'half' },
          { name: 'address', label: 'Address', type: 'text' },
        ],
      },
    ],
  },
  {
    key: 'social',
    label: 'Social media',
    intro: 'Full profile addresses. Leave one empty to hide its icon.',
    fields: [
      { name: 'facebook', label: 'Facebook', type: 'text', placeholder: 'https://www.facebook.com/…' },
      { name: 'instagram', label: 'Instagram', type: 'text', placeholder: 'https://www.instagram.com/…' },
      { name: 'x', label: 'X (Twitter)', type: 'text', placeholder: 'https://x.com/…' },
      { name: 'linkedin', label: 'LinkedIn', type: 'text', placeholder: 'https://www.linkedin.com/company/…' },
      { name: 'youtube', label: 'YouTube', type: 'text', placeholder: 'https://www.youtube.com/@…' },
    ],
  },
  {
    key: 'seo',
    label: 'SEO and tracking',
    intro: 'Defaults for search engines, and your analytics tags. Each page can override its own title and description.',
    fields: [
      { name: 'defaultTitle', label: 'Home page title', type: 'text' },
      { name: 'titleSuffix', label: 'Added after other page titles', type: 'text', hint: 'For example “About us | Centriz Corporate Services”.' },
      { name: 'description', label: 'Default description', type: 'textarea', rows: 3 },
      { name: 'ogImage', label: 'Default sharing image', type: 'image', hint: 'Used when a page has no sharing image of its own. 1200 × 630 works best.' },
      { name: 'gtmId', label: 'Google Tag Manager ID', type: 'text', width: 'half', placeholder: 'GTM-XXXXXXX' },
      { name: 'gaId', label: 'Google Analytics 4 ID', type: 'text', width: 'half', placeholder: 'G-XXXXXXXXXX' },
      { name: 'googleVerification', label: 'Google Search Console verification code', type: 'text' },
    ],
  },
  {
    key: 'widgets',
    label: 'Chat and call-back',
    intro: 'The floating WhatsApp button and the call-back card that slides in for new visitors.',
    fields: [
      { name: 'whatsappButton', label: 'Show the floating WhatsApp button', type: 'toggle' },
      { name: 'whatsappMessage', label: 'Message that opens in WhatsApp', type: 'textarea', rows: 2 },
      { name: 'callbackCard', label: 'Show the call-back card', type: 'toggle', hint: 'Each visitor sees it once, until they close it or send their number.' },
      { name: 'callbackDelay', label: 'Seconds before it appears', type: 'number', width: 'half' },
      { name: 'callbackHeading', label: 'Card heading', type: 'text', width: 'half' },
      { name: 'callbackText', label: 'Card text', type: 'text' },
    ],
  },
  {
    key: 'leads',
    label: 'Enquiry emails',
    intro: 'Every enquiry is saved in the dashboard. To also receive an email for each one, add SMTP details to the server environment (see the README).',
    fields: [{ name: 'notifyEmail', label: 'Send notifications to', type: 'text', placeholder: 'Leave empty to use the contact email' }],
  },
];

export default function SettingsPage() {
  const state = useSettings();
  const { settings, setSection, dirty, busy, save, reset } = state;
  const [tab, setTab] = useState('general');
  const current = TABS.find((t) => t.key === tab);

  return (
    <>
      <PageTitle title="Settings" text="Company details, contact information, SEO defaults and tracking.">
        <SaveBar dirty={dirty} busy={busy} onSave={() => save()} onReset={reset} />
      </PageTitle>
      <SettingsGate state={state}>
        {settings && (
          <div className="grid gap-6 lg:grid-cols-[14rem_minmax(0,1fr)]">
            <nav aria-label="Settings sections" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
              {TABS.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTab(t.key)}
                  aria-current={tab === t.key ? 'page' : undefined}
                  className={cn('shrink-0 rounded-lg px-3.5 py-2.5 text-left text-sm font-semibold transition-colors', tab === t.key ? 'bg-ink text-white' : 'text-body hover:bg-white hover:text-ink')}
                >
                  {t.label}
                </button>
              ))}
            </nav>
            <section className="adm-card max-w-3xl p-5 sm:p-6">
              <h2 className="font-sans text-base font-semibold tracking-normal" style={{ fontStretch: '100%' }}>{current.label}</h2>
              <p className="mb-6 mt-1 text-sm text-body">{current.intro}</p>
              <FieldList key={current.key} fields={current.fields} value={settings[current.key]} onChange={(v) => setSection(current.key, v)} idPrefix={current.key} />
            </section>
          </div>
        )}
      </SettingsGate>
    </>
  );
}
