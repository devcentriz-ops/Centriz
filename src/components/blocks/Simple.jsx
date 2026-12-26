import { Quote } from 'lucide-react';
import { Section, SectionHeading, ButtonLink, SmartLink } from '@/components/site/primitives';
import { Rosette } from '@/components/site/Decor';
import { WhatsAppIcon } from '@/components/icons';
import { cn, resolveHref } from '@/lib/utils';

/** A single column of formatted text. */
export function RichText({ data }) {
  if (!data.heading && !data.body) return null;
  return (
    <Section tone={data.tone}>
      <div className="mx-auto max-w-3xl">
        {data.heading && <h2 className="display-2">{data.heading}</h2>}
        {data.body && <div className={cn('prose-cz', data.heading && 'mt-6')} dangerouslySetInnerHTML={{ __html: data.body }} />}
      </div>
    </Section>
  );
}

/** Client reviews. */
export function Testimonials({ data }) {
  const items = (data.items || []).filter((t) => t.quote);
  if (!items.length) return null;
  const dark = data.tone === 'dark';
  return (
    <Section tone={data.tone}>
      <SectionHeading heading={data.heading} text={data.text} />
      <ul className={cn('grid gap-5', items.length > 1 && 'md:grid-cols-2', items.length > 2 && 'lg:grid-cols-3')}>
        {items.map((item, i) => (
          <li key={`${item.name}-${i}`}>
            <figure className={cn('flex h-full flex-col rounded-panel border p-7 sm:p-8', dark ? 'border-white/15 bg-white/[0.06]' : 'border-line bg-white')}>
              <Quote className="size-8 text-accent" aria-hidden="true" />
              <blockquote className={cn('mt-5 flex-1 text-[1.05rem] leading-relaxed', dark ? 'text-white/90' : 'text-ink')}>{item.quote}</blockquote>
              <figcaption className="mt-7 flex items-center gap-3 border-t border-line/70 pt-5">
                {item.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.photo} alt="" loading="lazy" className="size-11 rounded-full object-cover" />
                ) : (
                  <span className="inline-flex size-11 items-center justify-center rounded-full bg-ink font-display font-bold text-white">
                    {(item.name || '?').slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span>
                  <span className={cn('block font-semibold', dark ? 'text-white' : 'text-ink')}>{item.name}</span>
                  {item.role && <span className="block text-sm">{item.role}</span>}
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/** People. */
export function Team({ data }) {
  const items = (data.items || []).filter((p) => p.name);
  if (!items.length) return null;
  const dark = data.tone === 'dark';
  return (
    <Section tone={data.tone}>
      <SectionHeading heading={data.heading} text={data.text} />
      <ul className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-5">
        {items.map((person, i) => (
          <li key={`${person.name}-${i}`}>
            {person.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={person.photo} alt={person.name} loading="lazy" className="aspect-[4/5] w-full rounded-card object-cover" />
            ) : (
              <div className={cn('relative flex aspect-[4/5] w-full items-end overflow-hidden rounded-card p-4', dark ? 'bg-white/10' : 'bg-mist')}>
                <Rosette className={cn('absolute -right-16 -top-16 size-56', dark ? 'text-white/10' : 'text-royal/15')} lines={18} />
                <span className={cn('font-display text-6xl font-bold leading-none', dark ? 'text-white/80' : 'text-ink/80')}>
                  {person.name
                    .split(' ')
                    .map((w) => w[0])
                    .slice(0, 2)
                    .join('')}
                </span>
              </div>
            )}
            <h3 className="mt-4 font-display text-lg font-semibold leading-tight">{person.name}</h3>
            {person.role && <p className="mt-1 text-[0.95rem] leading-snug">{person.role}</p>}
            {person.bio && <p className="mt-2 text-sm leading-relaxed">{person.bio}</p>}
          </li>
        ))}
      </ul>
    </Section>
  );
}

/** Partner / authority logos. */
export function Logos({ data, settings }) {
  const items = (data.items || []).filter((l) => l.name || l.image);
  if (!items.length) return null;
  const dark = data.tone === 'dark';
  return (
    <Section tone={data.tone} tight>
      <SectionHeading heading={data.heading} text={data.text} stacked />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {items.map((logo, i) => {
          const inner = logo.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo.image} alt={logo.name} loading="lazy" className="max-h-12 w-auto max-w-full object-contain" />
          ) : (
            <span className="text-center font-display font-semibold leading-tight">{logo.name}</span>
          );
          const cell = cn('flex h-24 items-center justify-center rounded-card border px-5', dark ? 'border-white/15 text-white' : 'border-line bg-white text-ink');
          return (
            <li key={`${logo.name}-${i}`}>
              {logo.href ? (
                <SmartLink href={resolveHref(logo.href, settings)} className={cn(cell, 'transition-shadow hover:shadow-lift')}>{inner}</SmartLink>
              ) : (
                <div className={cell}>{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

/** Closing call to action. */
export function Cta({ data, links }) {
  if (!data.heading) return null;
  return (
    <section className="bg-white py-12 sm:py-16">
      <div className="wrap">
        <div className="on-dark relative isolate overflow-hidden rounded-panel bg-ink px-6 py-12 sm:px-12 sm:py-16 lg:px-16">
          <Rosette spin className="pointer-events-none absolute -right-40 -top-48 -z-10 size-[34rem] text-white/[0.1]" />
          <div className="grid gap-8 xl:grid-cols-[1fr_auto] xl:items-end xl:gap-12">
            <div>
              <h2 className="display-2 max-w-2xl">{data.heading}</h2>
              {data.text && <p className="lede mt-4 max-w-xl text-white/80">{data.text}</p>}
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={links.primary} variant="primary" className="sm:whitespace-nowrap">{data.primaryLabel}</ButtonLink>
              {data.secondaryLabel && (
                <ButtonLink href={links.secondary} variant="ghost-light" className="sm:whitespace-nowrap">
                  {/wa\.me/i.test(links.secondary) && <WhatsAppIcon className="size-5" />}
                  {data.secondaryLabel}
                </ButtonLink>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Embed code pasted by an admin. */
export function Html({ data }) {
  if (!data.code) return null;
  return (
    <Section tone={data.tone}>
      {data.heading && <h2 className="display-2 mb-8">{data.heading}</h2>}
      <div className="[&_iframe]:w-full [&_iframe]:max-w-full" dangerouslySetInnerHTML={{ __html: data.code }} />
    </Section>
  );
}
