import { cn } from '@/lib/utils';

// The logo files that ship with the site, in the project's "public" folder.
// A logo uploaded in Admin → Settings → General takes their place.
const BUNDLED = { colour: '/centriz-logo.png', white: '/centriz-logo-white.png' };

/**
 * The company logo. `light` asks for the version made for dark backgrounds (the footer);
 * without it the logo is shown in its original blue and red (the navbar).
 */
export function Logo({ general = {}, light = false, className }) {
  const src = light ? general.logoLight || BUNDLED.white : general.logo || BUNDLED.colour;
  const name = general.siteName || 'Centriz';

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={general.legalName || name}
      width={321}
      height={78}
      className={cn('h-9 w-auto max-w-[10.5rem] object-contain object-left sm:h-10', className)}
    />
  );
}