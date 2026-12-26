'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '@/lib/utils';

const TONES = { white: 'bg-white', mist: 'bg-mist', dark: 'bg-ink on-dark' };

// A table on wide screens; on phones the visitor picks one option at a time.
export function Comparison({ data, blockId = 'cmp' }) {
  const columns = [
    { key: 'a', name: data.colA },
    { key: 'b', name: data.colB },
    { key: 'c', name: data.colC },
  ].filter((c) => c.name);
  const rows = (data.rows || []).filter((r) => r.label);
  const [active, setActive] = useState(0);
  if (!columns.length || !rows.length) return null;

  const dark = data.tone === 'dark';
  const border = dark ? 'border-white/15' : 'border-line';
  const current = columns[active] || columns[0];

  return (
    <section id={data.anchor || undefined} className={cn('relative py-16 sm:py-20 lg:py-28', TONES[data.tone] || TONES.white)}>
      <div className="wrap">
        {(data.heading || data.text) && (
          <div className="mb-10 grid gap-4 lg:mb-14 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-16">
            {data.heading && <h2 className="display-2">{data.heading}</h2>}
            {data.text && <p className="lede lg:pb-1.5">{data.text}</p>}
          </div>
        )}

        {/* Wide screens: full table */}
        <div className={cn('hidden overflow-hidden rounded-panel border md:block', border, dark ? 'bg-white/[0.04]' : 'bg-white')}>
          <table className="w-full table-fixed border-collapse text-left">
            <thead>
              <tr>
                <th scope="col" className={cn('w-[19%] border-b p-5 align-bottom text-sm font-medium', border, dark ? 'text-white/60' : 'text-muted')}>
                  <span className="sr-only">Compared on</span>
                </th>
                {columns.map((col) => (
                  <th key={col.key} scope="col" className={cn('border-b border-l p-5 lg:p-6', border)}>
                    <span className={cn('font-display text-[1.35rem] font-semibold', dark ? 'text-white' : 'text-ink')} style={{ fontStretch: 'var(--cz-display-stretch)' }}>
                      {col.name}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={`${row.label}-${i}`} className={cn('transition-colors', dark ? 'hover:bg-white/[0.04]' : 'hover:bg-mist/60')}>
                  <th scope="row" className={cn('border-b p-5 align-top text-[0.95rem] font-semibold lg:px-6', border, dark ? 'text-white' : 'text-ink', i === rows.length - 1 && 'border-b-0')}>
                    {row.label}
                  </th>
                  {columns.map((col) => (
                    <td key={col.key} className={cn('border-b border-l p-5 align-top text-[0.975rem] leading-relaxed lg:px-6', border, i === rows.length - 1 && 'border-b-0')}>
                      {row[col.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Phones: one option at a time */}
        <div className="md:hidden">
          <div role="tablist" aria-label="Choose an option to view" className={cn('grid rounded-ctl p-1', dark ? 'bg-white/10' : 'bg-ink/[0.07]')} style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}>
            {columns.map((col, i) => (
              <button
                key={col.key}
                type="button"
                role="tab"
                aria-selected={active === i}
                onClick={() => setActive(i)}
                className={cn('relative min-h-11 rounded-[calc(var(--cz-r-sm)-3px)] px-2 text-[0.95rem] font-semibold transition-colors', active === i ? 'text-white' : dark ? 'text-white/75' : 'text-ink/75')}
              >
                {active === i && <motion.span layoutId={`cz-compare-${blockId}`} className="absolute inset-0 rounded-[inherit] bg-ink ring-1 ring-white/20" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                <span className="relative z-10">{col.name}</span>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.dl
              key={current.key}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className={cn('mt-4 overflow-hidden rounded-card border', border, dark ? 'bg-white/[0.04]' : 'bg-white')}
            >
              {rows.map((row, i) => (
                <div key={`${row.label}-${i}`} className={cn('border-b p-4 last:border-b-0', border)}>
                  <dt className={cn('text-sm', dark ? 'text-white/60' : 'text-muted')}>{row.label}</dt>
                  <dd className={cn('mt-1 font-medium leading-snug', dark ? 'text-white' : 'text-ink')}>{row[current.key]}</dd>
                </div>
              ))}
            </motion.dl>
          </AnimatePresence>
        </div>

        {data.footnote && <p className={cn('mt-6 text-sm', dark ? 'text-white/60' : 'text-muted')}>{data.footnote}</p>}
      </div>
    </section>
  );
}
