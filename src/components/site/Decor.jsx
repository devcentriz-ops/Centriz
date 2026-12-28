// Decorative marks borrowed from the world of official paperwork:
// ledger columns behind dark sections, an ink seal, and a guilloche rosette.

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

/** Background for dark sections: a soft lift of light and fine ruled columns aligned to the page grid. */
export function DarkBackdrop({ compact = false }) {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div
        className="absolute inset-0"
        style={{
          background: compact
            ? 'radial-gradient(70% 120% at 90% 0%, color-mix(in oklab, var(--cz-ink) 90%, white) 0%, transparent 62%)'
            : 'radial-gradient(65% 90% at 85% 0%, color-mix(in oklab, var(--cz-ink) 89%, white) 0%, transparent 68%)',
        }}
      />
      <div className="wrap absolute inset-0">
        <div className="cz-columns" />
      </div>
    </div>
  );
}

/** Round ink seal with the brand name set on a circle. */
export function Seal({ className = '', brand = 'Centriz' }) {
  const phrase = `${String(brand).toUpperCase()} \u00b7 LICENCE READY \u00b7 `;
  const text = phrase.length <= 28 ? phrase.repeat(2) : phrase;
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <defs>
        <path id="cz-seal-path" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
      </defs>
      <g fill="none" stroke="currentColor">
        <circle cx="60" cy="60" r="57" strokeWidth="2.2" />
        <circle cx="60" cy="60" r="52.5" strokeWidth="0.8" />
        <circle cx="60" cy="60" r="34" strokeWidth="0.8" />
        <circle cx="60" cy="60" r="30.5" strokeWidth="1.6" strokeDasharray="1.5 3" />
        <path d="M47 61.5l9 9 18-20" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <text fill="currentColor" fontSize="7.4" fontWeight="700" style={{ fontFamily: 'var(--cz-font-body)' }}>
        {/* textLength spreads the letters evenly around the full circle */}
        <textPath href="#cz-seal-path" startOffset="0" textLength="274" lengthAdjust="spacing">
          {text}
        </textPath>
      </text>
    </svg>
  );
}
