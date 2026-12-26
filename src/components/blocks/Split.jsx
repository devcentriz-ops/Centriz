import { Check } from 'lucide-react';
import { Section, ButtonLink } from '@/components/site/primitives';
import { CmsImage } from '@/components/site/CmsImage';
import { cn, lines, resolveHref } from '@/lib/utils';

export function Split({ data, settings }) {
  const bullets = lines(data.bullets);
  const dark = data.tone === 'dark';
  const hasAside = Boolean(data.image) || bullets.length > 0;
  const asideFirst = data.side === 'left';

  const aside = data.image ? (
    <CmsImage src={data.image} loading="lazy" className="aspect-[4/3] w-full rounded-panel object-cover shadow-lift" />
  ) : (
    <div className={cn('rounded-panel border p-7 sm:p-9', dark ? 'border-white/15 bg-white/[0.06]' : data.tone === 'mist' ? 'border-line bg-white' : 'border-line bg-mist')}>
      {data.bulletsTitle && <h3 className="display-3 !text-[1.25rem]">{data.bulletsTitle}</h3>}
      <ul className={cn('space-y-3.5', data.bulletsTitle && 'mt-5')}>
        {bullets.map((item) => (
          <li key={item} className="flex gap-3">
            <span className={cn('mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full', dark ? 'bg-white/15 text-white' : 'bg-accent/10 text-accent')}>
              <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
            </span>
            <span className={dark ? 'text-white/85' : 'text-ink'}>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <Section tone={data.tone} id={data.anchor}>
      <div className={cn('grid items-start gap-10 lg:gap-16', hasAside && 'lg:grid-cols-2')}>
        <div className={cn(asideFirst && hasAside && 'lg:order-2')}>
          {data.heading && <h2 className="display-2">{data.heading}</h2>}
          {data.body && <div className={cn('prose-cz', data.heading && 'mt-6')} dangerouslySetInnerHTML={{ __html: data.body }} />}
          {data.ctaLabel && (
            <ButtonLink href={resolveHref(data.ctaHref, settings)} variant={dark ? 'primary' : 'ink'} className="mt-8">
              {data.ctaLabel}
            </ButtonLink>
          )}
        </div>
        {hasAside && <div className={cn(asideFirst && 'lg:order-1')}>{aside}</div>}
      </div>
    </Section>
  );
}
