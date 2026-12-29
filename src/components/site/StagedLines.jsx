'use client';

// Multistage text transition, built on react-spring's useTransition.
//
// A short stack of lines that keeps changing. Every line arrives in three stages
// (it opens up, flips over while it takes its colour, flips back) and leaves in three
// (it turns red, its text closes, the gap it left closes).
//
//   <StagedLines lines={['Trade licence', 'Residence visas', 'Bank account', 'PRO paperwork']} />

import { useEffect, useRef, useState } from 'react';
import { animated, to, useReducedMotion, useTransition } from '@react-spring/web';
import { cn } from '@/lib/utils';

const SPRING = { tension: 280, friction: 30, precision: 0.01 };

export function StagedLines({ lines, show = 3, hold = 2400, className }) {
  const count = Math.min(show, lines.length);
  const all = lines.join('\n');

  // The lines on screen right now. Each gets its own id, so a line that comes back later is treated as new.
  const [stack, setStack] = useState(() => lines.slice(0, count).map((text, i) => ({ id: i, text })));
  const root = useRef(null);
  const reduce = useReducedMotion();

  // The script: take out the line in one place, bring the next line into that place, move on to the next place.
  useEffect(() => {
    const list = all.split('\n');
    if (reduce || list.length <= count) return undefined;

    let timer;
    let onScreen = true;
    let next = count; // the line that comes in next
    let place = 0; // where it goes
    let id = count;

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
    });
    if (root.current) observer.observe(root.current);

    const step = () => {
      // Nothing changes while the stack is off screen or the tab is in the background.
      if (document.hidden || !onScreen) {
        timer = setTimeout(step, 1000);
        return;
      }
      const at = place;
      setStack((now) => now.filter((_, i) => i !== at));
      timer = setTimeout(() => {
        id += 1;
        const arriving = { id, text: list[next] };
        setStack((now) => [...now.slice(0, at), arriving, ...now.slice(at)]);
        next = (next + 1) % list.length;
        place = (at + 1) % count;
        timer = setTimeout(step, hold);
      }, 1700); // long enough for the three leaving stages to finish
    };
    timer = setTimeout(step, hold + 1600);

    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [all, count, hold, reduce]);

  const transitions = useTransition(stack, {
    keys: (item) => item.id,
    // What the server sends and the page opens with: every line settled.
    initial: { open: 1, inner: 1, opacity: 1, flip: 0, tone: 1, out: 0 },
    from: { open: 0, inner: 0, opacity: 0, flip: 0, tone: 0, out: 0 },
    enter: [{ open: 1, inner: 1, opacity: 1 }, { flip: 180, tone: 1 }, { flip: 0 }],
    leave: [{ out: 1 }, { inner: 0 }, { open: 0, opacity: 0 }],
    trail: 110,
    config: SPRING,
  });

  if (count < 1) return null;

  return (
    <div ref={root} className={cn('cz-stage', className)} style={{ '--rows': count }}>
      {/* Screen readers get the whole list once, not a text that keeps changing */}
      <ul className="sr-only">
        {lines.map((text, i) => (
          <li key={`${text}-${i}`}>{text}</li>
        ))}
      </ul>

      <div className="flex h-full flex-col justify-center" aria-hidden="true">
        {transitions((style, item) => (
          // The numbers below drive the stylesheet (.cz-stage-line in globals.css): how far the line is open, how far it has flipped.
          <animated.div className="cz-stage-line" style={{ opacity: style.opacity, '--open': style.open, '--flip': style.flip }}>
            <animated.div className="cz-stage-inner" style={{ '--inner': style.inner }}>
              <span className="relative block whitespace-nowrap">
                <span className="cz-stage-base">{item.text}</span>
                <animated.span className="cz-sheen-accent absolute inset-0" style={{ opacity: to([style.tone, style.out], (tone, out) => tone * (1 - out)) }}>
                  {item.text}
                </animated.span>
                <animated.span className="cz-stage-out absolute inset-0" style={{ opacity: style.out }}>
                  {item.text}
                </animated.span>
              </span>
            </animated.div>
          </animated.div>
        ))}
      </div>
    </div>
  );
}