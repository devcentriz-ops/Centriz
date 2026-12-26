import { DarkBackdrop } from '@/components/site/Decor';
import { ButtonLink } from '@/components/site/primitives';

export const metadata = { title: 'Page not found', robots: { index: false } };

export default function NotFound() {
  return (
    <section className="on-dark relative isolate overflow-hidden bg-ink">
      <DarkBackdrop compact />
      <div className="wrap py-24 sm:py-32">
        <p className="font-display text-7xl font-bold text-white/25 sm:text-8xl">404</p>
        <h1 className="display-2 mt-4">This page does not exist</h1>
        <p className="lede mt-4 max-w-lg text-white/80">
          The link may be out of date, or the page may have moved. The home page and the services list are good places to start again.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/" variant="primary">Go to the home page</ButtonLink>
          <ButtonLink href="/services" variant="ghost-light">See all services</ButtonLink>
        </div>
      </div>
    </section>
  );
}
