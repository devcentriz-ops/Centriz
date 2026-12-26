'use client';

import { PageTitle } from '@/components/admin/ui';
import { FieldList } from '@/components/admin/FieldRenderer';
import { SaveBar, SettingsGate, useSettings } from '@/components/admin/SettingsForm';

const LINK_HINT = 'A page path (/contact), a section (/#packages), a full URL, or "whatsapp:Your message".';
const link = [
  { name: 'label', label: 'Label', type: 'text', width: 'half' },
  { name: 'href', label: 'Link', type: 'text', width: 'half', placeholder: '/page-address' },
];

const HEADER_FIELDS = [
  {
    name: 'nav',
    label: 'Main menu',
    type: 'list',
    itemLabel: 'label',
    addLabel: 'Add menu item',
    hint: 'Give an item dropdown links to turn it into a dropdown. If those links have their own links, it opens as a wide menu with columns.',
    fields: [
      ...link,
      {
        name: 'children',
        label: 'Dropdown (optional)',
        type: 'list',
        itemLabel: 'label',
        addLabel: 'Add dropdown link or column',
        fields: [
          ...link,
          { name: 'children', label: 'Links in this column (optional)', type: 'list', itemLabel: 'label', addLabel: 'Add link', fields: link },
        ],
      },
    ],
  },
  { name: 'ctaLabel', label: 'Header button text', type: 'text', width: 'half' },
  { name: 'ctaHref', label: 'Header button link', type: 'text', width: 'half', hint: LINK_HINT },
  { name: 'showTopbar', label: 'Show the top bar with email, phone and WhatsApp (desktop only)', type: 'toggle' },
  { name: 'topbarLinkLabel', label: 'Top bar link text', type: 'text', width: 'half' },
  { name: 'topbarLinkHref', label: 'Top bar link', type: 'text', width: 'half' },
];

const FOOTER_FIELDS = [
  { name: 'about', label: 'Short description under the logo', type: 'textarea', rows: 2 },
  {
    name: 'columns',
    label: 'Link columns',
    type: 'list',
    itemLabel: 'title',
    addLabel: 'Add column',
    fields: [
      { name: 'title', label: 'Column title', type: 'text' },
      { name: 'links', label: 'Links', type: 'list', itemLabel: 'label', addLabel: 'Add link', fields: link },
    ],
  },
  { name: 'bottomLinks', label: 'Bottom bar links', type: 'list', itemLabel: 'label', addLabel: 'Add link', fields: link },
  { name: 'copyright', label: 'Copyright line', type: 'text', hint: 'The © symbol and the current year are added automatically.' },
];

export default function MenusPage() {
  const state = useSettings();
  const { settings, setSection, dirty, busy, save, reset } = state;

  return (
    <>
      <PageTitle title="Menus" text="The navigation at the top of every page and the links in the footer.">
        <SaveBar dirty={dirty} busy={busy} onSave={() => save('Menus saved')} onReset={reset} />
      </PageTitle>
      <SettingsGate state={state}>
        {settings && (
          <div className="grid gap-6 xl:grid-cols-2">
            <section className="adm-card p-5 sm:p-6">
              <h2 className="mb-5 font-sans text-base font-semibold tracking-normal" style={{ fontStretch: '100%' }}>Header</h2>
              <FieldList fields={HEADER_FIELDS} value={settings.header} onChange={(v) => setSection('header', v)} idPrefix="header" />
            </section>
            <section className="adm-card p-5 sm:p-6">
              <h2 className="mb-5 font-sans text-base font-semibold tracking-normal" style={{ fontStretch: '100%' }}>Footer</h2>
              <FieldList fields={FOOTER_FIELDS} value={settings.footer} onChange={(v) => setSection('footer', v)} idPrefix="footer" />
            </section>
          </div>
        )}
      </SettingsGate>
    </>
  );
}
