'use client';

import { useState } from 'react';
import { ArrowRight, ExternalLink, Pencil, Trash2 } from 'lucide-react';
import { api, ErrorNote, Field, Loading, Toggle, useConfirm, useLoad, useToast } from '@/components/admin/ui';
import { SaveBar, SettingsGate, useSettings } from '@/components/admin/SettingsForm';
import { SeoSettingsFields, useCanSaveSettings } from '@/components/admin/seo/SettingsTabs';
import { defaultRobotsTxt } from '@/lib/seo-shared';
import { cn, formatDateTime } from '@/lib/utils';

const H2 = ({ children }) => (
  <h2 className="font-sans text-base font-semibold tracking-normal text-ink" style={{ fontStretch: '100%' }}>{children}</h2>
);
const BLANK = { from: '', to: '', type: 301, note: '', active: true };

const CRAWL_FIELDS = [
  { name: 'robotsTxt', label: 'robots.txt rules', type: 'textarea', rows: 8, mono: true, placeholder: defaultRobotsTxt(), hint: 'Leave empty to use the default rules shown in grey. The Sitemap line is added automatically.' },
  { name: 'forceHttps', label: 'Redirect http:// visitors to https://', type: 'toggle', hint: 'Turn on once the site runs on its own domain with an SSL certificate. Takes up to 30 seconds to apply.' },
];

/** robots.txt editor and the HTTPS switch (saved with the site settings). */
function CrawlSettings() {
  const state = useSettings();
  const canSave = useCanSaveSettings();
  const { settings, dirty, busy, save, reset } = state;
  return (
    <section className="adm-card p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <H2>Sitemap, robots.txt and HTTPS</H2>
          <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-body">
            <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-royal hover:underline">sitemap.xml <ExternalLink className="size-3.5" /></a>
            <a href="/robots.txt" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-royal hover:underline">robots.txt <ExternalLink className="size-3.5" /></a>
            <span className="text-muted">The sitemap updates by itself whenever a page is published, hidden or deleted.</span>
          </p>
        </div>
        {canSave && <SaveBar dirty={dirty} busy={busy} onSave={() => save('Crawl settings saved')} onReset={reset} />}
      </div>
      <SettingsGate state={state}>{settings && <SeoSettingsFields fields={CRAWL_FIELDS} state={state} idPrefix="crawl" />}</SettingsGate>
    </section>
  );
}

