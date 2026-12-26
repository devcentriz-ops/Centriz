import { Mail, MapPin, Phone } from 'lucide-react';
import { Section } from '@/components/site/primitives';
import { LeadForm } from '@/components/site/LeadForm';
import { WhatsAppIcon } from '@/components/icons';
import { cn, lines, telHref, whatsappHref } from '@/lib/utils';

export function Contact({ data, settings, blockId }) {
  const { contact, widgets } = settings;
  const dark = data.tone === 'dark';
  const wa = whatsappHref(contact.whatsapp, widgets.whatsappMessage);
  const offices = (contact.offices || []).filter((o) => o.address);
  const row = cn('flex gap-4 border-t py-4', dark ? 'border-white/15' : 'border-line');
  const iconBox = cn('inline-flex size-10 shrink-0 items-center justify-center rounded-full', dark ? 'bg-white/10 text-white' : data.tone === 'mist' ? 'bg-white text-royal' : 'bg-mist text-royal');
  const label = cn('block text-sm', dark ? 'text-white/60' : 'text-muted');
  const value = cn('font-semibold', dark ? 'text-white' : 'text-ink');

  return (
    <Section tone={data.tone} id={data.anchor}>
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          {data.heading && <h2 className="display-2">{data.heading}</h2>}
          {data.text && <p className="lede mt-5 max-w-md">{data.text}</p>}

          <ul className={cn('mt-9 border-b', dark ? 'border-white/15' : 'border-line')}>
            {contact.phone && (
              <li className={row}>
                <span className={iconBox}><Phone className="size-[1.1rem]" aria-hidden="true" /></span>
                <span>
                  <span className={label}>Call us</span>
                  <span className="flex flex-wrap gap-x-5">
                    <a href={telHref(contact.phone)} className={cn(value, 'hover:underline')}>{contact.phone}</a>
                    {contact.phone2 && <a href={telHref(contact.phone2)} className={cn(value, 'hover:underline')}>{contact.phone2}</a>}
                  </span>
                </span>
              </li>
            )}
            {wa !== '#' && (
              <li className={row}>
                <span className={cn(iconBox, '!text-whatsapp')}><WhatsAppIcon className="size-5" /></span>
                <span>
                  <span className={label}>WhatsApp</span>
                  <a href={wa} target="_blank" rel="noopener noreferrer" className={cn(value, 'hover:underline')}>Start a chat</a>
                </span>
              </li>
            )}
            {contact.email && (
              <li className={row}>
                <span className={iconBox}><Mail className="size-[1.1rem]" aria-hidden="true" /></span>
                <span>
                  <span className={label}>Email</span>
                  <a href={`mailto:${contact.email}`} className={cn(value, 'break-all hover:underline')}>{contact.email}</a>
                </span>
              </li>
            )}
            {(offices.length ? offices : contact.address ? [{ name: 'Office', address: contact.address }] : []).map((office, i) => (
              <li key={`${office.name}-${i}`} className={row}>
                <span className={iconBox}><MapPin className="size-[1.1rem]" aria-hidden="true" /></span>
                <span>
                  <span className={label}>{office.name || 'Office'}</span>
                  <span className={cn(value, 'block')}>{office.address}</span>
                </span>
              </li>
            ))}
            {contact.hours && (
              <li className={cn(row, 'pl-14')}>
                <span>
                  <span className={label}>Opening hours</span>
                  <span className={value}>{contact.hours}</span>
                </span>
              </li>
            )}
          </ul>
        </div>

        <div className="rounded-panel border border-line bg-white p-6 text-body shadow-lift sm:p-9">
          {data.formTitle && <h3 className="display-3 mb-6 !text-ink">{data.formTitle}</h3>}
          <LeadForm services={lines(data.services)} source="contact" idPrefix={blockId || 'contact'} />
        </div>
      </div>

      {data.showMap && contact.mapEmbed && (
        <div className="mt-12 overflow-hidden rounded-panel border border-line lg:mt-16">
          <iframe
            src={contact.mapEmbed}
            title={`Map showing the ${settings.general.siteName} office`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="block h-80 w-full border-0 sm:h-[26rem]"
            allowFullScreen
          />
        </div>
      )}
    </Section>
  );
}
