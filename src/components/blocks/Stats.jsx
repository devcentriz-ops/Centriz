'use client';

import { useEffect, useRef, useState } from 'react';
import { animate, useInView, useReducedMotion } from 'motion/react';
import { ParallaxLayer, ParallaxScene } from '@/components/site/Parallax';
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

/**
 * Draws a row of buildings as one SVG path. The same `seed` always gives the same row,
 * so the server and the browser draw an identical picture.
 */
function skyline(seed, { min, max, widest, towers = [] }) {
  let s = seed;
  // A fixed sequence of numbers instead of Math.random(), so every visit draws the same buildings.
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  const base = 300;
  const street = base - Math.round(min * 0.35);
  let x = 0;
  let d = `M0 ${base}`;
  while (x < 1440) {
    const width = Math.round(26 + rand() * (widest - 26));
    const tower = towers.find((t) => t.at >= x && t.at < x + width);
    const r = rand();
    const height = Math.round(tower ? tower.height : min + r * Math.sqrt(r) * (max - min)); // more low buildings than tall ones
    const top = base - height;
    const shape = tower ? 'tower' : ['flat', 'flat', 'step', 'slant', 'crown', 'flat'][Math.floor(rand() * 6)];
    const gap = rand() < 0.22 ? Math.round(4 + rand() * 10) : 0; // a street between some buildings
    const w = width - gap;
    d += `V${street}${gap ? `h${gap}` : ''}`;
    if (shape === 'flat') d += `V${top}h${w}`;
    if (shape === 'slant') {
      const rise = Math.round(Math.min(height * 0.18, 18));
      d += `V${top + rise}l${w} ${-rise}`;
    }
    if (shape === 'step' || shape === 'crown') {
      const inset = Math.round(w * (shape === 'step' ? 0.22 : 0.38));
      const rise = Math.round(height * (shape === 'step' ? 0.16 : 0.1));
      d += `V${top + rise}h${inset}V${top}h${w - 2 * inset}V${top + rise}h${inset}`;
    }
    if (shape === 'tower') {
      // A tall tower: two setbacks and a needle
      const a = Math.round(w * 0.18);
      const b = Math.round(w * 0.14);
      const [y1, y2, y3] = [0.45, 0.24, 0.1].map((f) => top + Math.round(height * f));
      d += `V${y1}h${a}V${y2}h${b}V${y3}L${Math.round(x + gap + w / 2)} ${top}L${x + gap + w - a - b} ${y3}V${y2}h${b}V${y1}h${a}`;
    }
    x += width;
  }
  // The fill carries on below the street so no gap opens while the layer slides.
  return `${d}V${base + 260}H0Z`;
}

const FAR = skyline(11, { min: 70, max: 190, widest: 70, towers: [{ at: 980, height: 285 }, { at: 300, height: 215 }] });
const MIDDLE = skyline(29, { min: 50, max: 140, widest: 66, towers: [{ at: 620, height: 180 }] });
const NEAR = skyline(47, { min: 28, max: 86, widest: 80 });

function Skyline({ d, shift, fill }) {
  return (
    <ParallaxLayer shift={shift} className="pointer-events-none absolute inset-x-0 bottom-0 -z-10" aria-hidden="true">
      <svg viewBox="0 0 1440 300" className="block w-full min-w-[64rem] overflow-visible" style={{ fill }}>
        <path d={d} />
      </svg>
    </ParallaxLayer>
  );
}

export function Stats({ data }) {
  const items = (data.items || []).filter((s) => s.value !== '' && s.label).slice(0, 6);
  if (!items.length) return null;
  const dark = data.tone === 'dark';
  // On the dark background the band is a parallax scene: three rows of buildings and a light, each sliding at its own speed.
  const Band = dark ? ParallaxScene : 'section';

  return (
    <Band className={cn('relative isolate overflow-hidden', TONES[data.tone] || TONES.dark, dark ? 'pb-[clamp(9rem,17vw,16rem)] pt-16 sm:pt-20 lg:pt-28' : 'py-16 sm:py-20 lg:py-24')}>
      {dark && (
        <>
          <ParallaxLayer shift={170} className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
            <div className="cz-orb absolute left-[8%] top-[18%] size-[30rem] opacity-45" />
          </ParallaxLayer>
          <Skyline d={FAR} shift={110} fill="rgb(255 255 255 / 0.05)" />
          <Skyline d={MIDDLE} shift={60} fill="rgb(255 255 255 / 0.07)" />
          <Skyline d={NEAR} shift={18} fill="color-mix(in oklab, var(--cz-ink) 74%, black)" />
        </>
      )}

      <div className="wrap">
        {(data.heading || data.text) && (
          <div className="mb-10 grid gap-4 lg:mb-14 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-16">
            {data.heading && <h2 className="display-2">{data.heading}</h2>}
            {data.text && <p className="lede lg:pb-1.5">{data.text}</p>}
          </div>
        )}
        <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-[repeat(var(--cols),minmax(0,1fr))]" style={{ '--cols': items.length }}>
          {items.map((item, i) => (
            <div
              key={`${item.label}-${i}`}
              className={cn(
                'flex flex-col-reverse justify-end rounded-card p-5 sm:p-7',
                dark ? 'cz-glass-dark' : 'border border-line bg-white',
                // An odd final tile spans the row on small screens so the grid has no hole.
                items.length % 2 === 1 && i === items.length - 1 && 'max-lg:col-span-2'
              )}
            >
              <dt className="mt-2 text-[0.95rem] leading-snug">{item.label}</dt>
              <dd className={cn('font-display text-[2.4rem] leading-none tabular-nums sm:text-[3.1rem]', dark ? 'text-white' : 'text-ink')}>
                <Counter value={item.value} />
                {item.suffix && <span className="text-accent">{item.suffix}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </Band>
  );
}
