'use client';

import { useEffect, useRef, useState } from 'react';
import { animate, useInView, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';

const TONES = { white: 'bg-white', mist: 'bg-mist', dark: 'bg-ink on-dark' };

function Counter({ value }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -12% 0px' });
  const reduce = useReducedMotion();
  const target = Number.parseFloat(String(value).replace(/,/g, ''));
  const numeric = Number.isFinite(target);
  const decimals = numeric ? (String(value).split('.')[1] || '').length : 0;

  // The server renders the real figure (good for search engines and no-JS visitors).
  // Once the page is interactive the number is reset and counts up when scrolled into view.
  const [display, setDisplay] = useState(String(value));

  useEffect(() => {
    if (numeric && !reduce) setDisplay((0).toFixed(decimals));
  }, [numeric, reduce, decimals]);

  useEffect(() => {
    if (!numeric || reduce || !inView) return undefined;
    const controls = animate(0, target, {
      duration: 1.4,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(v.toFixed(decimals)),
    });
    return () => controls.stop();
  }, [inView, numeric, target, decimals, reduce]);

  return (
    <span ref={ref}>
      <span aria-hidden="true">{display}</span>
      <span className="sr-only">{String(value)}</span>
    </span>
  );
}

export function Stats({ data }) {
  const items = (data.items || []).filter((s) => s.value !== '' && s.label).slice(0, 6);
  if (!items.length) return null;
  const dark = data.tone === 'dark';

  return (
    <section className={cn('relative py-16 sm:py-20 lg:py-24', TONES[data.tone] || TONES.dark)}>
      <div className="wrap">
        {(data.heading || data.text) && (
          <div className="mb-10 grid gap-4 lg:mb-14 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-16">
            {data.heading && <h2 className="display-2">{data.heading}</h2>}
            {data.text && <p className="lede lg:pb-1.5">{data.text}</p>}
          </div>
        )}
        <dl
          className={cn(
            'grid grid-cols-2 gap-px overflow-hidden rounded-panel border lg:grid-cols-[repeat(var(--cols),minmax(0,1fr))]',
            dark ? 'border-white/15 bg-white/15' : 'border-line bg-line'
          )}
          style={{ '--cols': items.length }}
        >
          {items.map((item, i) => (
            <div
              key={`${item.label}-${i}`}
              className={cn(
                'flex flex-col-reverse justify-end p-6 sm:p-8',
                dark ? 'bg-ink' : 'bg-white',
                // An odd final cell spans the row on small screens so the grid has no hole.
                items.length % 2 === 1 && i === items.length - 1 && 'max-lg:col-span-2'
              )}
            >
              <dt className="mt-2 text-[0.95rem] leading-snug">{item.label}</dt>
              <dd
                className={cn('font-display text-[2.6rem] font-bold leading-none tabular-nums sm:text-[3.25rem]', dark ? 'text-white' : 'text-ink')}
                style={{ fontStretch: 'var(--cz-display-stretch)', letterSpacing: 'var(--cz-display-tracking)' }}
              >
                <Counter value={item.value} />
                {item.suffix && <span className="text-accent">{item.suffix}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
