import { cn } from '@/lib/utils';

/**
 * Shows the uploaded logo (Admin → Settings → General). Until one is uploaded,
 * the site name is set as a wordmark: one colour on dark backgrounds, with the
 * brand-red second letter on light ones.
 */
export function Logo({ general = {}, light = false, className }) {
  const src = light ? general.logoLight || general.logo : general.logo;
  const name = general.siteName || 'Centriz';

  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={general.legalName || name} className={cn('h-10 w-auto max-w-[11rem] object-contain sm:h-11', className)} />
    );
  }

  return (
    <span className={cn('inline-flex flex-col leading-none', className)}>
      <span className={cn('font-sans text-[1.45rem] font-extrabold uppercase tracking-[0.14em]', light ? 'text-white' : 'text-ink')}>
        {name.slice(0, 1)}
        <span className={light ? undefined : 'text-[#d8334f]'}>{name.slice(1, 2)}</span>
        {name.slice(2)}
      </span>
      {general.tagline && (
        <span className={cn('mt-1.5 text-[0.58rem] font-medium uppercase tracking-[0.36em]', light ? 'text-white/65' : 'text-muted')}>
          {general.tagline}
        </span>
      )}
    </span>
  );
}