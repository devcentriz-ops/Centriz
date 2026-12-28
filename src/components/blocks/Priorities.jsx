'use client';

// "What matters most?" A draggable list, built on react-spring and use-gesture.
// The visitor drags their priorities into order and a suggested kind of company
// (mainland, free zone or offshore) updates beside the list as they go.

import { useMemo, useRef, useState } from 'react';
import { animated, useReducedMotion, useSprings, useTransition } from '@react-spring/web';
import { useDrag } from '@use-gesture/react';
import { GripVertical } from 'lucide-react';
import { ButtonLink } from '@/components/site/primitives';
import { moveItem, OUTCOME_NAMES, OUTCOMES, recommend } from '@/lib/priorities';
import { cn } from '@/lib/utils';

const ROW = 64; // height of one row, in pixels
const GAP = 10; // space between rows
const PITCH = ROW + GAP;
const SPRING = { tension: 330, friction: 30 };

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

// Where every row should be. The row being dragged follows the pointer and is lifted off the page;
// the others spring to the place the current order gives them.
const place = (order, dragged) => (index) =>
  dragged && dragged.index === index
    ? { y: dragged.y, scale: 1.03, lift: 1, immediate: (key) => key === 'y' }
    : { y: order.indexOf(index) * PITCH, scale: 1, lift: 0, immediate: false };

