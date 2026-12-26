'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, Copy, Plus, Trash2 } from 'lucide-react';
import { Field, Toggle } from '@/components/admin/ui';
import { ImageField } from '@/components/admin/MediaPicker';
import { RichTextEditor } from '@/components/admin/RichTextEditor';
import { Icon, ICON_NAMES } from '@/components/icons';
import { cn } from '@/lib/utils';

// Draws an editing form from a list of field definitions (see src/blocks/registry.js).

const SPAN = {
  half: 'col-span-6 sm:col-span-3',
  third: 'col-span-6 sm:col-span-2',
  full: 'col-span-6',
};

function IconPicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="adm-input flex items-center justify-between gap-2 text-left">
        <span className="flex items-center gap-2.5">
          {value ? <Icon name={value} className="size-5 text-royal" /> : <span className="size-5 rounded border border-dashed border-[#cfd4e4]" />}
          <span className={value ? 'text-ink' : 'text-muted'}>{value || 'No icon'}</span>
        </span>
        <ChevronDown className={cn('size-4 text-muted transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="mt-2 grid max-h-56 grid-cols-8 gap-1 overflow-y-auto rounded-lg border border-line bg-white p-2 sm:grid-cols-10">
          <button type="button" title="No icon" onClick={() => { onChange(''); setOpen(false); }} className={cn('flex aspect-square items-center justify-center rounded-md text-xs text-muted hover:bg-mist', !value && 'bg-mist ring-1 ring-royal')}>
            —
          </button>
          {ICON_NAMES.map((name) => (
            <button
              key={name}
              type="button"
              title={name}
              aria-label={name}
              onClick={() => { onChange(name); setOpen(false); }}
              className={cn('flex aspect-square items-center justify-center rounded-md text-ink hover:bg-mist', value === name && 'bg-ink text-white hover:bg-ink')}
            >
              <Icon name={name} className="size-[1.15rem]" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ListEditor({ field, value, onChange, id }) {
  const items = Array.isArray(value) ? value : [];
  const [open, setOpen] = useState(null);

  const blank = () =>
    Object.fromEntries(field.fields.map((f) => [f.name, f.type === 'list' ? [] : f.type === 'toggle' ? false : f.type === 'number' ? 0 : f.type === 'select' ? f.options?.[0]?.value ?? '' : '']));
  const replace = (next) => onChange(next);
  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    replace(next);
    setOpen((o) => (o === i ? j : o === j ? i : o));
  };

  return (
    <div>
      <div className="space-y-2">
        {items.map((item, i) => {
          const title = String(item?.[field.itemLabel] || '').trim() || `Item ${i + 1}`;
          const isOpen = open === i;
          return (
            <div key={i} className={cn('rounded-lg border bg-white', isOpen ? 'border-[#b7bed6] shadow-sm' : 'border-line')}>
              <div className="flex items-center gap-1 py-1 pl-3 pr-1">
                <button type="button" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen} className="flex min-w-0 flex-1 items-center gap-2 py-1.5 text-left text-sm font-medium text-ink">
                  <ChevronDown className={cn('size-4 shrink-0 text-muted transition-transform', isOpen && 'rotate-180')} />
                  <span className="truncate">{title}</span>
                </button>
                <button type="button" className="adm-btn adm-btn-quiet adm-btn-icon !min-h-8 !w-8" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up"><ArrowUp className="size-3.5" /></button>
                <button type="button" className="adm-btn adm-btn-quiet adm-btn-icon !min-h-8 !w-8" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move down"><ArrowDown className="size-3.5" /></button>
                <button type="button" className="adm-btn adm-btn-quiet adm-btn-icon !min-h-8 !w-8" onClick={() => { const next = [...items]; next.splice(i + 1, 0, structuredClone(item)); replace(next); setOpen(i + 1); }} aria-label="Duplicate"><Copy className="size-3.5" /></button>
                <button type="button" className="adm-btn adm-btn-quiet adm-btn-icon !min-h-8 !w-8 hover:!bg-rose-50 hover:!text-rose-700" onClick={() => { replace(items.filter((_, k) => k !== i)); setOpen(null); }} aria-label="Remove"><Trash2 className="size-3.5" /></button>
              </div>
              {isOpen && (
                <div className="border-t border-line p-3 sm:p-4">
                  <FieldList fields={field.fields} value={item} onChange={(v) => replace(items.map((it, k) => (k === i ? v : it)))} idPrefix={`${id}-${i}`} />
                </div>
              )}
            </div>
          );
        })}
      </div>
      <button type="button" className="adm-btn adm-btn-plain mt-2 !min-h-9 !text-[0.82rem]" onClick={() => { replace([...items, blank()]); setOpen(items.length); }}>
        <Plus className="size-4" /> {field.addLabel || 'Add item'}
      </button>
    </div>
  );
}

function FieldInput({ field, value, onChange, id }) {
  switch (field.type) {
    case 'textarea':
      return <textarea id={id} rows={field.rows || 3} className={cn('adm-input', field.mono && 'font-mono text-[0.82rem]')} placeholder={field.placeholder} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
    case 'number':
      return <input id={id} type="number" className="adm-input" value={value ?? 0} onChange={(e) => onChange(e.target.value === '' ? 0 : Number(e.target.value))} />;
    case 'select':
      return (
        <select id={id} className="adm-input" value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
          {(field.options || []).map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      );
    case 'icon':
      return <IconPicker value={value} onChange={onChange} />;
    case 'image':
      return <ImageField id={id} value={value} onChange={onChange} />;
    case 'richtext':
      return <RichTextEditor value={value || ''} onChange={onChange} />;
    case 'list':
      return <ListEditor field={field} value={value} onChange={onChange} id={id} />;
    default:
      return <input id={id} className="adm-input" placeholder={field.placeholder} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
  }
}

export function FieldList({ fields, value = {}, onChange, idPrefix = 'f' }) {
  return (
    <div className="grid grid-cols-6 gap-x-4 gap-y-4">
      {fields.map((field) => {
        const id = `${idPrefix}-${field.name}`;
        const set = (v) => onChange({ ...value, [field.name]: v });
        if (field.type === 'toggle') {
          return (
            <div key={field.name} className={SPAN[field.width] || SPAN.full}>
              <Toggle id={id} label={field.label} hint={field.hint} checked={value[field.name]} onChange={set} />
            </div>
          );
        }
        return (
          <Field key={field.name} label={field.label} hint={field.hint} htmlFor={id} className={SPAN[field.width] || SPAN.full}>
            <FieldInput field={field} value={value[field.name]} onChange={set} id={id} />
          </Field>
        );
      })}
    </div>
  );
}
