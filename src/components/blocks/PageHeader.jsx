import { ChevronRight } from 'lucide-react';
import { DarkBackdrop } from '@/components/site/Decor';
import { CmsImage } from '@/components/site/CmsImage';
import { ButtonLink, SmartLink } from '@/components/site/primitives';
import { WhatsAppIcon } from '@/components/icons';
import { cn } from '@/lib/utils';

export function PageHeader({ data, links, page }) {
  const crumb = page?.title && page.slug !== 'home' ? page.title : null;
  return (
    <section className="on-dark relative isolate overflow-hidden bg-ink">
      <DarkBackdrop compact />
      <div className={cn('wrap grid items-center gap-10 py-12 sm:py-16 lg:py-20', data.image && 'lg:grid-cols-[1.2fr_0.8fr]')}>
        <div className="max-w-3xl">
          {crumb && (
            <nav aria-label="Breadcrumb" className="mb-6 text-sm text-white/60">
              <ol className="flex flex-wrap items-center gap-1.5">
                <li>
                  <SmartLink href="/" className="hover:text-white">Home</SmartLink>
                </li>
                <li aria-hidden="true"><ChevronRight className="size-3.5" /></li>
                <li aria-current="page" className="text-white/85">{crumb}</li>
              </ol>
            </nav>
          )}
          <h1 className="display-2 !text-[clamp(2.1rem,3.2vw+1.1rem,3.6rem)]">{data.heading}</h1>
          {data.text && <p className="lede mt-5 max-w-2xl text-white/80">{data.text}</p>}
          {(data.primaryLabel || data.secondaryLabel) && (
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <ButtonLink href={links.primary} variant="primary">{data.primaryLabel}</ButtonLink>
              {data.secondaryLabel && (
                <ButtonLink href={links.secondary} variant="ghost-light">
                  {/wa\.me/i.test(links.secondary) && <WhatsAppIcon className="size-5" />}
                  {data.secondaryLabel}
                </ButtonLink>
              )}
            </div>
          )}
        </div>
        <CmsImage src={data.image} className="aspect-[4/3] w-full rounded-panel border border-white/15 object-cover shadow-float" />
      </div>
    </section>
  );
}
