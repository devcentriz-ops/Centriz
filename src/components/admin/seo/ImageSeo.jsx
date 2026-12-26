'use client';

import { useEffect, useState } from 'react';
import { CircleCheck, Image as ImageIcon } from 'lucide-react';
import { api, EmptyState, ErrorNote, Loading, useToast } from '@/components/admin/ui';
import { cn } from '@/lib/utils';

const size = (bytes) => (bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

/** One image: ALT text and title are saved as soon as you leave the field. */
function Row({ item, onSaved }) {
  const toast = useToast();
  const [alt, setAlt] = useState(item.alt || '');
  const [title, setTitle] = useState(item.title || '');
  const [saved, setSaved] = useState(false);

  async function save() {
    if (alt === (item.alt || '') && title === (item.title || '')) return;
    try {
      const d = await api(`/api/admin/media/${item._id}`, { method: 'PATCH', body: { alt, title } });
      onSaved(d.item);
      setSaved(true);
      setTimeout(() => setSaved(false), 1600);
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  return (
    <li className="grid gap-3 px-4 py-3.5 sm:grid-cols-[5rem_minmax(0,11rem)_1fr_1fr] sm:items-center sm:gap-4 sm:px-5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={item.url} alt="" loading="lazy" className="size-20 rounded-lg border border-line bg-[#f4f5fa] object-contain" />
      <div className="min-w-0 text-sm">
        <p className="truncate font-semibold text-ink" title={item.filename}>{item.filename}</p>
        <p className="text-xs text-muted">
          {size(item.size)}
          {item.width ? `, ${item.width} × ${item.height}` : ''}
        </p>
        {saved && <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-emerald-600"><CircleCheck className="size-3.5" /> Saved</p>}
      </div>
      <label className="block text-xs font-semibold text-ink">
        ALT text
        <input className={cn('adm-input mt-1 font-normal', !alt && '!border-amber-400')} value={alt} placeholder="Describe what the image shows" onChange={(e) => setAlt(e.target.value)} onBlur={save} />
      </label>
      <label className="block text-xs font-semibold text-ink">
        Image title
        <input className="adm-input mt-1 font-normal" value={title} placeholder="Optional tooltip text" onChange={(e) => setTitle(e.target.value)} onBlur={save} />
      </label>
    </li>
  );
}

/** Image SEO: ALT text and titles for every image in the media library. */
export function ImageSeo() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [onlyMissing, setOnlyMissing] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const all = [];
        for (let page = 1, pages = 1; page <= pages && page <= 20; page += 1) {
          const d = await api(`/api/admin/media?page=${page}`);
          all.push(...d.items);
          pages = d.pages;
        }
        setItems(all);
      } catch (err) {
        setError(err.message);
      }
    })();
  }, []);

  if (error) return <ErrorNote message={error} />;
  if (!items) return <Loading />;
  if (items.length === 0) return <EmptyState icon={ImageIcon} title="No images yet" text="Upload images in the Media library, then describe them here." />;

  const missing = items.filter((m) => !m.alt).length;
  const shown = onlyMissing ? items.filter((m) => !m.alt) : items;

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-body">
          {missing ? (
            <><span className="font-semibold text-amber-700">{missing} of {items.length}</span> images have no ALT text. Search engines and screen readers rely on it.</>
          ) : (
            <span className="font-semibold text-emerald-600">Every image has ALT text.</span>
          )}{' '}
          Uploads are resized and converted to WebP automatically.
        </p>
        <div className="inline-flex rounded-lg border border-[#cfd4e4] bg-white p-0.5" role="group" aria-label="Filter images">
          {[[false, 'All images'], [true, 'Missing ALT']].map(([value, label]) => (
            <button key={label} type="button" onClick={() => setOnlyMissing(value)} aria-pressed={onlyMissing === value} className={cn('rounded-md px-3 py-1.5 text-sm font-semibold', onlyMissing === value ? 'bg-ink text-white' : 'text-body hover:text-ink')}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <EmptyState icon={CircleCheck} title="Nothing missing" text="All images are described." />
      ) : (
        <div className="adm-card overflow-hidden">
          <ul className="divide-y divide-line">
            {shown.map((item) => (
              <Row key={item._id} item={item} onSaved={(next) => setItems((list) => list.map((m) => (m._id === next._id ? next : m)))} />
            ))}
          </ul>
        </div>
      )}
    </>
  );
}