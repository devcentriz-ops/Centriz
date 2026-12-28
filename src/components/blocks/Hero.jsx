'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ParallaxLayer, ParallaxScene } from '@/components/site/Parallax';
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

/** The licence selector: a glass card with a sliding switch between the three kinds of company. */
function LicencePreview({ title, options, cta }) {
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
    <div className="cz-glass-dark rounded-panel p-5 sm:p-7">
      <div className="flex items-baseline justify-between gap-4">
        <p id="cz-preview-title" className="font-display text-[1.2rem] leading-tight text-white sm:text-[1.35rem]">
          {title}
        </p>
        <span lang="ar" dir="rtl" className="cz-arabic shrink-0 text-[0.8rem] text-white/55">
          رخصة تجارية
        </span>
      </div>

      {/* The switch: a white pill slides to the chosen option */}
      <div
        role="tablist"
        aria-labelledby="cz-preview-title"
        onKeyDown={onKeyDown}
        className="mt-5 grid rounded-full bg-white/[0.08] p-1"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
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
            className={cn('relative min-h-11 rounded-full px-2 text-[0.92rem] font-semibold transition-colors duration-200', active === i ? 'text-ink' : 'text-white/75 hover:text-white')}
          >
            {active === i && (
              <motion.span layoutId="cz-preview-pill" className="absolute inset-0 rounded-full bg-white shadow-[0_6px_16px_-6px_rgb(0_0_0/0.5)]" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
            )}
            <span className="relative">{option.name}</span>
          </button>
        ))}
      </div>

      <div id="cz-preview-panel" role="tabpanel" aria-labelledby={`cz-tab-${active}`} className="mt-3">
        <dl>
          {ROWS.map(([key, label], r) => (
            <div key={key} className="grid grid-cols-[7.25rem_1fr] gap-3 border-b border-white/10 py-3 sm:grid-cols-[9rem_1fr]">
              <dt className="text-sm text-white/60">{label}</dt>
              <dd className="relative min-h-[1.5rem] text-[0.95rem] font-semibold leading-snug text-white">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={`${active}-${key}`}
                    className="block"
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

        <p className="mt-4 min-h-[2.75rem] text-sm leading-snug text-white/75">
          <span className="font-semibold text-white">Best for: </span>
          {current.bestFor}
        </p>
      </div>

      {cta.label && (
        <ButtonLink href={cta.href} variant="ink" className="mt-5 w-full" onClick={rememberChoice}>
          {cta.label}
        </ButtonLink>
      )}
    </div>
  );
}

export function Hero({ data, links }) {
  const reduce = useReducedMotion();
  const options = (data.options || []).filter((o) => o.name);
  const showPreview = data.showPreview && options.length > 0;
  // The entrance: each piece rises into place. With reduced motion it simply appears.
  const rise = (delay, y = 18, duration = 0.7) => ({
    initial: { opacity: 0, y },
    animate: { opacity: 1, y: 0 },
    transition: reduce ? { duration: 0 } : { duration, delay, ease: EASE },
  });

  return (
    // Vertical parallax: the lights, the grid and the card each slide at their own speed while the page scrolls.
    <ParallaxScene className="on-dark relative isolate overflow-hidden bg-ink">
      <ParallaxLayer shift={150} className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="cz-orb absolute -right-40 -top-56 size-[46rem] opacity-55" />
        <div className="cz-orb absolute -left-52 bottom-[-18rem] size-[36rem] opacity-30" style={{ '--orb': 'var(--cz-accent)' }} />
      </ParallaxLayer>
      <ParallaxLayer shift={70} className="cz-grid pointer-events-none absolute -inset-y-24 inset-x-0 -z-10" aria-hidden="true" />

      <div className={cn('wrap grid items-center gap-12 pb-16 pt-10 sm:pb-20 sm:pt-14 lg:gap-14 lg:pb-28 lg:pt-16', showPreview && 'lg:grid-cols-[1.08fr_1fr]')}>
        <div className={cn(!showPreview && 'max-w-4xl')}>
          <motion.h1 className="display-1 max-w-[12em]" {...rise(0)}>
            {data.heading}
          </motion.h1>
          {data.text && (
            <motion.p className="lede mt-6 max-w-xl" {...rise(0.08)}>
              {data.text}
            </motion.p>
          )}
          <motion.div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap" {...rise(0.16)}>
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
            <motion.dl className="mt-11 grid max-w-xl grid-cols-3 gap-2.5 sm:gap-3 lg:mt-14" {...rise(0.24)}>
              {data.stats.slice(0, 3).map((stat, i) => (
                <div key={`${stat.label}-${i}`} className="flex flex-col-reverse justify-end rounded-card border border-white/10 bg-white/[0.05] px-3.5 py-4 sm:px-5">
                  <dt className="mt-1.5 text-[0.8rem] leading-snug text-white/65 sm:text-sm">{stat.label}</dt>
                  <dd className="font-display text-[1.7rem] leading-none text-white sm:text-[2.15rem]">{stat.value}</dd>
                </div>
              ))}
            </motion.dl>
          )}
        </div>

        {showPreview && (
          <motion.div className="relative" {...rise(0.15, 28, 0.8)}>
            {/* A second sheet of glass and a red light behind the card, drifting more slowly than it */}
            <ParallaxLayer shift={36} className="pointer-events-none absolute inset-0" aria-hidden="true">
              <div className="absolute -right-4 -top-7 h-[72%] w-[82%] rotate-[5deg] rounded-panel border border-white/10 bg-white/[0.04] sm:-right-7" />
              <div className="cz-orb absolute -bottom-20 -left-16 size-72 opacity-45" style={{ '--orb': 'var(--cz-accent)' }} />
            </ParallaxLayer>
            <ParallaxLayer shift={-34} className="relative">
              <LicencePreview title={data.previewTitle} options={options} cta={{ label: data.previewLabel, href: links.preview }} />
            </ParallaxLayer>
          </motion.div>
        )}
      </div>
    </ParallaxScene>
  );
}