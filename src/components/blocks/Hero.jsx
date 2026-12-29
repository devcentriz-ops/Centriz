'use client';

import { Fragment, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { animated, useSpring } from '@react-spring/web';
import { ParallaxLayer, ParallaxScene, useSceneProgress } from '@/components/site/Parallax';
import { StagedLines } from '@/components/site/StagedLines';
import { ButtonLink, SmartLink } from '@/components/site/primitives';
import { WhatsAppIcon } from '@/components/icons';
import { headlineGroups, plainHeadline } from '@/lib/headline';
import { cn, lines } from '@/lib/utils';

const EASE = [0.16, 1, 0.3, 1];

const ROWS = [
  ['legalForm', 'Legal form'],
  ['issuedBy', 'Issued by'],
  ['scope', 'Where you can trade'],
  ['ownership', 'Ownership'],
  ['office', 'Office'],
  ['visas', 'Residence visas'],
];

// Where the proof points float on very wide screens: two on the left, one on the right,
// each at its own depth (shift) and with a slight lean.
const FLOAT = [
  { place: 'left-2 -top-6', lean: '-rotate-3', shift: -46 },
  { place: 'right-4 top-1/2 -mt-12', lean: 'rotate-2', shift: 34 },
  { place: 'bottom-0 left-28', lean: 'rotate-2', shift: -22 },
];

/** The headline arrives one word at a time, each word rising out of its own line. */
function Headline({ text, reduce }) {
  const groups = headlineGroups(text);
  return (
    <h1 className="display-1 mx-auto max-w-[12em] lg:max-w-[15.5em]" aria-label={plainHeadline(text)}>
      {groups.map((group, i) => (
        <Fragment key={i}>
          {/* The outer span is the "line" the word rises out of */}
          <span className="-my-[0.12em] inline-block overflow-hidden py-[0.12em] align-bottom" aria-hidden="true">
            <motion.span
              className="inline-block"
              initial={{ y: '115%' }}
              animate={{ y: 0 }}
              transition={reduce ? { duration: 0 } : { duration: 0.8, delay: 0.1 + i * 0.05, ease: EASE }}
            >
              {group.map((piece, p) => (
                <span key={p} className={piece.marked ? 'cz-sheen-accent' : 'cz-sheen'}>
                  {piece.text}
                </span>
              ))}
            </motion.span>
          </span>{' '}
        </Fragment>
      ))}
    </h1>
  );
}

/** A figure such as "12+", "9K+" or "5.0" that counts up from zero when the page opens. */
function CountUp({ value, delay = 0 }) {
  const match = /^(\D*)(\d[\d.,]*)(.*)$/.exec(String(value));
  const target = match ? Number.parseFloat(match[2].replace(/,/g, '')) : Number.NaN;
  const countable = Number.isFinite(target);
  const decimals = match ? (match[2].split('.')[1] || '').length : 0;
  // The server sends the real figure; the count starts once the page is live in the browser.
  const [{ n }, api] = useSpring(() => ({ n: countable ? target : 0, config: { tension: 70, friction: 24 } }));

  useEffect(() => {
    if (countable) api.start({ from: { n: 0 }, to: { n: target }, delay });
  }, [api, countable, target, delay]);

  if (!countable) return String(value);
  return (
    <>
      <span aria-hidden="true">
        {match[1]}
        <animated.span>{n.to((v) => v.toFixed(decimals))}</animated.span>
        {match[3]}
      </span>
      <span className="sr-only">{String(value)}</span>
    </>
  );
}

/** Two rows of service labels gliding past in opposite directions, from edge to edge of the screen. */
function ServiceStrip({ items }) {
  const half = Math.ceil(items.length / 2);
  const rows = [items.slice(0, half), items.slice(half)];
  return (
    <div className="cz-marquee-mask relative left-1/2 w-screen -translate-x-1/2 space-y-3 overflow-hidden">
      {rows.map((row, r) => (
        <div key={r} className={cn('cz-marquee flex w-max gap-3', r === 1 && 'cz-marquee-reverse')}>
          {/* Four copies, so the row never runs out while it loops. Only the first is read out. */}
          {[0, 1, 2, 3].map((copy) => (
            <ul key={copy} className="flex shrink-0 gap-3" aria-hidden={copy > 0 || undefined}>
              {row.map((label, i) => (
                <li key={`${label}-${i}`} className="inline-flex items-center gap-2.5 whitespace-nowrap rounded-full border border-white/12 bg-white/[0.06] px-4 py-2 text-[0.9rem] text-white/85">
                  <span className={cn('size-1.5 rounded-full', (i + r) % 2 ? 'bg-accent' : 'bg-[var(--cz-glow)]')} aria-hidden="true" />
                  {label}
                </li>
              ))}
            </ul>
          ))}
        </div>
      ))}
    </div>
  );
}

/** Leans its content back while it is low on the screen, and stands it up as it is scrolled into view. */
function TiltIn({ children }) {
  return (
    // A scene of its own: its progress is -1 while the card is below the screen and 0 at the middle.
    <ParallaxScene as="div">
      <Tilted>{children}</Tilted>
    </ParallaxScene>
  );
}

function Tilted({ children }) {
  const progress = useSceneProgress();
  return (
    <animated.div className="cz-tilt" style={{ '--tilt': progress.to((p) => Math.min(Math.max((-p - 0.15) * 1.4, 0), 1)) }}>
      {children}
    </animated.div>
  );
}

/**
 * The licence selector: a glass panel with a sliding switch between the three kinds of company.
 * On phones the facts are a list; on wide screens the panel stretches out and they become six tiles.
 */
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
    <div className="cz-glass-dark cz-beam rounded-panel p-5 text-left sm:p-7 lg:p-9">
      <div className="lg:flex lg:items-center lg:justify-between lg:gap-10">
        <div className="flex items-baseline justify-between gap-4 lg:justify-start lg:gap-5">
          <p id="cz-preview-title" className="font-display text-[1.2rem] leading-tight text-white sm:text-[1.35rem] lg:text-[1.6rem]">
            {title}
          </p>
          <span lang="ar" dir="rtl" className="cz-arabic shrink-0 text-[0.8rem] text-white/55 lg:text-[0.9rem]">
            رخصة تجارية
          </span>
        </div>

        {/* The switch: a white pill slides to the chosen option */}
        <div
          role="tablist"
          aria-labelledby="cz-preview-title"
          onKeyDown={onKeyDown}
          className="mt-5 grid rounded-full bg-white/[0.08] p-1 lg:mt-0 lg:w-[25rem] lg:shrink-0"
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
      </div>

      <div id="cz-preview-panel" role="tabpanel" aria-labelledby={`cz-tab-${active}`} className="mt-3 lg:mt-7">
        <dl className="lg:grid lg:grid-cols-3 lg:gap-3.5">
          {ROWS.map(([key, label], r) => (
            <div
              key={key}
              className="grid grid-cols-[7.25rem_1fr] gap-3 border-b border-white/10 py-3 sm:grid-cols-[9rem_1fr] lg:block lg:min-h-[6.75rem] lg:rounded-2xl lg:border lg:bg-white/[0.045] lg:p-5"
            >
              <dt className="text-sm text-white/60 lg:mb-2">{label}</dt>
              <dd className="relative min-h-[1.5rem] text-[0.95rem] font-semibold leading-snug text-white lg:text-[1.05rem]">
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

        <div className="lg:mt-6 lg:flex lg:items-center lg:justify-between lg:gap-10">
          <p className="mt-4 min-h-[2.75rem] text-sm leading-snug text-white/75 lg:mt-0 lg:min-h-0 lg:text-[0.98rem]">
            <span className="font-semibold text-white">Best for: </span>
            {current.bestFor}
          </p>
          {cta.label && (
            <ButtonLink href={cta.href} variant="ink" className="mt-5 w-full lg:mt-0 lg:w-auto lg:shrink-0" onClick={rememberChoice}>
              {cta.label}
            </ButtonLink>
          )}
        </div>
      </div>
    </div>
  );
}

export function Hero({ data, links }) {
  const reduce = useReducedMotion();
  const options = (data.options || []).filter((o) => o.name);
  const showPreview = data.showPreview && options.length > 0;
  const stats = (data.stats || []).filter((s) => s.value && s.label).slice(0, 3);
  const chips = lines(data.chips);
  const showStrip = chips.length >= 4;
  const staged = lines(data.stageLines);
  const showStaged = staged.length >= 2;
  const viaWhatsApp = /wa\.me/i.test(links.secondary || '');

  // The entrance: each piece rises into place. With reduced motion it simply appears.
  const rise = (delay, y = 18, duration = 0.7) => ({
    initial: { opacity: 0, y },
    animate: { opacity: 1, y: 0 },
    transition: reduce ? { duration: 0 } : { duration, delay, ease: EASE },
  });

  return (
    // Vertical parallax: the lights, the grid and the panel each slide at their own speed while the page scrolls.
    <ParallaxScene className="cz-hero on-dark relative isolate overflow-hidden bg-ink">
      {/* Lights that drift on their own as well as with the scroll */}
      <ParallaxLayer shift={150} className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="cz-orb cz-float-a absolute -right-36 -top-44 size-[36rem] opacity-70 lg:-right-24 lg:-top-64 lg:size-[52rem] lg:opacity-60" />
        <div className="cz-orb cz-float-b absolute -left-48 top-[17rem] size-[27rem] opacity-45 lg:-left-40 lg:top-[9rem] lg:size-[40rem] lg:opacity-40" style={{ '--orb': 'var(--cz-accent)' }} />
        <div className="cz-orb cz-float-a absolute -right-44 top-[40rem] size-[26rem] opacity-55 lg:left-1/2 lg:right-auto lg:top-[30rem] lg:size-[44rem] lg:-translate-x-1/2 lg:opacity-45" />
      </ParallaxLayer>
      <ParallaxLayer shift={70} className="cz-grid pointer-events-none absolute -inset-y-24 inset-x-0 -z-10" aria-hidden="true" />

      {/* Everything is centred, on phones and on wide screens alike */}
      <div className="cz-hero-pad wrap pb-16 pt-7 text-center sm:pb-20 sm:pt-12 lg:pb-28 lg:pt-10">
        {data.badge && (
          <motion.p className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.07] py-1.5 pl-3 pr-4 text-[0.84rem] font-medium text-white/85 backdrop-blur-md lg:mb-6 lg:text-[0.9rem]" {...rise(0)}>
            <span className="relative flex size-2" aria-hidden="true">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
            </span>
            {data.badge}
          </motion.p>
        )}

        <Headline text={data.heading} reduce={reduce} />

        {/* Multistage text: three lines that keep changing, each one flipping in */}
        {showStaged && (
          <motion.div className="relative mt-6 lg:mt-7" {...rise(0.35)}>
            {data.stageLabel && <p className="mb-1 text-[0.95rem] text-white/65 lg:mb-1.5 lg:text-[1.05rem]">{data.stageLabel}</p>}
            <StagedLines lines={staged} />

            {/* Very wide screens: the proof points float beside the changing lines as glass cards */}
            {stats.length > 0 && (
              <dl className="hidden xl:block">
                {stats.map((stat, i) => (
                  <ParallaxLayer key={`${stat.label}-${i}`} shift={FLOAT[i].shift} className={cn('absolute', FLOAT[i].place)}>
                    <div className={cn('cz-proof cz-glass-dark cz-bob flex w-[12.5rem] flex-col-reverse rounded-2xl px-5 py-4 text-left', FLOAT[i].lean)} style={{ animationDelay: `${i * -2.2}s` }}>
                      <dt className="mt-1.5 text-[0.86rem] leading-snug text-white/70">{stat.label}</dt>
                      <dd className="font-display text-[2rem] leading-none tabular-nums text-white">
                        <CountUp value={stat.value} delay={900 + i * 160} />
                      </dd>
                    </div>
                  </ParallaxLayer>
                ))}
              </dl>
            )}
          </motion.div>
        )}

        {data.text && (
          <motion.p className="lede mx-auto mt-5 max-w-xl lg:max-w-3xl" {...rise(0.42)}>
            {data.text}
          </motion.p>
        )}

        <motion.div className={cn('mt-8 flex gap-3 sm:justify-center lg:mt-7', !viaWhatsApp && 'flex-col sm:flex-row')} {...rise(0.5)}>
          <ButtonLink href={links.primary} variant="primary" className="cz-shine flex-1 sm:flex-none">
            {data.primaryLabel}
          </ButtonLink>
          {data.secondaryLabel &&
            (viaWhatsApp ? (
              // On phones the WhatsApp button is a round icon beside the main button; from tablets up it shows its words.
              <SmartLink href={links.secondary} aria-label={data.secondaryLabel} className="btn btn-ghost-light w-[3.125rem] shrink-0 !px-0 sm:w-auto sm:!px-[1.65rem]">
                <WhatsAppIcon className="size-5" />
                <span className="hidden sm:inline">{data.secondaryLabel}</span>
              </SmartLink>
            ) : (
              <ButtonLink href={links.secondary} variant="ghost-light">
                {data.secondaryLabel}
              </ButtonLink>
            ))}
        </motion.div>

        {stats.length > 0 && (
          <motion.dl
            className={cn('mx-auto mt-9 grid max-w-md divide-x divide-white/12 rounded-card border border-white/12 bg-white/[0.05] backdrop-blur-md lg:mt-11 lg:max-w-2xl', showStaged && 'xl:hidden')}
            style={{ gridTemplateColumns: `repeat(${stats.length}, minmax(0, 1fr))` }}
            {...rise(0.6)}
          >
            {stats.map((stat, i) => (
              <div key={`${stat.label}-${i}`} className="flex flex-col-reverse justify-end px-2.5 py-4 sm:px-5 lg:py-5">
                <dt className="mt-1.5 text-[0.78rem] leading-snug text-white/65 sm:text-sm">{stat.label}</dt>
                <dd className="font-display text-[1.65rem] leading-none tabular-nums text-white sm:text-[2.1rem]">
                  <CountUp value={stat.value} delay={700 + i * 140} />
                </dd>
              </div>
            ))}
          </motion.dl>
        )}

        {showStrip && (
          <motion.div className="mt-10 lg:mt-12" {...rise(0.7)}>
            <ServiceStrip items={chips} />
          </motion.div>
        )}

        {showPreview && (
          <motion.div className="relative mx-auto mt-10 max-w-lg lg:mt-16 lg:max-w-5xl" {...rise(0.3, 28, 0.8)}>
            {/* Behind the panel: on phones a second sheet of glass, on wide screens two lights it seems to float on */}
            <ParallaxLayer shift={36} className="pointer-events-none absolute inset-0" aria-hidden="true">
              <div className="absolute -right-4 -top-7 h-[72%] w-[82%] rotate-[5deg] rounded-panel border border-white/10 bg-white/[0.04] sm:-right-7 lg:hidden" />
              <div className="cz-orb absolute -bottom-20 -left-16 size-72 opacity-45 lg:-bottom-28 lg:-left-28 lg:size-[30rem] lg:opacity-40" style={{ '--orb': 'var(--cz-accent)' }} />
              <div className="cz-orb absolute -right-28 -top-24 hidden size-[30rem] opacity-50 lg:block" />
            </ParallaxLayer>
            <ParallaxLayer shift={-34} className="relative">
              <TiltIn>
                <LicencePreview title={data.previewTitle} options={options} cta={{ label: data.previewLabel, href: links.preview }} />
              </TiltIn>
            </ParallaxLayer>
          </motion.div>
        )}
      </div>
    </ParallaxScene>
  );
}