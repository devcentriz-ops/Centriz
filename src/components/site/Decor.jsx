// Decorative pieces: the backdrop of dark sections, and the guilloche rosette of the admin sign-in page.

/**
 * Guilloche rosette made of rotated ellipses. Purely decorative.
 * Shown on the admin sign-in page only: the public site hides it (.cz-rosette-art in globals.css).
 */
export function Rosette({ className = '', lines = 36, spin = false, stroke = 'currentColor' }) {
  const items = Array.from({ length: lines }, (_, i) => (i * 180) / lines);
  return (
    <svg viewBox="-260 -260 520 520" className={`cz-rosette-art ${className}`} aria-hidden="true" fill="none">
      <g className={spin ? 'cz-rosette' : undefined} stroke={stroke} strokeWidth="0.7">
        {items.map((angle) => (
          <ellipse key={angle} rx="250" ry="92" transform={`rotate(${angle})`} />
        ))}
        {items
          .filter((_, i) => i % 2 === 0)
          .map((angle) => (
            <ellipse key={`inner-${angle}`} rx="150" ry="40" transform={`rotate(${angle + 5})`} />
          ))}
        <circle r="250" />
        <circle r="18" />
      </g>
    </svg>
  );
}

/**
 * Background for dark sections: a fine grid that fades towards the edges, and a second glow.
 * (The main blue glow comes from the stylesheet: see ".bg-ink.on-dark" in globals.css.)
 */
export function DarkBackdrop({ compact = false }) {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div className="cz-grid absolute inset-0" />
      {!compact && <div className="cz-orb absolute -left-40 top-1/3 size-[34rem] opacity-25" />}
    </div>
  );
}
