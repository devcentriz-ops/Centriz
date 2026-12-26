'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, Check, CircleCheck, LoaderCircle, Minus, Plus } from 'lucide-react';
import { submitLead } from '@/components/site/LeadForm';
import { WhatsAppIcon } from '@/components/icons';
import { cn, lines } from '@/lib/utils';

const TONES = { white: 'bg-white', mist: 'bg-mist', dark: 'bg-ink on-dark' };
const JURISDICTIONS = [
  { value: 'Mainland', hint: 'Trade anywhere in the UAE' },
  { value: 'Free zone', hint: '100% ownership, flexible office' },
  { value: 'Offshore', hint: 'International business only' },
  { value: 'Not sure', hint: 'Help me choose' },
];
const STEPS = ['Your business', 'What you need', 'Your details'];

function Stepper({ label, value, onChange, min = 0, max = 20, id }) {
  return (
    <div>
      <span id={`${id}-label`} className="field-label">{label}</span>
      <div role="group" aria-labelledby={`${id}-label`} className="inline-flex items-center rounded-ctl border-[1.5px] border-line bg-white">
        <button type="button" aria-label="Decrease" disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))} className="inline-flex size-12 items-center justify-center text-ink hover:bg-mist disabled:opacity-30">
          <Minus className="size-4" />
        </button>
        <output aria-live="polite" className="w-12 text-center text-lg font-semibold tabular-nums text-ink">
          {value}
          {value === max ? '+' : ''}
        </output>
        <button type="button" aria-label="Increase" disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))} className="inline-flex size-12 items-center justify-center text-ink hover:bg-mist disabled:opacity-30">
          <Plus className="size-4" />
        </button>
      </div>
    </div>
  );
}

