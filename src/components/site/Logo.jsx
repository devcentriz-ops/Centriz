import { cn } from '@/lib/utils';

/**
 * Shows the uploaded logo (Admin → Settings → General). Until one is uploaded,
 * the site name is set as a wordmark.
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
      <span
        className={cn('font-display text-[1.65rem] font-extrabold uppercase tracking-[0.06em]', light ? 'text-white' : 'text-ink')}
        style={{ fontStretch: '100%' }}
      >
        {name.slice(0, 1)}
        <span className="text-accent">{name.slice(1, 2)}</span>
        {name.slice(2)}
      </span>
      {general.tagline && (
        <span className={cn('mt-1 text-[0.62rem] font-semibold uppercase tracking-[0.3em]', light ? 'text-white/70' : 'text-muted')}>
          {general.tagline}
        </span>
      )}
    </span>
  );
}
