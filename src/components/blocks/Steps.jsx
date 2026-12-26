'use client';

import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { ButtonLink } from '@/components/site/primitives';
import { cn } from '@/lib/utils';

const TONES = { white: 'bg-white', mist: 'bg-mist', dark: 'bg-ink on-dark' };

// A real sequence, so the steps are numbered. The line fills as the visitor scrolls through it.
export function Steps({ data, links }) {
  const items = (data.items || []).filter((s) => s.title);
  const listRef = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 0.75', 'end 0.55'] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, restDelta: 0.001 });
  if (!items.length) return null;

  const dark = data.tone === 'dark';

  return (
    <section id={data.anchor || undefined} className={cn('relative py-16 sm:py-20 lg:py-28', TONES[data.tone] || TONES.white)}>
      <div className="wrap grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="lg:sticky lg:top-36 lg:self-start">
          {data.heading && <h2 className="display-2">{data.heading}</h2>}
          {data.text && <p className="lede mt-5 max-w-md">{data.text}</p>}
          {data.ctaLabel && (
            <ButtonLink href={links.cta} variant={dark ? 'primary' : 'ink'} className="mt-8">
              {data.ctaLabel}
            </ButtonLink>
          )}
        </div>

        <ol ref={listRef} className="relative">
          {/* Track and animated fill */}
          <span className={cn('absolute bottom-6 left-[1.3125rem] top-6 w-0.5 -translate-x-1/2 rounded', dark ? 'bg-white/15' : 'bg-line')} aria-hidden="true" />
          <motion.span
            className="absolute bottom-6 left-[1.3125rem] top-6 w-0.5 origin-top -translate-x-1/2 rounded bg-accent"
            style={{ scaleY: reduce ? 1 : progress }}
            aria-hidden="true"
          />

          {items.map((step, i) => (
            <motion.li
              key={`${step.title}-${i}`}
              className="relative grid grid-cols-[2.625rem_1fr] gap-5 pb-9 last:pb-0 sm:gap-7 sm:pb-11"
              initial={reduce ? false : { opacity: 0.35 }}
              whileInView={{ opacity: 1 }}
              viewport={{ margin: '0px 0px -30% 0px', once: true }}
              transition={{ duration: 0.5 }}
            >
              <span
                className={cn(
                  'relative z-10 inline-flex size-[2.625rem] items-center justify-center rounded-full border-2 font-display text-base font-bold tabular-nums',
                  dark ? 'border-white/30 bg-ink text-white' : 'border-ink bg-white text-ink'
                )}
              >
                {i + 1}
              </span>
              <div className="pt-1.5">
                <h3 className="display-3 !text-[1.25rem]">{step.title}</h3>
                {step.text && <p className="mt-2 max-w-xl">{step.text}</p>}
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
