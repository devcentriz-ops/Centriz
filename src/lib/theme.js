// Theme options offered in Admin → Appearance, and the CSS they produce.

export const HEADING_FONTS = {
  bricolage: { label: 'Bricolage Grotesque', stack: "'Bricolage Grotesque Variable', 'Hanken Grotesk Variable', system-ui, sans-serif", stretch: '88%', tracking: '-0.014em' },
  readex: { label: 'Readex Pro', stack: "'Readex Pro Variable', system-ui, sans-serif", stretch: '100%', tracking: '-0.03em' },
  fraunces: { label: 'Fraunces (serif)', stack: "'Fraunces Variable', Georgia, serif", stretch: '100%', tracking: '-0.02em' },
  instrument: { label: 'Instrument Sans', stack: "'Instrument Sans Variable', system-ui, sans-serif", stretch: '90%', tracking: '-0.025em' },
  hanken: { label: 'Hanken Grotesk', stack: "'Hanken Grotesk Variable', system-ui, sans-serif", stretch: '100%', tracking: '-0.025em' },
};

export const BODY_FONTS = {
  hanken: { label: 'Hanken Grotesk', stack: "'Hanken Grotesk Variable', system-ui, -apple-system, 'Segoe UI', sans-serif" },
  instrument: { label: 'Instrument Sans', stack: "'Instrument Sans Variable', system-ui, -apple-system, 'Segoe UI', sans-serif" },
  readex: { label: 'Readex Pro', stack: "'Readex Pro Variable', system-ui, -apple-system, 'Segoe UI', sans-serif" },
};

export const RADII = {
  sharp: { label: 'Sharp', sm: '2px', md: '4px', lg: '6px' },
  soft: { label: 'Soft', sm: '8px', md: '14px', lg: '22px' },
  round: { label: 'Round', sm: '12px', md: '20px', lg: '32px' },
};

const HEX = /^#[0-9a-fA-F]{6}$/;
export const isHex = (v) => typeof v === 'string' && HEX.test(v);

/** CSS custom properties for the public site, built from the saved theme. */
export function themeCss(theme = {}) {
  const ink = isHex(theme.ink) ? theme.ink : '#141b4d';
  const royal = isHex(theme.royal) ? theme.royal : '#2b3a9f';
  const accent = isHex(theme.accent) ? theme.accent : '#e0304e';
  const heading = HEADING_FONTS[theme.headingFont] || HEADING_FONTS.bricolage;
  const body = BODY_FONTS[theme.bodyFont] || BODY_FONTS.hanken;
  const radius = RADII[theme.radius] || RADII.soft;

  return `:root{--cz-ink:${ink};--cz-royal:${royal};--cz-accent:${accent};--cz-font-display:${heading.stack};--cz-display-stretch:${heading.stretch};--cz-display-tracking:${heading.tracking};--cz-font-body:${body.stack};--cz-r-sm:${radius.sm};--cz-r-md:${radius.md};--cz-r-lg:${radius.lg};}`;
}
