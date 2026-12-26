'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ImagePlus, Trash2, Upload } from 'lucide-react';
import { api, Loading, Modal, useToast } from '@/components/admin/ui';
import { cn } from '@/lib/utils';

/** Upload one file to the media library. Returns the saved item (with .url). */
export async function uploadMedia(file) {
  const form = new FormData();
  form.append('file', file);
  const { item } = await api('/api/admin/media', { method: 'POST', form });
  return item;
}

/** Drop zone + file button. Calls onUploaded(item) for each file saved. */
export function UploadZone({ onUploaded, compact = false }) {
  const toast = useToast();
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);

  const handle = useCallback(
    async (files) => {
      const list = [...files].filter((f) => f.type.startsWith('image/'));
      if (!list.length) return toast('Choose image files (JPG, PNG, WebP, SVG…).', 'error');
      setBusy(true);
      for (const file of list) {
        try {
          onUploaded(await uploadMedia(file));
        } catch (err) {
          toast(`${file.name}: ${err.message}`, 'error');
        }
      }
      setBusy(false);
    },
    [onUploaded, toast]
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        handle(e.dataTransfer.files);
      }}
      className={cn(
        'flex flex-col items-center justify-center rounded-xl border-2 border-dashed text-center transition-colors',
        compact ? 'gap-2 px-4 py-5' : 'gap-3 px-6 py-10',
        over ? 'border-royal bg-royal/5' : 'border-[#cfd4e4] bg-white'
      )}
    >
      <Upload className="size-6 text-muted" aria-hidden="true" />
      <p className="text-sm text-body">
        Drag images here, or{' '}
        <button type="button" className="font-semibold text-royal underline underline-offset-2" onClick={() => input.current?.click()}>
          choose files
        </button>
      </p>
      <p className="text-xs text-muted">{busy ? 'Uploading…' : 'Photos are resized and converted to WebP automatically. Up to 10 MB each.'}</p>
      <input ref={input} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { handle(e.target.files); e.target.value = ''; }} />
    </div>
  );
}

/** Modal for picking an image from the library (or uploading a new one). */
export function MediaPicker({ open, onClose, onSelect }) {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setItems(null);
    setError('');
    api('/api/admin/media')
      .then((d) => setItems(d.items))
      .catch((err) => setError(err.message));
  }, [open]);

  return (
    <Modal open={open} onClose={onClose} title="Choose an image" size="lg">
      <UploadZone
        compact
        onUploaded={(item) => {
          onSelect(item.url, item);
          onClose();
        }}
      />
      <div className="mt-5">
        {error ? (
          <p className="py-8 text-center text-sm text-rose-700">{error}</p>
        ) : items === null ? (
          <Loading />
        ) : items.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">The library is empty. Upload an image above to use it.</p>
        ) : (
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
            {items.map((item) => (
              <li key={item._id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelect(item.url, item);
                    onClose();
                  }}
                  className="group block w-full overflow-hidden rounded-lg border border-line bg-[#f4f5fa] text-left transition-shadow hover:shadow-lift focus-visible:ring-2 focus-visible:ring-royal"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.url} alt={item.alt || item.filename} loading="lazy" className="aspect-square w-full object-contain p-1" />
                  <span className="block truncate border-t border-line bg-white px-2 py-1.5 text-xs text-body">{item.filename}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
}

/** Form control for an image: preview, choose from library, paste a URL, or remove. */
export function ImageField({ value, onChange, id }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex items-start gap-3">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#cfd4e4] bg-[#f4f5fa] text-muted hover:border-royal"
        aria-label={value ? 'Change image' : 'Choose image'}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="size-full object-contain" />
        ) : (
          <ImagePlus className="size-6" />
        )}
      </button>
      <div className="min-w-0 flex-1">
        <input id={id} className="adm-input" placeholder="Choose from the library or paste an image URL" value={value || ''} onChange={(e) => onChange(e.target.value)} />
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" className="adm-btn adm-btn-plain !min-h-8 !px-3 !text-xs" onClick={() => setOpen(true)}>
            <ImagePlus className="size-3.5" /> {value ? 'Change' : 'Choose image'}
          </button>
          {value && (
            <button type="button" className="adm-btn adm-btn-quiet !min-h-8 !px-3 !text-xs" onClick={() => onChange('')}>
              <Trash2 className="size-3.5" /> Remove
            </button>
          )}
        </div>
      </div>
      <MediaPicker open={open} onClose={() => setOpen(false)} onSelect={(url) => onChange(url)} />
    </div>
  );
}
