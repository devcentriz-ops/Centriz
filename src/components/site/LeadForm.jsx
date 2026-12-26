'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CircleCheck, LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Send an enquiry to /api/leads. Returns { ok, error }. */
export async function submitLead(payload) {
  try {
    const res = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, page: typeof window !== 'undefined' ? window.location.pathname : '' }),
    });
    if (res.ok) return { ok: true };
    const data = await res.json().catch(() => ({}));
    return { ok: false, error: data.error || 'The form could not be sent. Please try again.' };
  } catch {
    return { ok: false, error: 'No connection. Check your internet and try again.' };
  }
}

/**
 * The standard enquiry form used across the site.
 *   services  – optional list of choices for a "What do you need?" dropdown
 *   source    – label saved with the enquiry so you know which form it came from
 */
export function LeadForm({ services = [], source = 'contact', submitLabel = 'Send enquiry', className, idPrefix = 'lead' }) {
  const [values, setValues] = useState({ name: '', phone: '', email: '', service: '', message: '', website: '' });
  const [state, setState] = useState('idle'); // idle | sending | sent
  const [error, setError] = useState('');

  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    if (!values.name.trim()) return setError('Enter your name.');
    if (!values.phone.trim() && !values.email.trim()) return setError('Add a phone number or an email address so we can reply.');

    setState('sending');
    const result = await submitLead({ ...values, source });
    if (result.ok) {
      setState('sent');
    } else {
      setState('idle');
      setError(result.error);
    }
  }

  return (
    <div className={cn('relative', className)}>
      <AnimatePresence mode="wait" initial={false}>
        {state === 'sent' ? (
          <motion.div
            key="sent"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="flex min-h-72 flex-col items-start justify-center"
            role="status"
          >
            <CircleCheck className="size-12 text-whatsapp" aria-hidden="true" />
            <h3 className="mt-5 text-2xl font-semibold">Enquiry sent</h3>
            <p className="mt-2 max-w-sm">Thank you, {values.name.trim().split(' ')[0]}. An advisor will contact you shortly.</p>
            <button
              type="button"
              className="mt-6 text-sm font-semibold text-royal underline underline-offset-4"
              onClick={() => {
                setValues({ name: '', phone: '', email: '', service: '', message: '', website: '' });
                setState('idle');
              }}
            >
              Send another enquiry
            </button>
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={onSubmit} noValidate exit={{ opacity: 0 }} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor={`${idPrefix}-name`} className="field-label">Full name</label>
              <input id={`${idPrefix}-name`} className="field" autoComplete="name" value={values.name} onChange={set('name')} required />
            </div>
            <div>
              <label htmlFor={`${idPrefix}-phone`} className="field-label">Phone or WhatsApp</label>
              <input id={`${idPrefix}-phone`} className="field" type="tel" inputMode="tel" autoComplete="tel" placeholder="+971" value={values.phone} onChange={set('phone')} />
            </div>
            <div>
              <label htmlFor={`${idPrefix}-email`} className="field-label">Email</label>
              <input id={`${idPrefix}-email`} className="field" type="email" autoComplete="email" value={values.email} onChange={set('email')} />
            </div>
            {services.length > 0 && (
              <div className="sm:col-span-2">
                <label htmlFor={`${idPrefix}-service`} className="field-label">What do you need help with?</label>
                <select id={`${idPrefix}-service`} className="field" value={values.service} onChange={set('service')}>
                  <option value="">Choose a service</option>
                  {services.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            )}
            <div className="sm:col-span-2">
              <label htmlFor={`${idPrefix}-message`} className="field-label">Message <span className="font-normal text-muted">(optional)</span></label>
              <textarea id={`${idPrefix}-message`} className="field" rows={4} value={values.message} onChange={set('message')} />
            </div>

            {/* Honeypot: hidden from people, tempting for bots */}
            <div className="absolute -left-[9999px] top-auto size-px overflow-hidden" aria-hidden="true">
              <label>
                Website
                <input tabIndex={-1} autoComplete="off" value={values.website} onChange={set('website')} />
              </label>
            </div>

            <div className="sm:col-span-2">
              {error && (
                <p role="alert" className="mb-3 rounded-ctl bg-accent/10 px-3.5 py-2.5 text-sm font-medium text-accent">
                  {error}
                </p>
              )}
              <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={state === 'sending'}>
                {state === 'sending' && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
                {state === 'sending' ? 'Sending…' : submitLabel}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
