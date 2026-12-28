// Theme options offered in Admin → Appearance, and the CSS they produce.

// `weight` is the weight headlines are set in: serifs read best lighter than grotesques.
export const HEADING_FONTS = {
  jakarta: { label: 'Plus Jakarta Sans', stack: "'Plus Jakarta Sans Variable', system-ui, -apple-system, 'Segoe UI', sans-serif", stretch: '100%', tracking: '-0.032em', weight: 700 },
  newsreader: { label: 'Newsreader (serif)', stack: "'Newsreader Variable', Georgia, 'Times New Roman', serif", stretch: '100%', tracking: '-0.02em', weight: 500 },
  fraunces: { label: 'Fraunces (serif)', stack: "'Fraunces Variable', Georgia, serif", stretch: '100%', tracking: '-0.02em', weight: 560 },
  bricolage: { label: 'Bricolage Grotesque', stack: "'Bricolage Grotesque Variable', 'Hanken Grotesk Variable', system-ui, sans-serif", stretch: '88%', tracking: '-0.014em', weight: 680 },
  readex: { label: 'Readex Pro', stack: "'Readex Pro Variable', system-ui, sans-serif", stretch: '100%', tracking: '-0.03em', weight: 600 },
  instrument: { label: 'Instrument Sans', stack: "'Instrument Sans Variable', system-ui, sans-serif", stretch: '90%', tracking: '-0.025em', weight: 660 },
  hanken: { label: 'Hanken Grotesk', stack: "'Hanken Grotesk Variable', system-ui, sans-serif", stretch: '100%', tracking: '-0.025em', weight: 680 },
};

export const BODY_FONTS = {
  jakarta: { label: 'Plus Jakarta Sans', stack: "'Plus Jakarta Sans Variable', system-ui, -apple-system, 'Segoe UI', sans-serif" },
  hanken: { label: 'Hanken Grotesk', stack: "'Hanken Grotesk Variable', system-ui, -apple-system, 'Segoe UI', sans-serif" },
  instrument: { label: 'Instrument Sans', stack: "'Instrument Sans Variable', system-ui, -apple-system, 'Segoe UI', sans-serif" },
  readex: { label: 'Readex Pro', stack: "'Readex Pro Variable', system-ui, -apple-system, 'Segoe UI', sans-serif" },
};

export const RADII = {
  sharp: { label: 'Sharp', sm: '2px', md: '4px', lg: '6px', btn: '2px' },
  soft: { label: 'Soft', sm: '8px', md: '14px', lg: '22px', btn: '10px' },
  round: { label: 'Round', sm: '12px', md: '20px', lg: '32px', btn: '9999px' }, // pill buttons
};

// Raise this number whenever the default look changes. A theme saved under an older
// number is replaced once by the defaults below (see mergeSettings in settings-defaults.js);
// after that, whatever is saved in Admin → Appearance is kept.
export const THEME_VERSION = 3;

// The look the site ships with: the logo's blue and red on deep navy, a modern sans, round corners.
export const THEME_DEFAULT = {
  version: THEME_VERSION,
  ink: '#0c1638', // headings and dark sections
  royal: '#20409a', // the logo blue: links, icons, highlights
  accent: '#dc2b4a', // the logo red, a shade deeper so white button text stays readable
  headingFont: 'jakarta',
  bodyFont: 'jakarta',
  radius: 'round', // sharp | soft | round
};

const HEX = /^#[0-9a-fA-F]{6}$/;
export const isHex = (v) => typeof v === 'string' && HEX.test(v);

// --- colour maths (WCAG contrast) -------------------------------------------
const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (rgb) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;

function luminance(hex) {
  const [r, g, b] = channels(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Text colour for labels sitting on a fill of `hex`: white, then the ink colour, if they read well; otherwise the best available. */
function readableOn(hex, ink) {
  const options = ['#ffffff', ink, '#101010'];
  return options.find((option) => contrast(hex, option) >= 4.5) || options.sort((a, b) => contrast(hex, b) - contrast(hex, a))[0];
}

/** `hex` darkened just enough to be used as text on white or on the light tint. */
function asTextOnLight(hex) {
  const rgb = channels(hex);
  for (let step = 0; step <= 25; step += 1) {
    const candidate = toHex(rgb.map((v) => v * (1 - step * 0.04)));
    if (contrast(candidate, '#f3f6fc') >= 4.6) return candidate;
  }
  return '#101010';
}

/** CSS custom properties for the public site, built from the saved theme. */
export function themeCss(theme = {}) {
  const ink = isHex(theme.ink) ? theme.ink : THEME_DEFAULT.ink;
  const royal = isHex(theme.royal) ? theme.royal : THEME_DEFAULT.royal;
  const accent = isHex(theme.accent) ? theme.accent : THEME_DEFAULT.accent;
  const heading = HEADING_FONTS[theme.headingFont] || HEADING_FONTS[THEME_DEFAULT.headingFont];
  const body = BODY_FONTS[theme.bodyFont] || BODY_FONTS[THEME_DEFAULT.bodyFont];
  const radius = RADII[theme.radius] || RADII[THEME_DEFAULT.radius];

  const vars = {
    '--cz-ink': ink,
    '--cz-royal': royal,
    '--cz-accent': accent,
    '--cz-on-accent': readableOn(accent, ink), // label colour on accent-filled buttons
    '--cz-accent-text': asTextOnLight(accent), // the accent when it is used as text on a light background
    '--cz-font-display': heading.stack,
    '--cz-display-stretch': heading.stretch,
    '--cz-display-tracking': heading.tracking,
    '--cz-display-weight': heading.weight,
    '--cz-font-body': body.stack,
    '--cz-r-sm': radius.sm,
    '--cz-r-md': radius.md,
    '--cz-r-lg': radius.lg,
    '--cz-r-btn': radius.btn,
  };
  return `:root{${Object.entries(vars).map(([name, value]) => `${name}:${value}`).join(';')};}`;
}