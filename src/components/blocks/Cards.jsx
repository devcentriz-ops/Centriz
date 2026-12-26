import { ArrowUpRight } from 'lucide-react';
import { Section, SectionHeading, SmartLink } from '@/components/site/primitives';
import { Icon } from '@/components/icons';
import { cn, resolveHref } from '@/lib/utils';

const COLS = {
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-2 lg:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
};

// Cells share hairline borders, like the boxes on an application form.
export function Cards({ data, settings }) {
  const items = (data.items || []).filter((c) => c.title || c.text);
  if (!items.length) return null;
  const dark = data.tone === 'dark';
  const cols = COLS[data.columns] || COLS[3];

  return (
    <Section tone={data.tone} id={data.anchor}>
      <SectionHeading heading={data.heading} text={data.text} />
      <ul className={cn('grid gap-px overflow-hidden rounded-panel border', cols, dark ? 'border-white/15 bg-white/15' : 'border-line bg-line')}>
        {items.map((item, i) => {
          const href = item.href ? resolveHref(item.href, settings) : null;
          const body = (
            <>
              <div className="flex items-start justify-between gap-4">
                {item.icon && (
                  <span className={cn('inline-flex size-11 items-center justify-center rounded-ctl', dark ? 'bg-white/10 text-white' : 'bg-mist text-royal')}>
                    <Icon name={item.icon} className="size-[1.35rem]" strokeWidth={1.75} />
                  </span>
                )}
                {href && (
                  <ArrowUpRight
                    className={cn('size-5 transition-all duration-300 group-hover/card:-translate-y-0.5 group-hover/card:translate-x-0.5', dark ? 'text-white/50 group-hover/card:text-white' : 'text-muted group-hover/card:text-accent')}
                    aria-hidden="true"
                  />
                )}
              </div>
              <h3 className={cn('display-3 !text-[1.2rem]', item.icon ? 'mt-5' : 'mt-0')}>{item.title}</h3>
              {item.text && <p className="mt-2 text-[0.975rem] leading-relaxed">{item.text}</p>}
            </>
          );
          const cell = cn('block h-full p-6 sm:p-7 transition-colors duration-300', dark ? 'bg-ink' : 'bg-white', href && (dark ? 'hover:bg-white/[0.06]' : 'hover:bg-mist/70'));
          return (
            <li key={`${item.title}-${i}`} className={dark ? 'bg-ink' : 'bg-white'}>
              {href ? (
                <SmartLink href={href} className={cn('group/card', cell)}>
                  {body}
                </SmartLink>
              ) : (
                <div className={cell}>{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