export function Calculator({ data, whatsapp, blockId = 'calc' }) {
  const activities = lines(data.activities);
  const services = lines(data.services);
  const reduce = useReducedMotion();

  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [form, setForm] = useState({
    activity: '',
    jurisdiction: '',
    owners: 1,
    visas: 1,
    office: 'Not sure',
    extras: [],
    name: '',
    phone: '',
    email: '',
    website: '',
  });
  const [state, setState] = useState('idle'); // idle | sending | sent
  const [error, setError] = useState('');

  const update = (patch) => setForm((f) => ({ ...f, ...patch }));

  // Pick up the jurisdiction chosen in the hero's licence preview.
  useEffect(() => {
    const apply = (name) => {
      const match = JURISDICTIONS.find((j) => j.value.toLowerCase() === String(name || '').toLowerCase());
      if (match) setForm((f) => ({ ...f, jurisdiction: match.value }));
    };
    apply(window.__czJurisdiction);
    const onChoose = (e) => apply(e.detail);
    window.addEventListener('cz:jurisdiction', onChoose);
    return () => window.removeEventListener('cz:jurisdiction', onChoose);
  }, []);

  function go(next) {
    setError('');
    if (next > step) {
      if (step === 0 && (!form.activity || !form.jurisdiction)) {
        return setError('Choose a business activity and a jurisdiction to continue.');
      }
    }
    setDirection(next > step ? 1 : -1);
    setStep(next);
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) return setError('Enter your name.');
    if (!form.phone.trim() && !form.email.trim()) return setError('Add a phone number or an email address so we can send your costs.');

    setState('sending');
    const result = await submitLead({
      name: form.name,
      phone: form.phone,
      email: form.email,
      website: form.website,
      source: 'calculator',
      service: form.jurisdiction === 'Not sure' ? 'Company setup' : `${form.jurisdiction} company setup`,
      details: {
        'Business activity': form.activity,
        Jurisdiction: form.jurisdiction,
        Owners: form.owners,
        'Residence visas': form.visas,
        'Office space': form.office,
        'Extra services': form.extras.join(', ') || 'None selected',
      },
    });
    if (result.ok) setState('sent');
    else {
      setState('idle');
      setError(result.error);
    }
  }

  const slide = {
    initial: reduce ? { opacity: 0 } : { opacity: 0, x: direction * 28 },
    animate: { opacity: 1, x: 0 },
    exit: reduce ? { opacity: 0 } : { opacity: 0, x: direction * -28 },
    transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] },
  };

  const toggleExtra = (name) =>
    update({ extras: form.extras.includes(name) ? form.extras.filter((x) => x !== name) : [...form.extras, name] });

  return (
    <section id={data.anchor || undefined} className={cn('relative py-16 sm:py-20 lg:py-28', TONES[data.tone] || TONES.mist)}>
      <div className="wrap grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="lg:sticky lg:top-36 lg:self-start">
          {data.heading && <h2 className="display-2">{data.heading}</h2>}
          {data.text && <p className="lede mt-5 max-w-md">{data.text}</p>}
          <ul className="mt-8 space-y-3">
            {['Takes about a minute', 'Itemised costs, no hidden charges', 'No obligation'].map((point) => (
              <li key={point} className="flex items-center gap-3 font-medium">
                <Check className="size-4 text-accent" strokeWidth={3} aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-panel border border-line bg-white p-5 text-body shadow-lift sm:p-9">
          {state === 'sent' ? (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="py-6" role="status">
              <CircleCheck className="size-12 text-whatsapp" aria-hidden="true" />
              <h3 className="mt-5 text-2xl font-semibold !text-ink">Request sent</h3>
              <p className="mt-2 max-w-md">
                Thank you, {form.name.split(' ')[0]}. An advisor will send the cost breakdown for your {form.jurisdiction === 'Not sure' ? '' : `${form.jurisdiction.toLowerCase()} `}setup.
              </p>
              <dl className="mt-6 grid gap-x-8 gap-y-3 border-t border-line pt-6 text-[0.95rem] sm:grid-cols-2">
                {[
                  ['Business activity', form.activity],
                  ['Jurisdiction', form.jurisdiction],
                  ['Owners', form.owners],
                  ['Residence visas', form.visas],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-sm text-muted">{k}</dt>
                    <dd className="font-semibold text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
              {whatsapp && whatsapp !== '#' && (
                <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-outline mt-8">
                  <WhatsAppIcon className="size-5 text-whatsapp" />
                  Continue on WhatsApp
                </a>
              )}
            </motion.div>
          ) : (
            <form onSubmit={onSubmit} noValidate>
              {/* Progress */}
              <ol className="mb-8 grid grid-cols-3 gap-2" aria-label="Progress">
                {STEPS.map((label, i) => (
                  <li key={label} aria-current={step === i ? 'step' : undefined}>
                    <span className="block h-1.5 overflow-hidden rounded-full bg-line">
                      <motion.span className="block h-full origin-left rounded-full bg-accent" initial={false} animate={{ scaleX: i <= step ? 1 : 0 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }} />
                    </span>
                    <span className={cn('mt-2 block text-[0.82rem] font-semibold sm:text-sm', i <= step ? 'text-ink' : 'text-muted')}>
                      <span className="tabular-nums">{i + 1}.</span> {label}
                    </span>
                  </li>
                ))}
              </ol>

              <div className="relative min-h-[21rem]">
                <AnimatePresence mode="wait" initial={false} custom={direction}>
                  {step === 0 && (
                    <motion.div key="s0" {...slide} className="grid gap-6">
                      <div>
                        <label htmlFor={`${blockId}-activity`} className="field-label">Which business activity are you planning?</label>
                        <select id={`${blockId}-activity`} className="field" value={form.activity} onChange={(e) => update({ activity: e.target.value })}>
                          <option value="">Select a business activity</option>
                          {activities.map((a) => (
                            <option key={a} value={a}>{a}</option>
                          ))}
                        </select>
                      </div>
                      <fieldset>
                        <legend className="field-label">Where do you want to set up?</legend>
                        <div className="grid gap-2.5 sm:grid-cols-2">
                          {JURISDICTIONS.map((j) => {
                            const checked = form.jurisdiction === j.value;
                            return (
                              <label
                                key={j.value}
                                className={cn(
                                  'relative flex cursor-pointer items-start gap-3 rounded-ctl border-[1.5px] p-3.5 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-royal',
                                  checked ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-[#c3c9de]'
                                )}
                              >
                                <input type="radio" name={`${blockId}-jurisdiction`} value={j.value} checked={checked} onChange={() => update({ jurisdiction: j.value })} className="sr-only" />
                                <span className={cn('mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full border-2', checked ? 'border-white bg-white text-ink' : 'border-line')}>
                                  {checked && <Check className="size-3" strokeWidth={4} aria-hidden="true" />}
                                </span>
                                <span>
                                  <span className={cn('block font-semibold leading-tight', checked ? 'text-white' : 'text-ink')}>{j.value}</span>
                                  <span className={cn('mt-0.5 block text-sm leading-snug', checked ? 'text-white/75' : 'text-muted')}>{j.hint}</span>
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </fieldset>
                    </motion.div>
                  )}

                  {step === 1 && (
                    <motion.div key="s1" {...slide} className="grid gap-6">
                      <div className="flex flex-wrap gap-x-10 gap-y-6">
                        <Stepper id={`${blockId}-owners`} label="How many owners?" value={form.owners} min={1} max={10} onChange={(owners) => update({ owners })} />
                        <Stepper id={`${blockId}-visas`} label="Residence visas needed" value={form.visas} min={0} max={20} onChange={(visas) => update({ visas })} />
                      </div>
                      <fieldset>
                        <legend className="field-label">Do you need office space?</legend>
                        <div className="inline-grid grid-cols-3 rounded-ctl bg-mist p-1">
                          {['Yes', 'No', 'Not sure'].map((option) => (
                            <label key={option} className={cn('cursor-pointer rounded-[calc(var(--cz-r-sm)-3px)] px-4 py-2.5 text-center text-[0.95rem] font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-royal', form.office === option ? 'bg-white text-ink shadow-sm' : 'text-body hover:text-ink')}>
                              <input type="radio" name={`${blockId}-office`} value={option} checked={form.office === option} onChange={() => update({ office: option })} className="sr-only" />
                              {option}
                            </label>
                          ))}
                        </div>
                      </fieldset>
                      {services.length > 0 && (
                        <fieldset>
                          <legend className="field-label">Anything else you will need? <span className="font-normal text-muted">(optional)</span></legend>
                          <div className="flex flex-wrap gap-2">
                            {services.map((service) => {
                              const checked = form.extras.includes(service);
                              return (
                                <label key={service} className={cn('inline-flex cursor-pointer items-center gap-2 rounded-full border-[1.5px] px-3.5 py-2 text-[0.9rem] font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-royal', checked ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:border-[#c3c9de]')}>
                                  <input type="checkbox" checked={checked} onChange={() => toggleExtra(service)} className="sr-only" />
                                  {checked && <Check className="size-3.5" strokeWidth={3.5} aria-hidden="true" />}
                                  {service}
                                </label>
                              );
                            })}
                          </div>
                        </fieldset>
                      )}
                    </motion.div>
                  )}

                  {step === 2 && (
                    <motion.div key="s2" {...slide} className="grid gap-4 sm:grid-cols-2">
                      <p className="rounded-ctl bg-mist px-4 py-3 text-[0.95rem] sm:col-span-2">
                        <span className="font-semibold text-ink">{form.activity}</span>, {form.jurisdiction.toLowerCase()}, {form.owners} owner{form.owners > 1 ? 's' : ''}, {form.visas} visa{form.visas === 1 ? '' : 's'}
                      </p>
                      <div className="sm:col-span-2">
                        <label htmlFor={`${blockId}-name`} className="field-label">Full name</label>
                        <input id={`${blockId}-name`} className="field" autoComplete="name" value={form.name} onChange={(e) => update({ name: e.target.value })} />
                      </div>
                      <div>
                        <label htmlFor={`${blockId}-phone`} className="field-label">Phone or WhatsApp</label>
                        <input id={`${blockId}-phone`} className="field" type="tel" inputMode="tel" autoComplete="tel" placeholder="+971" value={form.phone} onChange={(e) => update({ phone: e.target.value })} />
                      </div>
                      <div>
                        <label htmlFor={`${blockId}-email`} className="field-label">Email</label>
                        <input id={`${blockId}-email`} className="field" type="email" autoComplete="email" value={form.email} onChange={(e) => update({ email: e.target.value })} />
                      </div>
                      <div className="absolute -left-[9999px] size-px overflow-hidden" aria-hidden="true">
                        <label>
                          Website
                          <input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => update({ website: e.target.value })} />
                        </label>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {error && (
                <p role="alert" className="mt-4 rounded-ctl bg-accent/10 px-3.5 py-2.5 text-sm font-medium text-accent">
                  {error}
                </p>
              )}

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-6">
                {step > 0 ? (
                  <button type="button" onClick={() => go(step - 1)} className="btn btn-outline">
                    <ArrowLeft className="size-4" aria-hidden="true" />
                    Back
                  </button>
                ) : (
                  <span />
                )}
                {step < 2 ? (
                  <button type="button" onClick={() => go(step + 1)} className="btn btn-ink">
                    Next step
                  </button>
                ) : (
                  <button type="submit" className="btn btn-primary" disabled={state === 'sending'}>
                    {state === 'sending' && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
                    {state === 'sending' ? 'Sending…' : 'Get my cost breakdown'}
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
