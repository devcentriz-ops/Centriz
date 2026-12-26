// Decorative marks borrowed from the world of official paperwork:
// a guilloche rosette (the fine line pattern on certificates) and an ink seal.

/** Guilloche rosette made of rotated ellipses. Purely decorative. */
export function Rosette({ className = '', lines = 36, spin = false, stroke = 'currentColor' }) {
  const items = Array.from({ length: lines }, (_, i) => (i * 180) / lines);
  return (
    <svg viewBox="-260 -260 520 520" className={className} aria-hidden="true" fill="none">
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

/** Background for dark hero bands: two faint rosettes and a soft glow. */
export function DarkBackdrop({ compact = false }) {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 80% at 85% 10%, color-mix(in oklab, var(--cz-royal) 70%, transparent) 0%, transparent 70%), radial-gradient(40% 60% at 0% 100%, color-mix(in oklab, var(--cz-accent) 22%, transparent) 0%, transparent 70%)',
        }}
      />
      <Rosette
        spin
        className={
          compact
            ? 'absolute -right-40 -top-56 size-[34rem] text-white/[0.09]'
            : 'absolute -right-56 -top-64 size-[52rem] text-white/[0.09] max-lg:-right-72 max-lg:size-[40rem]'
        }
      />
      {!compact && <Rosette className="absolute -bottom-72 -left-64 size-[36rem] text-white/[0.06]" lines={24} />}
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
