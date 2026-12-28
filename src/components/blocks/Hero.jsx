'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { DarkBackdrop, Seal } from '@/components/site/Decor';
import { ButtonLink, SmartLink } from '@/components/site/primitives';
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

/** The licence selector, laid out like a paper document: underline tabs, ruled rows, a seal at the foot. */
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
    // The frame the document is mounted in
    <div className="rounded-panel border border-white/12 bg-white/[0.03] p-2.5 sm:p-6 lg:p-8">
      <div className="on-light overflow-hidden rounded-card bg-[#fffdf9] shadow-float">
        <div className="flex items-baseline justify-between gap-4 px-5 pt-6 sm:px-7">
          <p id="cz-preview-title" className="font-display text-[1.3rem] leading-tight text-ink sm:text-[1.5rem]">
            {title}
          </p>
          <span lang="ar" dir="rtl" className="cz-arabic shrink-0 text-[0.8rem] text-muted">
            رخصة تجارية
          </span>
        </div>

        <div role="tablist" aria-labelledby="cz-preview-title" onKeyDown={onKeyDown} className="mt-3 flex gap-6 border-b border-line px-5 sm:gap-8 sm:px-7">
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
              className={cn('relative -mb-px min-h-11 pb-3 pt-2 text-[0.95rem] font-semibold transition-colors', active === i ? 'text-ink' : 'text-muted hover:text-ink')}
            >
              {option.name}
              {active === i && (
                <motion.span layoutId="cz-preview-pill" className="absolute inset-x-0 bottom-0 h-0.5 bg-accent" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />
              )}
            </button>
          ))}
        </div>

        <div id="cz-preview-panel" role="tabpanel" aria-labelledby={`cz-tab-${active}`} className="px-5 sm:px-7">
          <dl>
            {ROWS.map(([key, label], r) => (
              <div key={key} className="grid grid-cols-[7.5rem_1fr] gap-3 border-b border-line/80 py-3 sm:grid-cols-[9.5rem_1fr]">
                <dt className="text-sm text-muted">{label}</dt>
                <dd className="relative min-h-[1.5rem] text-[0.95rem] font-semibold leading-snug text-ink">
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
          <div className="flex items-center justify-between gap-4 py-4">
            <p className="text-sm leading-snug">
              <span className="font-semibold text-ink">Best for: </span>
              {current.bestFor}
            </p>
            {/* The seal lands again every time the choice changes */}
            <motion.div
              key={`seal-${active}`}
              className="pointer-events-none shrink-0 text-accent"
              initial={reduce ? false : { opacity: 0, scale: 1.4, rotate: -30 }}
              animate={{ opacity: 1, scale: 1, rotate: -12 }}
              transition={{ type: 'spring', stiffness: 320, damping: 18, delay: 0.25 }}
            >
              <Seal brand={brand} className="size-[4.5rem] sm:size-[5.25rem]" />
            </motion.div>
          </div>
        </div>

        {cta.label && (
          <div className="border-t border-line bg-mist p-4 sm:px-7">
            <ButtonLink href={cta.href} variant="ink" className="w-full" onClick={rememberChoice}>
              {cta.label}
            </ButtonLink>
          </div>
        )}
      </div>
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
      <div className={cn('wrap grid items-center gap-12 py-14 sm:py-20 lg:gap-16 lg:py-24', showPreview && 'lg:grid-cols-[1.08fr_1fr]')}>
        <div className={cn(!showPreview && 'max-w-4xl')}>
          <motion.h1 className="display-1 max-w-[11.5em]" {...rise(0)}>
            {data.heading}
          </motion.h1>
          {data.text && (
            <motion.p className="lede mt-7 max-w-xl" {...rise(0.08)}>
              {data.text}
            </motion.p>
          )}
          <motion.div className="mt-9 flex flex-col gap-x-9 gap-y-5 sm:flex-row sm:flex-wrap sm:items-center" {...rise(0.16)}>
            <ButtonLink href={links.primary} variant="primary">
              {data.primaryLabel}
            </ButtonLink>
            {data.secondaryLabel && (
              <SmartLink href={links.secondary} className="link-rule self-start sm:self-auto">
                {/wa\.me/i.test(links.secondary) && <WhatsAppIcon className="size-5" />}
                {data.secondaryLabel}
              </SmartLink>
            )}
          </motion.div>

          {data.stats?.length > 0 && (
            <motion.dl className="mt-12 grid max-w-xl grid-cols-3 divide-x divide-white/12 border-t border-white/12 pt-7 lg:mt-16" {...rise(0.24)}>
              {data.stats.slice(0, 3).map((stat, i) => (
                <div key={`${stat.label}-${i}`} className={cn('flex flex-col-reverse justify-end', i === 0 ? 'pr-4' : 'px-4 sm:px-6')}>
                  <dt className="mt-2.5 text-[0.82rem] leading-snug text-white/65 sm:text-sm">{stat.label}</dt>
                  <dd className="font-display text-[2rem] leading-none text-accent sm:text-[2.75rem]">{stat.value}</dd>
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