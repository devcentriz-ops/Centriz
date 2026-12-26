'use client';

import { useState } from 'react';
import { Check, Copy, Image as ImageIcon, Pencil, Trash2 } from 'lucide-react';
import { api, EmptyState, ErrorNote, Field, Loading, Modal, PageTitle, useConfirm, useLoad, useToast } from '@/components/admin/ui';
import { UploadZone } from '@/components/admin/MediaPicker';

const size = (bytes) => (bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

export default function MediaPage() {
  const toast = useToast();
  const confirm = useConfirm();
  const { data, loading, error, reload, setData } = useLoad('/api/admin/media');
  const [editing, setEditing] = useState(null);
  const [alt, setAlt] = useState('');
  const [copied, setCopied] = useState(null);

  const items = data?.items || [];

  async function copyUrl(item) {
    try {
      await navigator.clipboard.writeText(item.url);
      setCopied(item._id);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      toast(`Copy this address: ${item.url}`);
    }
  }

  async function remove(item) {
    const ok = await confirm({
      title: 'Delete this image?',
      message: `"${item.filename}" will be deleted. Any page still using it will show a broken image.`,
      confirmLabel: 'Delete image',
    });
    if (!ok) return;
    try {
      await api(`/api/admin/media/${item._id}`, { method: 'DELETE' });
      toast('Image deleted');
      setData({ ...data, items: items.filter((m) => m._id !== item._id), total: data.total - 1 });
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function saveAlt() {
    try {
      const { item } = await api(`/api/admin/media/${editing._id}`, { method: 'PATCH', body: { alt } });
      setData({ ...data, items: items.map((m) => (m._id === item._id ? item : m)) });
      setEditing(null);
      toast('Description saved');
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  return (
    <>
      <PageTitle title="Media library" text="Images used across the website. Upload here, then pick them in any page section, blog post or setting." />

      <UploadZone
        onUploaded={(item) => {
          toast(`${item.filename} uploaded`);
          reload();
        }}
      />

      <div className="mt-6">
        {loading && !data ? (
          <Loading />
        ) : error ? (
          <ErrorNote message={error} onRetry={reload} />
        ) : items.length === 0 ? (
          <EmptyState icon={ImageIcon} title="No images yet" text="Upload your logo, team photos and article covers to use them on the website." />
        ) : (
          <>
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {items.map((item) => (
                <li key={item._id} className="adm-card overflow-hidden">
                  <div className="bg-[conic-gradient(#eef0f7_25%,#fff_0_50%,#eef0f7_0_75%,#fff_0)] bg-[length:16px_16px]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.url} alt={item.alt || item.filename} loading="lazy" className="aspect-[4/3] w-full object-contain" />
                  </div>
                  <div className="border-t border-line p-3">
                    <p className="truncate text-sm font-semibold text-ink" title={item.filename}>{item.filename}</p>
                    <p className="text-xs text-muted">
                      {size(item.size)}
                      {item.width ? `, ${item.width} × ${item.height}` : ''}
                    </p>
                    <div className="mt-2 flex items-center gap-0.5">
                      <button type="button" className="adm-btn adm-btn-quiet !min-h-8 flex-1 !px-2 !text-xs" onClick={() => copyUrl(item)}>
                        {copied === item._id ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
                        {copied === item._id ? 'Copied' : 'Copy URL'}
                      </button>
                      <button type="button" className="adm-btn adm-btn-quiet adm-btn-icon !min-h-8 !w-8" onClick={() => { setEditing(item); setAlt(item.alt || ''); }} aria-label="Edit description" title="Edit description"><Pencil className="size-3.5" /></button>
                      <button type="button" className="adm-btn adm-btn-quiet adm-btn-icon !min-h-8 !w-8 hover:!bg-rose-50 hover:!text-rose-700" onClick={() => remove(item)} aria-label="Delete image" title="Delete"><Trash2 className="size-3.5" /></button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-muted">
              Showing {items.length} of {data.total} image{data.total === 1 ? '' : 's'}
            </p>
          </>
        )}
      </div>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Image description"
        size="sm"
        footer={
          <>
            <button type="button" className="adm-btn adm-btn-plain" onClick={() => setEditing(null)}>Cancel</button>
            <button type="button" className="adm-btn adm-btn-primary" onClick={saveAlt}>Save description</button>
          </>
        }
      >
        <Field label="Description (alt text)" htmlFor="media-alt" hint="Read aloud by screen readers and used by search engines. Describe what the image shows.">
          <input id="media-alt" className="adm-input" value={alt} onChange={(e) => setAlt(e.target.value)} />
        </Field>
      </Modal>
    </>
  );
}
