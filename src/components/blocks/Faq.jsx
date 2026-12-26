'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

const TONES = { white: 'bg-white', mist: 'bg-mist', dark: 'bg-ink on-dark' };

export function Faq({ data, blockId }) {
  const items = (data.items || []).filter((f) => f.q && f.a);
  const [open, setOpen] = useState(0);
  if (!items.length) return null;

  const dark = data.tone === 'dark';
  const border = dark ? 'border-white/15' : 'border-line';

  // Lets Google show the questions directly in search results.
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };

  return (
    <section id={data.anchor || undefined} className={cn('relative py-16 sm:py-20 lg:py-28', TONES[data.tone] || TONES.white)}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
      <div className="wrap grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="lg:sticky lg:top-36 lg:self-start">
          {data.heading && <h2 className="display-2">{data.heading}</h2>}
          {data.text && <p className="lede mt-5 max-w-md">{data.text}</p>}
        </div>

        <div className={cn('border-b', border)}>
          {items.map((item, i) => {
            const isOpen = open === i;
            const id = `${blockId || 'faq'}-${i}`;
            return (
              <div key={id} className={cn('border-t', border)}>
                <h3 className="!font-sans" style={{ fontStretch: '100%', letterSpacing: 'normal' }}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`${id}-panel`}
                    id={`${id}-button`}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    className={cn('flex w-full items-start justify-between gap-6 py-5 text-left text-[1.075rem] font-semibold leading-snug sm:py-6 sm:text-[1.15rem]', dark ? 'text-white' : 'text-ink')}
                  >
                    {item.q}
                    <span
                      className={cn(
                        'mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300',
                        isOpen ? 'rotate-45 border-accent bg-accent text-white' : dark ? 'border-white/30 text-white' : 'border-line text-ink'
                      )}
                    >
                      <Plus className="size-4" strokeWidth={2.5} aria-hidden="true" />
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`${id}-panel`}
                      role="region"
                      aria-labelledby={`${id}-button`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-2xl pb-6 pr-10 leading-relaxed sm:pb-7">{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
