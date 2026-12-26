import { Mail, MapPin, Phone } from 'lucide-react';
import { SmartLink } from '@/components/site/primitives';
import { Logo } from '@/components/site/Logo';
import { Rosette } from '@/components/site/Decor';
import { SOCIAL_ICONS, WhatsAppIcon } from '@/components/icons';
import { resolveHref, telHref, whatsappHref } from '@/lib/utils';

export function Footer({ settings }) {
  const { general, contact, social, footer, widgets } = settings;
  const year = new Date().getFullYear();
  const socials = Object.entries(SOCIAL_ICONS).filter(([key]) => social[key]);
  const wa = whatsappHref(contact.whatsapp, widgets.whatsappMessage);

  return (
    <footer className="relative isolate overflow-hidden bg-ink text-white/70">
      <Rosette className="pointer-events-none absolute -bottom-80 -right-64 -z-10 size-[46rem] text-white/[0.05]" />

      <div className="wrap py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_2.4fr] lg:gap-16">
          <div>
            <SmartLink href="/" aria-label={`${general.siteName} home`}>
              <Logo general={general} light />
            </SmartLink>
            {footer.about && <p className="mt-6 max-w-sm text-[0.95rem] leading-relaxed">{footer.about}</p>}

            <ul className="mt-7 space-y-3 text-[0.95rem]">
              {contact.address && (
                <li className="flex gap-3">
                  <MapPin className="mt-1 size-4 shrink-0 text-white/50" aria-hidden="true" />
                  <span>{contact.address}</span>
                </li>
              )}
              {contact.phone && (
                <li className="flex gap-3">
                  <Phone className="mt-1 size-4 shrink-0 text-white/50" aria-hidden="true" />
                  <span className="flex flex-wrap gap-x-4">
                    <a href={telHref(contact.phone)} className="hover:text-white">{contact.phone}</a>
                    {contact.phone2 && <a href={telHref(contact.phone2)} className="hover:text-white">{contact.phone2}</a>}
                  </span>
                </li>
              )}
              {contact.email && (
                <li className="flex gap-3">
                  <Mail className="mt-1 size-4 shrink-0 text-white/50" aria-hidden="true" />
                  <a href={`mailto:${contact.email}`} className="hover:text-white">{contact.email}</a>
                </li>
              )}
              {contact.hours && <li className="pl-7 text-white/55">{contact.hours}</li>}
            </ul>

            <div className="mt-7 flex flex-wrap items-center gap-2">
              {wa !== '#' && (
                <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="inline-flex size-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-white hover:text-white">
                  <WhatsAppIcon className="size-[1.15rem]" />
                </a>
              )}
              {socials.map(([key, { Icon, label }]) => (
                <a key={key} href={social[key]} target="_blank" rel="noopener noreferrer" aria-label={label} className="inline-flex size-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-white hover:text-white">
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3 xl:grid-cols-5">
            {footer.columns.map((column, i) => (
              <div key={`${column.title}-${i}`}>
                <h2 className="font-sans text-sm font-semibold tracking-normal text-white" style={{ fontStretch: '100%' }}>
                  {column.title}
                </h2>
                <ul className="mt-4 space-y-2.5 text-[0.9rem]">
                  {column.links.map((link, l) => (
                    <li key={`${link.label}-${l}`}>
                      <SmartLink href={resolveHref(link.href, settings)} className="transition-colors hover:text-white">
                        {link.label}
                      </SmartLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-6 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {footer.copyright}
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {footer.bottomLinks.map((link, l) => (
              <li key={`${link.label}-${l}`}>
                <SmartLink href={resolveHref(link.href, settings)} className="hover:text-white">
                  {link.label}
                </SmartLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
