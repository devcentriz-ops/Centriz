import { Section, SectionHeading, ButtonLink } from '@/components/site/primitives';
import { WhatsAppIcon } from '@/components/icons';
import { cn, lines, resolveHref } from '@/lib/utils';

/** Packages set side by side in one ruled table, the way a fee schedule is printed. */
export function Packages({ data, settings }) {
  const items = (data.items || []).filter((p) => p.name);
  if (!items.length) return null;
  const dark = data.tone === 'dark';
  const rule = dark ? 'border-white/15' : 'border-line';

  return (
    <Section tone={data.tone} id={data.anchor}>
      <SectionHeading heading={data.heading} text={data.text} />
      <div className={cn('grid border-l border-t', rule, items.length >= 3 ? 'lg:grid-cols-3' : 'md:grid-cols-2')}>
        {items.map((item, i) => {
          const href = resolveHref(item.ctaHref, settings);
          const featured = item.featured && !dark;
          return (
            <article
              key={`${item.name}-${i}`}
              className={cn('relative flex flex-col border-b border-r p-7 sm:p-9', rule, !dark && 'bg-white')}
              // A faint wash of the accent marks the highlighted package on white and on stone sections alike
              style={featured ? { backgroundColor: 'color-mix(in oklab, var(--cz-accent) 11%, white)' } : undefined}
            >
              {/* The highlighted package carries a fine accent rule along its top edge */}
              {featured && <span className="absolute inset-x-0 -top-px h-0.5 bg-accent" aria-hidden="true" />}
              {/* Same height in every column, so the prices line up across the table */}
              <div className={items.length >= 3 ? 'lg:min-h-[6.75rem]' : undefined}>
                <h3 className="display-3">{item.name}</h3>
                {item.note && <p className={cn('mt-1.5 text-[0.95rem]', dark ? 'text-white/65' : 'text-muted')}>{item.note}</p>}
              </div>

              <p className="mt-7">
                {item.priceNote && <span className={cn('mb-1 block text-sm', dark ? 'text-white/65' : 'text-muted')}>{item.priceNote}</span>}
                <span className={cn('font-display text-[2.5rem] leading-none tabular-nums', dark ? 'text-white' : 'text-ink')}>{item.price}</span>
              </p>

              <ul className={cn('mt-8 flex-1 space-y-3 border-t pt-7 text-[0.975rem]', rule)}>
                {lines(item.features).map((feature) => (
                  <li key={feature} className="flex gap-3.5">
                    <span className="mt-[0.68em] h-0.5 w-3 shrink-0 bg-accent" aria-hidden="true" />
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
      {data.footnote && <p className={cn('mt-8 text-sm', dark ? 'text-white/60' : 'text-muted')}>{data.footnote}</p>}
    </Section>
  );
}