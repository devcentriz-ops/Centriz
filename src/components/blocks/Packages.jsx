import { Check } from 'lucide-react';
import { Section, SectionHeading, ButtonLink } from '@/components/site/primitives';
import { WhatsAppIcon } from '@/components/icons';
import { cn, lines, resolveHref } from '@/lib/utils';

/** Packages as cards. The highlighted one is set in navy and stands a little taller than the rest. */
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
          const onNavy = featured || dark;
          return (
            <article
              key={`${item.name}-${i}`}
              className={cn(
                'relative flex flex-col rounded-panel p-7 transition-[box-shadow,transform] duration-300 sm:p-9',
                featured
                  ? 'on-dark bg-ink shadow-float lg:-my-4 lg:py-[3.25rem]'
                  : dark
                    ? 'cz-glass-dark'
                    : 'border border-line bg-white hover:-translate-y-1 hover:shadow-lift'
              )}
            >
              {/* Same height in every card, so the prices line up across the row */}
              <div className={items.length >= 3 ? 'lg:min-h-[6.25rem]' : undefined}>
                <h3 className="display-3">{item.name}</h3>
                {item.note && <p className={cn('mt-1.5 text-[0.95rem]', onNavy ? 'text-white/70' : 'text-muted')}>{item.note}</p>}
              </div>

              <p className="mt-6">
                {item.priceNote && <span className={cn('mb-1 block text-sm', onNavy ? 'text-white/70' : 'text-muted')}>{item.priceNote}</span>}
                <span className={cn('font-display text-[2.5rem] leading-none tabular-nums', onNavy ? 'text-white' : 'text-ink')}>{item.price}</span>
              </p>

              <ul className={cn('mt-7 flex-1 space-y-3.5 border-t pt-7 text-[0.975rem]', onNavy ? 'border-white/12' : 'border-line')}>
                {lines(item.features).map((feature) => (
                  <li key={feature} className="flex gap-3">
                    <span className={cn('mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full', onNavy ? 'bg-white/12 text-white' : 'bg-royal/10 text-royal')} aria-hidden="true">
                      <Check className="size-3" strokeWidth={3.5} />
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              {item.ctaLabel && (
                <ButtonLink href={href} variant={featured ? 'primary' : dark ? 'ghost-light' : 'outline'} className="mt-9 w-full">
                  {/wa\.me/i.test(href) && <WhatsAppIcon className="size-5" />}
                  {item.ctaLabel}
                </ButtonLink>
              )}
            </article>
          );
        })}
      </div>
      {data.footnote && <p className={cn('mt-8 text-sm lg:mt-12', dark ? 'text-white/65' : 'text-muted')}>{data.footnote}</p>}
    </Section>
  );
}