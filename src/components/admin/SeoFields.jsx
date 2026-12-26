'use client';

import { Field, Toggle } from '@/components/admin/ui';
import { ImageField } from '@/components/admin/MediaPicker';
import { DESC_MAX, DESC_MIN, PAGE_SCHEMA_TYPES, POST_SCHEMA_TYPES, TITLE_MAX, TITLE_MIN } from '@/lib/seo-shared';
import { cn } from '@/lib/utils';

// Length bar: grey when empty, amber when short, green in range, red when too long.
function Meter({ length, min, max }) {
  const tone = length === 0 ? 'bg-[#cfd4e4]' : length > max ? 'bg-rose-500' : length < min ? 'bg-amber-500' : 'bg-emerald-500';
  return (
    <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-[#e6e9f3]">
      <div className={cn('h-full rounded-full transition-all', tone)} style={{ width: `${Math.min(100, (length / max) * 100)}%` }} />
    </div>
  );
}

function Check({ ok, children }) {
  return (
    <li className={cn('flex items-center gap-2', ok ? 'text-emerald-700' : 'text-muted')}>
      <span className={cn('inline-block size-2 shrink-0 rounded-full', ok ? 'bg-emerald-500' : 'bg-[#cfd4e4]')} />
      {children}
    </li>
  );
}

function Group({ title, children }) {
  return (
    <details className="rounded-lg border border-line bg-white">
      <summary className="cursor-pointer select-none px-3.5 py-2.5 text-sm font-semibold text-ink">{title}</summary>
      <div className="grid gap-4 border-t border-line p-3.5">{children}</div>
    </details>
  );
}

/**
 * The SEO panel used by the page editor, the post editor and Admin → SEO → On-page SEO.
 *   kind  'page' | 'post' limits the schema choices; leave it out to offer both.
 */
export function SeoFields({ value = {}, onChange, fallbackTitle = '', fallbackDescription = '', url = '', kind }) {
  const set = (patch) => onChange({ ...value, ...patch });
  const title = value.title || fallbackTitle;
  const description = value.description || fallbackDescription;
  const keyword = (value.focusKeyword || '').trim().toLowerCase();
  const has = (text) => Boolean(keyword) && String(text || '').toLowerCase().includes(keyword);
  const schemaTypes = kind === 'post' ? POST_SCHEMA_TYPES : kind === 'page' ? PAGE_SCHEMA_TYPES : [...PAGE_SCHEMA_TYPES, ...POST_SCHEMA_TYPES];

  return (
    <div className="grid gap-4">
      {/* How the result looks in Google */}
      <div className="rounded-lg border border-line bg-white p-3.5">
        <p className="truncate text-xs text-emerald-800">{url}</p>
        <p className="mt-0.5 line-clamp-1 text-[1.05rem] leading-snug text-[#1a0dab]">{title || 'Page title'}</p>
        <p className="mt-0.5 line-clamp-2 text-[0.82rem] leading-snug text-[#4d5156]">{description || 'Add a description so people know what this page offers before they click.'}</p>
      </div>

      <Field label="SEO title" hint={`${(value.title || '').length}/${TITLE_MAX} characters. Leave empty to use the title template.`} htmlFor="seo-title">
        <input id="seo-title" className="adm-input" value={value.title || ''} onChange={(e) => set({ title: e.target.value })} placeholder={fallbackTitle} />
        <Meter length={(value.title || '').length} min={TITLE_MIN} max={TITLE_MAX} />
      </Field>

      <Field label="Meta description" hint={`${(value.description || '').length}/${DESC_MAX} characters.`} htmlFor="seo-description">
        <textarea id="seo-description" rows={3} className="adm-input" value={value.description || ''} onChange={(e) => set({ description: e.target.value })} placeholder={fallbackDescription} />
        <Meter length={(value.description || '').length} min={DESC_MIN} max={DESC_MAX} />
      </Field>

      <Field label="Focus keyword" hint="The one search phrase this page should rank for." htmlFor="seo-keyword">
        <input id="seo-keyword" className="adm-input" value={value.focusKeyword || ''} onChange={(e) => set({ focusKeyword: e.target.value })} placeholder="e.g. mainland company formation dubai" />
        {keyword && (
          <ul className="mt-2 grid gap-1 text-xs">
            <Check ok={has(title)}>In the SEO title</Check>
            <Check ok={has(description)}>In the meta description</Check>
            <Check ok={has(String(url).replace(/-/g, ' '))}>In the web address</Check>
          </ul>
        )}
      </Field>

      <Field label="Secondary keywords" hint="Supporting phrases, separated by commas." htmlFor="seo-keywords">
        <input id="seo-keywords" className="adm-input" value={value.keywords || ''} onChange={(e) => set({ keywords: e.target.value })} placeholder="business setup dubai, llc formation" />
      </Field>

      <Group title="Social sharing (Open Graph and Twitter)">
        <Field label="Sharing title" hint="Leave empty to use the SEO title." htmlFor="seo-og-title">
          <input id="seo-og-title" className="adm-input" value={value.ogTitle || ''} onChange={(e) => set({ ogTitle: e.target.value })} placeholder={title} />
        </Field>
        <Field label="Sharing description" hint="Leave empty to use the meta description." htmlFor="seo-og-description">
          <textarea id="seo-og-description" rows={2} className="adm-input" value={value.ogDescription || ''} onChange={(e) => set({ ogDescription: e.target.value })} placeholder={description} />
        </Field>
        <Field label="Sharing image" hint="Shown on WhatsApp, LinkedIn, Facebook and X. 1200 × 630 works best.">
          <ImageField value={value.image || ''} onChange={(image) => set({ image })} />
        </Field>
        <Field label="Twitter / X card" htmlFor="seo-twitter-card">
          <select id="seo-twitter-card" className="adm-input" value={value.twitterCard || 'summary_large_image'} onChange={(e) => set({ twitterCard: e.target.value })}>
            <option value="summary_large_image">Large image</option>
            <option value="summary">Small square image</option>
          </select>
        </Field>
      </Group>

      <Group title="Advanced: canonical, robots, schema">
        <Field label="Canonical URL" hint="Only set this when the page duplicates another one. Empty means the page's own address." htmlFor="seo-canonical">
          <input id="seo-canonical" className="adm-input" value={value.canonical || ''} onChange={(e) => set({ canonical: e.target.value })} placeholder={url || '/page-address'} />
        </Field>
        <Field label="Schema type" hint="The kind of structured data added for Google." htmlFor="seo-schema">
          <select id="seo-schema" className="adm-input" value={value.schemaType || ''} onChange={(e) => set({ schemaType: e.target.value })}>
            <option value="">Automatic</option>
            {schemaTypes.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </Field>
        <Toggle id="seo-noindex" label="Hide from search engines (noindex)" hint="Also leaves the page out of the sitemap." checked={value.noindex} onChange={(noindex) => set({ noindex })} />
        <Toggle id="seo-nofollow" label="Do not follow links on this page (nofollow)" checked={value.nofollow} onChange={(nofollow) => set({ nofollow })} />
      </Group>
    </div>
  );
}
