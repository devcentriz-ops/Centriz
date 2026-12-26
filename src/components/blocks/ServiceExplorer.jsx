'use client';

import { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { DarkBackdrop } from '@/components/site/Decor';
import { SmartLink } from '@/components/site/primitives';
import { cn } from '@/lib/utils';

const EASE = [0.16, 1, 0.3, 1];

// Pick a service group on the left (a scrolling row of tabs on phones) and its
// services appear on the right as tiles. Every panel stays in the HTML, so
// search engines still see all the links.
export function ServiceExplorer({ groups, help, blockId = 'services', onDark = false }) {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const tabs = useRef([]);

  function select(index, focus = false) {
    setActive(index);
    const tab = tabs.current[index];
    if (!tab) return;
    if (focus) tab.focus({ preventScroll: true });
    // On phones the tabs scroll sideways; keep the chosen one in view.
    tab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' });
  }

  function onKeyDown(e) {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    select((active + step + groups.length) % groups.length, true);
  }

  const panel = {
    hide: { opacity: 0, y: reduce ? 0 : 12, transition: { duration: 0 } },
    show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE, staggerChildren: reduce ? 0 : 0.035, delayChildren: 0.04 } },
  };
  const tile = {
    hide: { opacity: 0, y: reduce ? 0 : 10 },
    show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE } },
  };

  return (
    <div
      className={cn(
        'on-dark relative isolate overflow-hidden rounded-panel p-3 shadow-float sm:p-5 lg:p-6',
        onDark ? 'border border-white/15 bg-white/[0.05]' : 'bg-ink'
      )}
    >
      {!onDark && <DarkBackdrop compact />}

      <div className="grid gap-3 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.7fr)] lg:grid-rows-[auto_1fr] lg:gap-x-6 lg:gap-y-5">
        {/* Service groups */}
        <div
          role="tablist"
          aria-label="Service groups"
          onKeyDown={onKeyDown}
          className="-mx-1 flex gap-2 overflow-x-auto px-1 py-1 [scrollbar-width:none] lg:col-start-1 lg:row-start-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:p-0 [&::-webkit-scrollbar]:hidden"
        >
          {groups.map((group, i) => {
            const selected = active === i;
            return (
              <button
                key={`${group.title}-${i}`}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${blockId}-tab-${i}`}
                aria-selected={selected}
                aria-controls={`${blockId}-panel-${i}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => select(i)}
                className={cn(
                  'group/tab relative flex shrink-0 items-center justify-between gap-4 rounded-full px-4 py-2.5 text-left transition-colors duration-200 lg:w-full lg:shrink lg:rounded-card lg:px-5 lg:py-[1.15rem]',
                  selected ? 'text-ink' : 'text-white/80 hover:text-white'
                )}
              >
                {selected ? (
                  <motion.span
                    layoutId={`${blockId}-active-tab`}
                    className="absolute inset-0 rounded-[inherit] bg-white shadow-lift"
                    transition={{ type: 'spring', stiffness: 400, damping: 36 }}
                  />
                ) : (
                  <span className="absolute inset-0 rounded-[inherit] border border-white/12 bg-white/[0.04] transition-colors duration-200 group-hover/tab:border-white/25 group-hover/tab:bg-white/[0.09]" />
                )}

                <span className="relative z-10 min-w-0">
                  <span
                    className="block whitespace-nowrap font-display text-[1rem] font-semibold leading-tight lg:whitespace-normal lg:text-[1.3rem]"
                    style={{ fontStretch: 'var(--cz-display-stretch)', letterSpacing: 'var(--cz-display-tracking)' }}
                  >
                    {group.title}
                  </span>
                  {group.links.length > 0 && (
                    <span className={cn('mt-1 hidden text-sm lg:block', selected ? 'text-muted' : 'text-white/55')}>
                      {group.links.length} service{group.links.length === 1 ? '' : 's'}
                    </span>
                  )}
                </span>

                <span
                  className={cn(
                    'relative z-10 hidden size-9 shrink-0 items-center justify-center rounded-full transition-all duration-300 lg:inline-flex',
                    selected ? 'bg-accent text-white' : 'border border-white/20 text-white/60 group-hover/tab:translate-x-0.5 group-hover/tab:text-white'
                  )}
                  aria-hidden="true"
                >
                  <ArrowRight className="size-4" />
                </span>
              </button>
            );
          })}
        </div>

        {/* Services in the chosen group */}
        <div className="min-w-0 rounded-card border border-white/12 bg-white/[0.06] p-5 backdrop-blur-xl sm:p-7 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:min-h-[30rem] lg:p-8">
          {groups.map((group, i) => (
            <motion.div
              key={`${group.title}-${i}`}
              role="tabpanel"
              id={`${blockId}-panel-${i}`}
              aria-labelledby={`${blockId}-tab-${i}`}
              hidden={active !== i}
              variants={panel}
              initial={false}
              animate={active === i ? 'show' : 'hide'}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
                <div className="min-w-0">
                  <h3 className="display-3 !text-[clamp(1.5rem,1vw+1.25rem,2rem)]">{group.title}</h3>
                  {group.text && <p className="mt-2 max-w-xl text-white/75">{group.text}</p>}
                </div>
                <SmartLink href={group.href} className="btn btn-primary btn-sm hidden shrink-0 sm:inline-flex">
                  Explore {group.title}
                </SmartLink>
              </div>

              {group.links.length > 0 && (
                <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                  {group.links.map((link, l) => (
                    <motion.li key={`${link.label}-${l}`} variants={tile}>
                      <SmartLink
                        href={link.href}
                        className="group/tile flex h-full min-h-[3.25rem] items-center justify-between gap-3 rounded-ctl border border-white/12 bg-white/[0.05] px-4 py-3 text-[0.95rem] font-medium leading-snug text-white/90 transition-colors duration-200 hover:border-white hover:bg-white hover:text-ink focus-visible:border-white focus-visible:bg-white focus-visible:text-ink"
                      >
                        {link.label}
                        <ArrowUpRight
                          className="size-4 shrink-0 text-white/40 transition-all duration-200 group-hover/tile:-translate-y-0.5 group-hover/tile:translate-x-0.5 group-hover/tile:text-accent group-focus-visible/tile:text-accent"
                          aria-hidden="true"
                        />
                      </SmartLink>
                    </motion.li>
                  ))}
                </ul>
              )}

              <SmartLink href={group.href} className="btn btn-primary mt-5 w-full sm:hidden">
                Explore {group.title}
              </SmartLink>
            </motion.div>
          ))}
        </div>

        {/* A way forward for visitors who cannot tell which service they need */}
        {help?.label && (
          <div className="rounded-card border border-dashed border-white/20 p-5 lg:col-start-1 lg:row-start-2 lg:self-end">
            <p className="font-semibold text-white">Not sure where to start?</p>
            <p className="mt-1 text-[0.95rem] leading-snug text-white/70">Tell us about your business and we will point you to the right service.</p>
            <SmartLink
              href={help.href}
              className="group/help mt-3 inline-flex items-center gap-2 font-semibold text-white underline decoration-accent decoration-2 underline-offset-[6px] transition-colors hover:decoration-white"
            >
              {help.label}
              <ArrowRight className="size-4 transition-transform duration-200 group-hover/help:translate-x-1" aria-hidden="true" />
            </SmartLink>
          </div>
        )}
      </div>
    </div>
  );
}