export function Priorities({ data, links, blockId }) {
  const hintId = `${blockId || 'cz-priorities'}-hint`;
  const items = useMemo(() => (data.items || []).filter((item) => item?.label).slice(0, 8), [data.items]);
  const start = useMemo(() => items.map((_, i) => i), [items]);

  const [order, setOrder] = useState(start); // item indexes from top to bottom, as shown right now
  const settled = useRef(start); // the order at the last drop
  const [message, setMessage] = useState(''); // read out by screen readers after a move

  // Visitors who ask their device for less motion get rows that jump straight into place.
  useReducedMotion();

  const [springs, api] = useSprings(items.length, (index) => ({ ...place(start)(index), config: SPRING }));

  const result = useMemo(() => recommend(items, order), [items, order]);
  const { winner } = result;
  const reasons = { mainland: data.mainlandText, freezone: data.freezoneText, offshore: data.offshoreText };

  const bars = useSprings(
    OUTCOMES.length,
    OUTCOMES.map((key) => ({ share: result.shares[key], config: { tension: 220, friction: 26 } }))
  );

  // The suggestion fades over to the new one when the order tips it
  const suggestion = useTransition(winner, {
    initial: { opacity: 1, y: 0 },
    from: { opacity: 0, y: 12 },
    enter: { opacity: 1, y: 0 },
    leave: { opacity: 0, y: -12 },
    exitBeforeEnter: true,
    config: { tension: 320, friction: 28 },
  });

  function announce(index, position, next) {
    const pick = recommend(items, next).winner;
    setMessage(`${items[index].label}: now number ${position + 1} of ${items.length}.${pick ? ` Suggested setup: ${OUTCOME_NAMES[pick]}.` : ''}`);
  }

  const bind = useDrag(
    ({ args: [index], first, active, tap, canceled, movement: [, my], event, cancel }) => {
      // A press that never moved, or a drag that was called off: put everything back.
      if (tap || canceled) {
        api.start(place(settled.current));
        return;
      }
      // On touch screens a drag starts on the handle only, so the page can still be scrolled past the list.
      if (first && event.pointerType === 'touch' && !event.target.closest?.('[data-grip]')) {
        cancel();
        return;
      }

      const from = settled.current.indexOf(index);
      const y = clamp(from * PITCH + my, -PITCH * 0.4, (items.length - 1) * PITCH + PITCH * 0.4);
      const to = clamp(Math.round(y / PITCH), 0, items.length - 1);
      const next = moveItem(settled.current, from, to);

      api.start(place(next, active ? { index, y } : null));
      setOrder((current) => (current.join() === next.join() ? current : next));

      if (!active) {
        settled.current = next;
        if (to !== from) announce(index, to, next);
      }
    },
    { filterTaps: true, pointer: { keys: false } }
  );

  // Keyboard: the up and down arrow keys move the focused row one place.
  function onGripKey(event, index) {
    const step = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0;
    if (!step) return;
    event.preventDefault();
    const from = settled.current.indexOf(index);
    const to = clamp(from + step, 0, items.length - 1);
    if (to === from) return;
    const next = moveItem(settled.current, from, to);
    settled.current = next;
    setOrder(next);
    api.start(place(next));
    announce(index, to, next);
  }

  // Pass the suggestion on to the cost calculator, which starts with it selected.
  function rememberChoice() {
    if (!winner) return;
    window.__czJurisdiction = OUTCOME_NAMES[winner];
    window.dispatchEvent(new CustomEvent('cz:jurisdiction', { detail: OUTCOME_NAMES[winner] }));
  }

  if (items.length < 2) return null;
  const mist = data.tone === 'mist';

  return (
    <section id={data.anchor || undefined} className={cn('relative py-16 sm:py-20 lg:py-28', mist ? 'bg-mist' : 'bg-white')}>
      <div className="wrap grid gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:items-start lg:gap-16">
        <div>
          {data.heading && <h2 className="display-2">{data.heading}</h2>}
          {data.text && <p className="lede mt-4 max-w-xl">{data.text}</p>}

          <p id={hintId} className="mt-7 flex items-center gap-2 text-sm text-muted">
            <GripVertical className="size-4 shrink-0" aria-hidden="true" />
            <span>
              Drag the rows into your order. The top of the list counts the most.
              <span className="sr-only"> With a keyboard, move to a row&apos;s handle and press the up or down arrow key.</span>
            </span>
          </p>

          <div className="relative mt-4" style={{ height: items.length * PITCH - GAP }}>
            {/* The place numbers stay where they are; the rows move past them */}
            {items.map((_, i) => (
              <span
                key={i}
                className={cn('absolute left-0 flex w-9 items-center justify-center font-display text-[0.95rem] tabular-nums', i === 0 ? 'text-royal' : 'text-muted')}
                style={{ top: i * PITCH, height: ROW }}
                aria-hidden="true"
              >
                {i + 1}
              </span>
            ))}

            <ul>
              {springs.map(({ y, scale, lift }, index) => {
                const item = items[index];
                const position = order.indexOf(index);
                return (
                  <animated.li
                    key={index}
                    {...bind(index)}
                    className={cn(
                      'cz-drag-row absolute left-11 right-0 top-0 flex cursor-grab select-none items-center gap-3 rounded-card border bg-white pl-4 pr-1.5 active:cursor-grabbing sm:pl-5',
                      position === 0 ? 'border-royal/45' : 'border-line'
                    )}
                    style={{
                      height: ROW,
                      y,
                      scale,
                      zIndex: lift.to((v) => (v > 0.02 ? 2 : 0)),
                      '--lift': lift, // 0 at rest, 1 when picked up: the stylesheet turns it into the shadow (.cz-drag-row)
                    }}
                  >
                    <span className="line-clamp-2 flex-1 text-[0.95rem] font-semibold leading-snug text-ink sm:text-base">{item.label}</span>
                    {OUTCOME_NAMES[item.favours] && (
                      <span className="hidden shrink-0 rounded-full bg-mist px-2.5 py-1 text-[0.78rem] font-medium text-muted sm:block">{OUTCOME_NAMES[item.favours]}</span>
                    )}
                    <button
                      type="button"
                      data-grip
                      aria-label={`${item.label}. Number ${position + 1} of ${items.length}.`}
                      aria-describedby={hintId}
                      onKeyDown={(event) => onGripKey(event, index)}
                      className="inline-flex size-11 shrink-0 cursor-grab touch-none items-center justify-center rounded-full text-muted transition-colors hover:bg-mist hover:text-ink active:cursor-grabbing"
                    >
                      <GripVertical className="size-5" aria-hidden="true" />
                    </button>
                  </animated.li>
                );
              })}
            </ul>
          </div>
          <p className="sr-only" aria-live="polite">
            {message}
          </p>
        </div>

        {/* The suggestion */}
        <div className="on-dark relative isolate overflow-hidden rounded-panel bg-ink p-7 shadow-float sm:p-9 lg:sticky lg:top-28">
          <p className="text-sm text-white/65">Your order points to</p>
          <div className="mt-1 min-h-[10.5rem] sm:min-h-[9.5rem]">
            {suggestion((style, key) =>
              key ? (
                <animated.div style={style}>
                  <p className="display-2 text-white">{OUTCOME_NAMES[key]}</p>
                  {reasons[key] && <p className="mt-3 leading-relaxed">{reasons[key]}</p>}
                </animated.div>
              ) : null
            )}
          </div>

          <div className="mt-6 space-y-2.5 border-t border-white/12 pt-6">
            {OUTCOMES.map((key, i) => (
              <div key={key} className="grid grid-cols-[5.25rem_1fr] items-center gap-3 text-sm">
                <span className={key === winner ? 'font-semibold text-white' : 'text-white/65'}>{OUTCOME_NAMES[key]}</span>
                <span className="h-2 overflow-hidden rounded-full bg-white/10">
                  <animated.span
                    className={cn('block h-full rounded-full transition-colors duration-300', key === winner ? 'bg-white' : 'bg-white/35')}
                    style={{ width: bars[i].share.to((v) => `${(v * 100).toFixed(1)}%`) }}
                  />
                </span>
              </div>
            ))}
          </div>

          {result.because && (
            <p className="mt-5 text-sm text-white/65">
              Mostly because &ldquo;{result.because.label}&rdquo; is number {result.because.position + 1} on your list.
            </p>
          )}

          {data.ctaLabel && (
            <ButtonLink href={links.cta} variant="primary" className="mt-7 w-full" onClick={rememberChoice}>
              {data.ctaLabel}
            </ButtonLink>
          )}
          {data.footnote && <p className="mt-4 text-[0.82rem] leading-snug text-white/60">{data.footnote}</p>}
        </div>
      </div>
    </section>
  );
}