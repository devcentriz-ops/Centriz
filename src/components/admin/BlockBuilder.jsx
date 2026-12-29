'use client';

import { useState } from 'react';
import {
  ArrowDown, ArrowUp, Award, Banknote, Calculator, ChevronDown, CircleHelp, Code, Columns3, Copy, Eye, EyeOff, FileText,
  LayoutTemplate, ListTree, Mail, Megaphone, Newspaper, Percent, Plus, Quote, Rows3, Square, SquareStack, Table, Trash2, Type, Users,
} from 'lucide-react';
import { BLOCKS, BLOCK_TYPES, createBlock, newBlockId } from '@/blocks/registry';
import { FieldList } from '@/components/admin/FieldRenderer';
import { Modal, useConfirm } from '@/components/admin/ui';
import { cn, stripHtml, truncate } from '@/lib/utils';

// Icons named in src/blocks/registry.js
const BLOCK_ICONS = {
  Award, Banknote, Calculator, CircleHelp, Code, Columns3, FileText, LayoutTemplate, ListTree, Mail, Megaphone, Newspaper,
  Percent, Quote, Rows3, SquareStack, Table, Type, Users,
};

function BlockIcon({ name, className }) {
  const Cmp = BLOCK_ICONS[name] || Square;
  return <Cmp className={className} aria-hidden="true" />;
}

function summary(block) {
  const d = block.data || {};
  const text = d.heading || d.formTitle || stripHtml(d.body || '') || d.text || '';
  return truncate(String(text), 70);
}

/** The page builder: an ordered list of sections that can be added, edited, reordered, hidden and removed. */
export function BlockBuilder({ blocks, onChange }) {
  const confirm = useConfirm();
  const [open, setOpen] = useState(null);
  const [adding, setAdding] = useState(false);
  const [insertAt, setInsertAt] = useState(null);

  const update = (id, patch) => onChange(blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= blocks.length) return;
    const next = [...blocks];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const add = (type) => {
    const block = createBlock(type);
    const next = [...blocks];
    next.splice(insertAt ?? blocks.length, 0, block);
    onChange(next);
    setOpen(block.id);
    setAdding(false);
    setInsertAt(null);
  };
  const duplicate = (i) => {
    const copy = { ...structuredClone(blocks[i]), id: newBlockId() };
    const next = [...blocks];
    next.splice(i + 1, 0, copy);
    onChange(next);
    setOpen(copy.id);
  };
  const remove = async (block) => {
    const ok = await confirm({
      title: 'Remove this section?',
      message: `"${BLOCKS[block.type]?.label}" will be removed from the page. This takes effect when you save.`,
      confirmLabel: 'Remove section',
    });
    if (ok) onChange(blocks.filter((b) => b.id !== block.id));
  };

  return (
    <div>
      {blocks.length === 0 && (
        <div className="rounded-xl border-2 border-dashed border-[#cfd4e4] bg-white px-6 py-12 text-center">
          <p className="font-semibold text-ink">This page has no sections yet</p>
          <p className="mt-1 text-sm text-body">Add a page header first, then the sections you want underneath it.</p>
        </div>
      )}

      <ol className="space-y-2.5">
        {blocks.map((block, i) => {
          const def = BLOCKS[block.type];
          if (!def) return null;
          const isOpen = open === block.id;
          return (
            <li key={block.id} className={cn('adm-card overflow-hidden transition-shadow', isOpen && 'shadow-lift ring-1 ring-[#b7bed6]', block.hidden && 'opacity-70')}>
              <div className="flex items-center gap-1 py-1.5 pl-2 pr-1.5 sm:pl-3">
                <div className="flex flex-col">
                  <button type="button" className="inline-flex h-5 w-7 items-center justify-center rounded text-muted hover:bg-mist hover:text-ink disabled:opacity-25" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move section up">
                    <ArrowUp className="size-3.5" />
                  </button>
                  <button type="button" className="inline-flex h-5 w-7 items-center justify-center rounded text-muted hover:bg-mist hover:text-ink disabled:opacity-25" onClick={() => move(i, 1)} disabled={i === blocks.length - 1} aria-label="Move section down">
                    <ArrowDown className="size-3.5" />
                  </button>
                </div>

                <button type="button" onClick={() => setOpen(isOpen ? null : block.id)} aria-expanded={isOpen} className="flex min-w-0 flex-1 items-center gap-3 rounded-lg px-1.5 py-2 text-left">
                  <span className={cn('inline-flex size-9 shrink-0 items-center justify-center rounded-lg', isOpen ? 'bg-ink text-white' : 'bg-mist text-royal')}>
                    <BlockIcon name={def.icon} className="size-[1.1rem]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                      {def.label}
                      {block.hidden && <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[0.68rem] font-semibold text-amber-800">Hidden</span>}
                    </span>
                    <span className="block truncate text-xs text-muted">{summary(block) || def.description}</span>
                  </span>
                  <ChevronDown className={cn('size-4 shrink-0 text-muted transition-transform', isOpen && 'rotate-180')} />
                </button>

                <button type="button" className="adm-btn adm-btn-quiet adm-btn-icon" onClick={() => update(block.id, { hidden: !block.hidden })} aria-label={block.hidden ? 'Show section on the website' : 'Hide section from the website'} title={block.hidden ? 'Show on the website' : 'Hide from the website'}>
                  {block.hidden ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
                <button type="button" className="adm-btn adm-btn-quiet adm-btn-icon max-sm:hidden" onClick={() => duplicate(i)} aria-label="Duplicate section" title="Duplicate">
                  <Copy className="size-4" />
                </button>
                <button type="button" className="adm-btn adm-btn-quiet adm-btn-icon hover:!bg-rose-50 hover:!text-rose-700" onClick={() => remove(block)} aria-label="Remove section" title="Remove">
                  <Trash2 className="size-4" />
                </button>
              </div>

              {isOpen && (
                <div className="border-t border-line bg-[#fafbfe] p-4 sm:p-5">
                <FieldList fields={def.fields} value={{ ...def.defaults, ...block.data }} onChange={(data) => update(block.id, { data })} idPrefix={block.id} />
                  <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">
                    <button type="button" className="adm-btn adm-btn-plain !min-h-9 !text-[0.82rem]" onClick={() => { setInsertAt(i + 1); setAdding(true); }}>
                      <Plus className="size-4" /> Add a section below
                    </button>
                    <button type="button" className="adm-btn adm-btn-quiet !min-h-9 !text-[0.82rem] sm:hidden" onClick={() => duplicate(i)}>
                      <Copy className="size-4" /> Duplicate
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <button type="button" className="adm-btn adm-btn-primary mt-4 w-full sm:w-auto" onClick={() => { setInsertAt(null); setAdding(true); }}>
        <Plus className="size-4" /> Add section
      </button>

      <Modal open={adding} onClose={() => setAdding(false)} title="Add a section" size="lg">
        <ul className="grid gap-2 sm:grid-cols-2">
          {BLOCK_TYPES.map((type) => {
            const def = BLOCKS[type];
            return (
              <li key={type}>
                <button type="button" onClick={() => add(type)} className="flex h-full w-full items-start gap-3 rounded-xl border border-line bg-white p-3.5 text-left transition-colors hover:border-royal hover:bg-[#f8f9fd]">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-mist text-royal">
                    <BlockIcon name={def.icon} className="size-5" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-ink">{def.label}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-body">{def.description}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </Modal>
    </div>
  );
}