/** Technical SEO: crawl settings, 301 / 302 redirects and the 404 log. */
export function Technical() {
  const toast = useToast();
  const confirm = useConfirm();
  const redirects = useLoad('/api/admin/redirects');
  const misses = useLoad('/api/admin/seo/not-found');
  const [form, setForm] = useState(BLANK);
  const [busy, setBusy] = useState(false);
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  async function saveRedirect(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const { _id, ...body } = form;
      await api(_id ? `/api/admin/redirects/${_id}` : '/api/admin/redirects', { method: _id ? 'PUT' : 'POST', body });
      toast(_id ? 'Redirect updated' : 'Redirect added');
      setForm(BLANK);
      redirects.reload();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  async function toggle(rule) {
    try {
      await api(`/api/admin/redirects/${rule._id}`, { method: 'PUT', body: { ...rule, active: !rule.active } });
      redirects.reload();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function removeRedirect(rule) {
    if (!(await confirm({ title: 'Delete this redirect?', message: `${rule.from} will stop redirecting to ${rule.to}.`, confirmLabel: 'Delete redirect' }))) return;
    try {
      await api(`/api/admin/redirects/${rule._id}`, { method: 'DELETE' });
      toast('Redirect deleted');
      redirects.reload();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function clearMisses(id) {
    try {
      await api(`/api/admin/seo/not-found${id ? `?id=${id}` : ''}`, { method: 'DELETE' });
      misses.reload();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  const rules = redirects.data?.items || [];
  const notFound = misses.data?.items || [];

  return (
    <div className="grid gap-4">
      <CrawlSettings />

      <section className="adm-card p-5 sm:p-6">
        <H2>Redirects</H2>
        <p className="mt-1 text-sm text-body">Send an old address to a new one. Use 301 when the move is permanent (it passes ranking to the new page) and 302 for a temporary move.</p>

        <form onSubmit={saveRedirect} id="redirect-form" className="mt-5 grid gap-3 rounded-xl bg-[#f8f9fd] p-4 lg:grid-cols-[1fr_1fr_11rem_auto] lg:items-end">
          <Field label="Old address" htmlFor="redirect-from">
            <input id="redirect-from" className="adm-input" required placeholder="/old-page" value={form.from} onChange={(e) => set({ from: e.target.value })} />
          </Field>
          <Field label="New address" htmlFor="redirect-to">
            <input id="redirect-to" className="adm-input" required placeholder="/new-page or https://…" value={form.to} onChange={(e) => set({ to: e.target.value })} />
          </Field>
          <Field label="Type" htmlFor="redirect-type">
            <select id="redirect-type" className="adm-input" value={form.type} onChange={(e) => set({ type: Number(e.target.value) })}>
              <option value={301}>301 Permanent</option>
              <option value={302}>302 Temporary</option>
            </select>
          </Field>
          <div className="flex gap-2">
            <button type="submit" className="adm-btn adm-btn-primary" disabled={busy}>{form._id ? 'Save redirect' : 'Add redirect'}</button>
            {form._id && <button type="button" className="adm-btn adm-btn-plain" onClick={() => setForm(BLANK)}>Cancel</button>}
          </div>
        </form>

        <div className="mt-4">
          {redirects.loading && !redirects.data ? (
            <Loading />
          ) : redirects.error ? (
            <ErrorNote message={redirects.error} onRetry={redirects.reload} />
          ) : rules.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[#cfd4e4] px-4 py-8 text-center text-sm text-body">No redirects yet. Add one above when you rename or remove a page.</p>
          ) : (
            <ul className="divide-y divide-line rounded-xl border border-line">
              {rules.map((rule) => (
                <li key={rule._id} className={cn('flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:gap-4', !rule.active && 'opacity-60')}>
                  <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                    <span className="truncate font-semibold text-ink">{rule.from}</span>
                    <ArrowRight className="size-4 shrink-0 text-muted" aria-hidden="true" />
                    <span className="truncate text-body">{rule.to}</span>
                  </span>
                  <span className="flex items-center justify-between gap-3 sm:justify-end">
                    <span className="flex items-center gap-3 text-xs text-muted">
                      <span className={cn('rounded-full px-2.5 py-0.5 font-semibold ring-1 ring-inset', rule.type === 301 ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' : 'bg-amber-50 text-amber-800 ring-amber-600/25')}>{rule.type}</span>
                      <span className="tabular-nums">{rule.hits} hit{rule.hits === 1 ? '' : 's'}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Toggle id={`redirect-on-${rule._id}`} label={<span className="sr-only">Active</span>} checked={rule.active} onChange={() => toggle(rule)} />
                      <button type="button" className="adm-btn adm-btn-quiet adm-btn-icon" onClick={() => setForm({ _id: rule._id, from: rule.from, to: rule.to, type: rule.type, note: rule.note || '', active: rule.active })} aria-label="Edit redirect" title="Edit"><Pencil className="size-4" /></button>
                      <button type="button" className="adm-btn adm-btn-quiet adm-btn-icon hover:!bg-rose-50 hover:!text-rose-700" onClick={() => removeRedirect(rule)} aria-label="Delete redirect" title="Delete"><Trash2 className="size-4" /></button>
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="adm-card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <H2>404 errors (broken links)</H2>
            <p className="mt-1 text-sm text-body">Addresses visitors or search engines asked for that do not exist. Redirect the ones that should lead somewhere.</p>
          </div>
          {notFound.length > 0 && <button type="button" className="adm-btn adm-btn-plain" onClick={() => clearMisses()}>Clear the log</button>}
        </div>
        <div className="mt-4">
          {misses.loading && !misses.data ? (
            <Loading />
          ) : misses.error ? (
            <ErrorNote message={misses.error} onRetry={misses.reload} />
          ) : notFound.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[#cfd4e4] px-4 py-8 text-center text-sm text-body">No missing pages have been requested.</p>
          ) : (
            <ul className="divide-y divide-line rounded-xl border border-line">
              {notFound.map((miss) => (
                <li key={miss._id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:gap-4">
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="block truncate font-semibold text-ink">{miss.path}</span>
                    <span className="block truncate text-xs text-muted">
                      {miss.hits} visit{miss.hits === 1 ? '' : 's'}, last on {formatDateTime(miss.lastHitAt)}
                      {miss.referrer ? `, linked from ${miss.referrer}` : ''}
                    </span>
                  </span>
                  <span className="flex gap-1">
                    <button
                      type="button"
                      className="adm-btn adm-btn-plain !min-h-9 !text-[0.82rem]"
                      onClick={() => {
                        setForm({ ...BLANK, from: miss.path });
                        document.getElementById('redirect-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        document.getElementById('redirect-to')?.focus({ preventScroll: true });
                      }}
                    >
                      Redirect
                    </button>
                    <button type="button" className="adm-btn adm-btn-quiet adm-btn-icon !min-h-9" onClick={() => clearMisses(miss._id)} aria-label="Remove from the log" title="Remove"><Trash2 className="size-4" /></button>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}