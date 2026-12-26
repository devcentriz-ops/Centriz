import { Check } from 'lucide-react';
import { Section, SectionHeading, ButtonLink } from '@/components/site/primitives';
import { WhatsAppIcon } from '@/components/icons';
import { cn, lines, resolveHref } from '@/lib/utils';

export function Packages({ data, settings }) {
  const items = (data.items || []).filter((p) => p.name);
  if (!items.length) return null;
  const dark = data.tone === 'dark';

  return (
    <Section tone={data.tone} id={data.anchor}>
      <SectionHeading heading={data.heading} text={data.text} />
      <div className={cn('grid gap-5 lg:items-stretch', items.length >= 3 ? 'lg:grid-cols-3' : 'md:grid-cols-2')}>
        {items.map((item, i) => {
          const href = resolveHref(item.ctaHref, settings);
          const featured = item.featured && !dark;
          return (
            <article
              key={`${item.name}-${i}`}
              className={cn(
                'relative flex flex-col rounded-panel border p-7 transition-shadow duration-300 sm:p-8',
                featured
                  ? 'on-dark border-ink bg-ink shadow-float lg:-my-4 lg:py-12'
                  : dark
                    ? 'border-white/15 bg-white/[0.06]'
                    : 'border-line bg-white hover:shadow-lift'
              )}
            >
              {featured && <span className="absolute inset-x-8 top-0 h-1 rounded-b bg-accent" aria-hidden="true" />}
              <h3 className="display-3">{item.name}</h3>
              {item.note && <p className={cn('mt-1.5 text-[0.95rem]', featured || dark ? 'text-white/65' : 'text-muted')}>{item.note}</p>}

              <p className="mt-7">
                {item.priceNote && <span className={cn('block text-sm', featured || dark ? 'text-white/65' : 'text-muted')}>{item.priceNote}</span>}
                <span
                  className={cn('font-display text-[2.6rem] font-bold leading-none tabular-nums', featured || dark ? 'text-white' : 'text-ink')}
                  style={{ fontStretch: 'var(--cz-display-stretch)', letterSpacing: 'var(--cz-display-tracking)' }}
                >
                  {item.price}
                </span>
              </p>

              <ul className={cn('mt-7 flex-1 space-y-3 border-t pt-7 text-[0.975rem]', featured || dark ? 'border-white/15' : 'border-line')}>
                {lines(item.features).map((feature) => (
                  <li key={feature} className="flex gap-3">
                    <Check className={cn('mt-1 size-4 shrink-0', featured || dark ? 'text-white' : 'text-accent')} strokeWidth={3} aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              {item.ctaLabel && (
                <ButtonLink href={href} variant={featured ? 'primary' : dark ? 'ghost-light' : 'outline'} className="mt-8 w-full">
                  {/wa\.me/i.test(href) && <WhatsAppIcon className="size-5" />}
                  {item.ctaLabel}
                </ButtonLink>
              )}
            </article>
          );
        })}
      </div>
      {data.footnote && <p className={cn('mt-8 text-sm lg:mt-12', dark ? 'text-white/60' : 'text-muted')}>{data.footnote}</p>}
    </Section>
  );
}
