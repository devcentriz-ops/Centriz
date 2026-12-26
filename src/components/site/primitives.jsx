import Link from 'next/link';
import { cn, isExternal } from '@/lib/utils';

/** A link that uses client-side navigation for internal pages and a normal anchor otherwise. */
export function SmartLink({ href = '#', children, className, ...props }) {
  if (isExternal(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className} {...props}>
        {children}
      </a>
    );
  }
  if (/^(mailto:|tel:|#)/i.test(href)) {
    return (
      <a href={href} className={className} {...props}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className} {...props}>
      {children}
    </Link>
  );
}

const TONES = {
  white: 'bg-white',
  mist: 'bg-mist',
  dark: 'bg-ink on-dark',
};

/** Standard page section with consistent vertical rhythm and background tone. */
export function Section({ tone = 'white', id, className, children, tight = false }) {
  return (
    <section
      id={id || undefined}
      className={cn('relative', TONES[tone] || TONES.white, tight ? 'py-14 sm:py-16' : 'py-16 sm:py-20 lg:py-28', className)}
    >
      <div className="wrap">{children}</div>
    </section>
  );
}

/** Section heading: title on the left, supporting text beside it on wide screens. */
export function SectionHeading({ heading, text, className, stacked = false }) {
  if (!heading && !text) return null;
  return (
    <div
      className={cn(
        'mb-10 lg:mb-14',
        !stacked && text ? 'grid gap-4 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-16' : 'max-w-3xl',
        className
      )}
    >
      {heading && <h2 className="display-2">{heading}</h2>}
      {text && <p className={cn('lede', stacked ? 'mt-4' : 'lg:pb-1.5')}>{text}</p>}
    </div>
  );
}

export function ButtonLink({ href, variant = 'primary', size, className, children, ...props }) {
  if (!children) return null;
  return (
    <SmartLink href={href} className={cn('btn', `btn-${variant}`, size === 'sm' && 'btn-sm', className)} {...props}>
      {children}
    </SmartLink>
  );
}
