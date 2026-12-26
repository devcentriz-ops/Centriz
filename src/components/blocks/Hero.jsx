'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { DarkBackdrop, Seal } from '@/components/site/Decor';
import { ButtonLink } from '@/components/site/primitives';
import { WhatsAppIcon } from '@/components/icons';
import { cn } from '@/lib/utils';

const EASE = [0.16, 1, 0.3, 1];

const ROWS = [
  ['legalForm', 'Legal form'],
  ['issuedBy', 'Issued by'],
  ['scope', 'Where you can trade'],
  ['ownership', 'Ownership'],
  ['office', 'Office'],
  ['visas', 'Residence visas'],
];

function LicencePreview({ title, options, cta, brand }) {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const current = options[active] || options[0];

  function onKeyDown(e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next = (active + (e.key === 'ArrowRight' ? 1 : -1) + options.length) % options.length;
    setActive(next);
    document.getElementById(`cz-tab-${next}`)?.focus();
  }

  // Remember the choice so the cost calculator can start with it selected.
  function rememberChoice() {
    window.__czJurisdiction = current.name;
    window.dispatchEvent(new CustomEvent('cz:jurisdiction', { detail: current.name }));
  }

  return (
    <div className="relative rounded-panel border border-white/15 bg-white/[0.07] p-3 shadow-float backdrop-blur-xl sm:p-4">
      <p id="cz-preview-title" className="px-2 pb-3 pt-1 text-[0.95rem] font-medium text-white/85">
        {title}
      </p>

      <div role="tablist" aria-labelledby="cz-preview-title" onKeyDown={onKeyDown} className="grid rounded-ctl bg-white/10 p-1" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
        {options.map((option, i) => (
          <button
            key={`${option.name}-${i}`}
            id={`cz-tab-${i}`}
            type="button"
            role="tab"
            aria-selected={active === i}
            aria-controls="cz-preview-panel"
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            className={cn(
              'relative min-h-11 rounded-[calc(var(--cz-r-sm)-3px)] px-2 text-[0.95rem] font-semibold transition-colors',
              active === i ? 'text-ink' : 'text-white/80 hover:text-white'
            )}
          >
            {active === i && (
              <motion.span layoutId="cz-preview-pill" className="absolute inset-0 rounded-[inherit] bg-white" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
            )}
            <span className="relative z-10">{option.name}</span>
          </button>
        ))}
      </div>

      <div id="cz-preview-panel" role="tabpanel" aria-labelledby={`cz-tab-${active}`} className="relative mt-3 overflow-hidden rounded-card bg-white p-5 text-ink sm:p-6">
        <div className="flex items-baseline justify-between gap-4 border-b border-dashed border-line pb-3">
          <span className="text-sm font-semibold text-muted">Licence preview</span>
          <span lang="ar" dir="rtl" className="cz-arabic text-sm text-muted">
            رخصة تجارية
          </span>
        </div>

        <dl className="mt-1 mb-1">
          {ROWS.map(([key, label], r) => (
            <div key={key} className="grid grid-cols-[7.5rem_1fr] gap-3 border-b border-line/70 py-2.5 last:border-0 sm:grid-cols-[9.5rem_1fr]">
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="relative min-h-[1.5rem] text-[0.95rem] font-semibold leading-snug">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={`${active}-${key}`}
                    className="block pr-1"
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.2, delay: reduce ? 0 : r * 0.025, ease: EASE }}
                  >
                    {current[key]}
                  </motion.span>
                </AnimatePresence>
              </dd>
            </div>
          ))}
        </dl>

        {/* Like the foot of a real document: a note on the left, the stamp on the right. */}
        <div className="flex items-center justify-between gap-4 border-t border-dashed border-line pt-3">
          <p className="text-sm leading-snug text-body">
            <span className="font-semibold text-ink">Best for: </span>
            {current.bestFor}
          </p>
          {/* The seal lands again every time the choice changes */}
          <motion.div
            key={`seal-${active}`}
            className="pointer-events-none -mb-1 -mr-1 shrink-0 text-accent/90"
            initial={reduce ? false : { opacity: 0, scale: 1.5, rotate: -32 }}
            animate={{ opacity: 1, scale: 1, rotate: -14 }}
            transition={{ type: 'spring', stiffness: 320, damping: 17, delay: 0.25 }}
          >
            <Seal brand={brand} className="size-[4.75rem] sm:size-[5.5rem]" />
          </motion.div>
        </div>
      </div>

      {cta.label && (
        <div className="pt-3">
          <ButtonLink href={cta.href} variant="primary" className="w-full" onClick={rememberChoice}>
            {cta.label}
          </ButtonLink>
        </div>
      )}
    </div>
  );
}

export function Hero({ data, links, brand }) {
  const reduce = useReducedMotion();
  const options = (data.options || []).filter((o) => o.name);
  const showPreview = data.showPreview && options.length > 0;
  const rise = (delay) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease: EASE },
  });

  return (
    <section className="on-dark relative isolate overflow-hidden bg-ink">
      <DarkBackdrop />
      <div className={cn('wrap grid items-center gap-12 py-14 sm:py-20 lg:gap-14 lg:py-24', showPreview && 'lg:grid-cols-[1.05fr_0.95fr]')}>
        <div className={cn(!showPreview && 'max-w-4xl')}>
          <motion.h1 className="display-1" {...rise(0)}>
            {data.heading}
          </motion.h1>
          {data.text && (
            <motion.p className="lede mt-6 max-w-xl text-white/80" {...rise(0.08)}>
              {data.text}
            </motion.p>
          )}
          <motion.div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap" {...rise(0.16)}>
            <ButtonLink href={links.primary} variant="primary">
              {data.primaryLabel}
            </ButtonLink>
            {data.secondaryLabel && (
              <ButtonLink href={links.secondary} variant="ghost-light">
                {/wa\.me/i.test(links.secondary) && <WhatsAppIcon className="size-5" />}
                {data.secondaryLabel}
              </ButtonLink>
            )}
          </motion.div>

          {data.stats?.length > 0 && (
            <motion.dl className="mt-12 grid max-w-xl grid-cols-3 divide-x divide-white/15 border-t border-white/15 pt-6" {...rise(0.24)}>
              {data.stats.slice(0, 3).map((stat, i) => (
                <div key={`${stat.label}-${i}`} className={cn('flex flex-col-reverse', i === 0 ? 'pr-4' : 'px-4')}>
                  <dt className="mt-1 text-[0.82rem] leading-snug text-white/65 sm:text-sm">{stat.label}</dt>
                  <dd className="font-display text-[1.75rem] font-bold leading-none text-white sm:text-4xl" style={{ fontStretch: 'var(--cz-display-stretch)' }}>
                    {stat.value}
                  </dd>
                </div>
              ))}
            </motion.dl>
          )}
        </div>

        {showPreview && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease: EASE }}
          >
            <LicencePreview title={data.previewTitle} options={options} cta={{ label: data.previewLabel, href: links.preview }} brand={brand} />
          </motion.div>
        )}
      </div>
    </section>
  );
}
