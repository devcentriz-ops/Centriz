'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CircleCheck, LoaderCircle, PhoneCall, X } from 'lucide-react';
import { WhatsAppIcon } from '@/components/icons';
import { submitLead } from '@/components/site/LeadForm';

/** Floating WhatsApp button (Admin → Settings → Widgets). */
export function WhatsAppButton({ href }) {
  if (!href || href === '#') return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="cz-ring fixed bottom-4 right-4 z-40 inline-flex size-12 items-center justify-center rounded-full bg-whatsapp text-whatsapp shadow-float transition-transform hover:scale-105 sm:bottom-5 sm:right-5 sm:size-14"
    >
      <WhatsAppIcon className="size-6 text-white sm:size-7" />
    </a>
  );
}

const STORAGE_KEY = 'cz-callback-dismissed';

/** A small card that slides in after a delay and offers a call back. Shown once per visitor. */
export function CallbackCard({ delay = 25, heading, text }) {
  const [visible, setVisible] = useState(false);
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [state, setState] = useState('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    let dismissed = false;
    try {
      dismissed = window.localStorage.getItem(STORAGE_KEY) === '1';
    } catch {
      /* storage unavailable — just show the card */
    }
    if (dismissed) return undefined;
    const timer = setTimeout(() => setVisible(true), Math.max(3, delay) * 1000);
    return () => clearTimeout(timer);
  }, [delay]);

  function dismiss() {
    setVisible(false);
    try {
      window.localStorage.setItem(STORAGE_KEY, '1');
    } catch {
      /* ignore */
    }
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    if (phone.replace(/\D/g, '').length < 7) return setError('Enter a full phone number with country code.');
    setState('sending');
    const result = await submitLead({ name, phone, source: 'callback', message: 'Requested a call back.' });
    if (result.ok) {
      setState('sent');
      try {
        window.localStorage.setItem(STORAGE_KEY, '1');
      } catch {
        /* ignore */
      }
      setTimeout(() => setVisible(false), 3500);
    } else {
      setState('idle');
      setError(result.error);
    }
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          aria-label={heading}
          className="fixed bottom-5 left-5 z-40 w-[min(21rem,calc(100vw-6.5rem))] rounded-card border border-line bg-white/95 p-5 shadow-float backdrop-blur-xl"
        >
          <button type="button" onClick={dismiss} aria-label="Close" className="absolute right-2 top-2 inline-flex size-9 items-center justify-center rounded-full text-muted hover:bg-mist hover:text-ink">
            <X className="size-4" />
          </button>

          {state === 'sent' ? (
            <div className="flex items-start gap-3 pr-6" role="status">
              <CircleCheck className="mt-0.5 size-6 shrink-0 text-whatsapp" aria-hidden="true" />
              <div>
                <p className="font-semibold text-ink">Call back requested</p>
                <p className="mt-1 text-sm">We will call you shortly.</p>
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate>
              <div className="flex items-start gap-3 pr-6">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-mist text-royal">
                  <PhoneCall className="size-[1.15rem]" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-lg font-semibold leading-tight text-ink">{heading}</p>
                  <p className="mt-1 text-sm leading-snug">{text}</p>
                </div>
              </div>
              <div className="mt-4 grid gap-2">
                <input className="field !min-h-11 !py-2" placeholder="Your name" aria-label="Your name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
                <input className="field !min-h-11 !py-2" type="tel" inputMode="tel" placeholder="+971 phone number" aria-label="Phone number" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
                {error && <p role="alert" className="text-sm font-medium text-accent">{error}</p>}
                <button type="submit" className="btn btn-ink btn-sm w-full" disabled={state === 'sending'}>
                  {state === 'sending' && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
                  Request a call back
                </button>
              </div>
            </form>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
