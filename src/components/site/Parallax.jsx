'use client';

// Vertical parallax, built on react-spring.
//
// <ParallaxScene> follows how far it has travelled through the screen while the page
// scrolls. Every <ParallaxLayer> inside it slides by its own amount, so layers that are
// "further away" appear to move more slowly than the ones in front.
//
//   <ParallaxScene className="relative overflow-hidden">
//     <ParallaxLayer shift={90} className="absolute inset-0">far background</ParallaxLayer>
//     <ParallaxLayer shift={-30}>something close to the viewer</ParallaxLayer>
//   </ParallaxScene>

import { createContext, useContext, useEffect, useRef } from 'react';
import { animated, useReducedMotion, useSpring } from '@react-spring/web';

const SceneContext = createContext(null);

/** The progress of the scene around a component (a react-spring value from -1 to 1), for effects other than sliding. */
export const useSceneProgress = () => useContext(SceneContext);

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

export function ParallaxScene({ as: Tag = 'section', children, ...props }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  // -1 while the scene is still below the screen, 0 when it is centred, 1 once it has left through the top
  const [{ progress }, api] = useSpring(() => ({ progress: 0, config: { tension: 190, friction: 30, precision: 0.0005 } }));

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    // Visitors who ask their device for less motion get a still picture.
    if (reduce) {
      api.set({ progress: 0 });
      return undefined;
    }

    let frame = 0;
    let onScreen = true;
    let first = true;

    const measure = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const screen = window.innerHeight || 1;
      const value = (screen / 2 - (rect.top + rect.height / 2)) / ((screen + rect.height) / 2);
      api.start({ progress: clamp(value, -1, 1), immediate: first });
      first = false;
    };
    const request = () => {
      if (onScreen && !frame) frame = requestAnimationFrame(measure);
    };

    // Nothing is measured while the scene is far off screen.
    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        request();
      },
      { rootMargin: '25% 0px' }
    );
    observer.observe(el);
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    measure();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [api, reduce]);

  return (
    <SceneContext.Provider value={progress}>
      <Tag ref={ref} {...props}>
        {children}
      </Tag>
    </SceneContext.Provider>
  );
}

/**
 * One layer of a scene. `shift` is how many pixels it slides between the middle of the
 * screen and its edge: positive values lag behind the page (far away), negative values
 * run ahead of it (close up), 0 moves with the page.
 */
export function ParallaxLayer({ shift = 40, style, children, ...props }) {
  const progress = useContext(SceneContext);
  if (!progress) {
    return (
      <div style={style} {...props}>
        {children}
      </div>
    );
  }
  return (
    <animated.div style={{ ...style, y: progress.to((p) => p * shift), willChange: 'transform' }} {...props}>
      {children}
    </animated.div>
  );
}