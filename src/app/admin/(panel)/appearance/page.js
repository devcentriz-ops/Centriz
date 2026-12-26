'use client';

import { Check, RotateCcw } from 'lucide-react';
import { Field, PageTitle } from '@/components/admin/ui';
import { SaveBar, SettingsGate, useSettings } from '@/components/admin/SettingsForm';
import { BODY_FONTS, HEADING_FONTS, RADII, isHex } from '@/lib/theme';
import { SETTINGS_DEFAULTS } from '@/lib/settings-defaults';
import { cn } from '@/lib/utils';

const COLOURS = [
  { key: 'ink', label: 'Brand dark', hint: 'Headings, dark sections and the footer.' },
  { key: 'royal', label: 'Highlight', hint: 'Links, icons and glows.' },
  { key: 'accent', label: 'Action colour', hint: 'Buttons and small accents.' },
];

function ColourField({ label, hint, value, onChange }) {
  const valid = isHex(value);
  return (
    <Field label={label} hint={valid ? hint : 'Enter a 6-digit hex colour such as #141b4d.'}>
      <div className="flex items-center gap-2">
        <input type="color" aria-label={`${label} colour picker`} value={valid ? value : '#000000'} onChange={(e) => onChange(e.target.value)} className="size-10 shrink-0 cursor-pointer rounded-lg border border-[#cfd4e4] bg-white p-1" />
        <input className={cn('adm-input font-mono uppercase', !valid && '!border-rose-400')} value={value} maxLength={7} onChange={(e) => onChange(e.target.value.trim())} />
      </div>
    </Field>
  );
}

function Choice({ options, value, onChange, render }) {
  return (
    <div className="grid gap-2 sm:grid-cols-3">
      {Object.entries(options).map(([key, option]) => (
        <button
          key={key}
          type="button"
          aria-pressed={value === key}
          onClick={() => onChange(key)}
          className={cn('relative rounded-lg border bg-white px-3.5 py-3 text-left transition-colors', value === key ? 'border-ink ring-1 ring-ink' : 'border-[#cfd4e4] hover:border-[#9aa2c0]')}
        >
          {value === key && (
            <span className="absolute right-2 top-2 inline-flex size-5 items-center justify-center rounded-full bg-ink text-white">
              <Check className="size-3" strokeWidth={3} />
            </span>
          )}
          {render(key, option)}
        </button>
      ))}
    </div>
  );
}

function Preview({ theme }) {
  const heading = HEADING_FONTS[theme.headingFont] || HEADING_FONTS.bricolage;
  const body = BODY_FONTS[theme.bodyFont] || BODY_FONTS.hanken;
  const radius = RADII[theme.radius] || RADII.soft;
  const ink = isHex(theme.ink) ? theme.ink : '#141b4d';
  const royal = isHex(theme.royal) ? theme.royal : '#2b3a9f';
  const accent = isHex(theme.accent) ? theme.accent : '#e0304e';
  const headingStyle = { fontFamily: heading.stack, fontStretch: heading.stretch, letterSpacing: heading.tracking };

  return (
    <div className="overflow-hidden border border-line" style={{ fontFamily: body.stack, borderRadius: radius.lg }}>
      <div className="p-6 sm:p-8" style={{ background: `radial-gradient(70% 90% at 90% 0%, ${royal}, transparent 70%), ${ink}` }}>
        <p className="text-[1.9rem] font-bold leading-[1.02] text-white sm:text-4xl" style={headingStyle}>Set up your company in Dubai</p>
        <p className="mt-3 max-w-sm text-[0.95rem] leading-relaxed text-white/80">Licence, visas, bank account and paperwork handled by one team.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <span className="inline-flex items-center px-4 py-2.5 text-sm font-semibold text-white" style={{ background: accent, borderRadius: radius.sm }}>Get a free consultation</span>
          <span className="inline-flex items-center border border-white/35 px-4 py-2.5 text-sm font-semibold text-white" style={{ borderRadius: radius.sm }}>WhatsApp us</span>
        </div>
      </div>
      <div className="grid gap-4 bg-white p-6 sm:grid-cols-2 sm:p-8">
        <div>
          <p className="text-2xl font-bold leading-tight" style={{ ...headingStyle, color: ink }}>Business setup packages</p>
          <p className="mt-2 text-sm leading-relaxed text-[#454c6b]">
            Body text looks like this. <span style={{ color: royal, textDecoration: 'underline' }}>Links use the highlight colour.</span>
          </p>
        </div>
        <div className="border border-[#dde1ee] p-4" style={{ borderRadius: radius.md }}>
          <p className="text-xs text-[#6a7192]">starting from</p>
          <p className="text-3xl font-bold leading-none" style={{ ...headingStyle, color: ink }}>AED 6,875</p>
          <span className="mt-3 inline-flex px-3 py-2 text-xs font-semibold text-white" style={{ background: ink, borderRadius: radius.sm }}>Enquire</span>
        </div>
      </div>
    </div>
  );
}

export default function AppearancePage() {
  const state = useSettings();
  const { settings, setSection, dirty, busy, save, reset } = state;
  const theme = settings?.theme;
  const set = (patch) => setSection('theme', { ...theme, ...patch });
  const valid = theme && COLOURS.every((c) => isHex(theme[c.key]));

  return (
    <>
      <PageTitle title="Appearance" text="Brand colours, fonts and corner style for the public website. Changes apply to every page when you save.">
        <SaveBar dirty={dirty && valid} busy={busy} onSave={() => save('Appearance saved')} onReset={reset} />
      </PageTitle>
      <SettingsGate state={state}>
        {theme && (
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="space-y-6">
              <section className="adm-card p-5 sm:p-6">
                <h2 className="mb-5 font-sans text-base font-semibold tracking-normal" style={{ fontStretch: '100%' }}>Colours</h2>
                <div className="grid gap-4 sm:grid-cols-3">
                  {COLOURS.map((c) => (
                    <ColourField key={c.key} label={c.label} hint={c.hint} value={theme[c.key]} onChange={(v) => set({ [c.key]: v })} />
                  ))}
                </div>
              </section>

              <section className="adm-card p-5 sm:p-6">
                <h2 className="mb-5 font-sans text-base font-semibold tracking-normal" style={{ fontStretch: '100%' }}>Fonts</h2>
                <Field label="Headings">
                  <Choice
                    options={HEADING_FONTS}
                    value={theme.headingFont}
                    onChange={(headingFont) => set({ headingFont })}
                    render={(key, font) => (
                      <>
                        <span className="block text-2xl font-bold leading-none text-ink" style={{ fontFamily: font.stack, fontStretch: font.stretch, letterSpacing: font.tracking }}>Aa</span>
                        <span className="mt-2 block text-xs font-medium text-body">{font.label}</span>
                      </>
                    )}
                  />
                </Field>
                <Field label="Body text" className="mt-5">
                  <Choice
                    options={BODY_FONTS}
                    value={theme.bodyFont}
                    onChange={(bodyFont) => set({ bodyFont })}
                    render={(key, font) => (
                      <>
                        <span className="block text-base leading-tight text-ink" style={{ fontFamily: font.stack }}>Clear, readable text</span>
                        <span className="mt-2 block text-xs font-medium text-body">{font.label}</span>
                      </>
                    )}
                  />
                </Field>
              </section>

              <section className="adm-card p-5 sm:p-6">
                <h2 className="mb-5 font-sans text-base font-semibold tracking-normal" style={{ fontStretch: '100%' }}>Corners</h2>
                <Choice
                  options={RADII}
                  value={theme.radius}
                  onChange={(radius) => set({ radius })}
                  render={(key, r) => (
                    <>
                      <span className="block h-9 w-16 border-2 border-ink bg-mist" style={{ borderRadius: r.md }} />
                      <span className="mt-2 block text-xs font-medium text-body">{r.label}</span>
                    </>
                  )}
                />
              </section>

              <button type="button" className="adm-btn adm-btn-plain" onClick={() => setSection('theme', { ...SETTINGS_DEFAULTS.theme })}>
                <RotateCcw className="size-4" /> Restore the Centriz defaults
              </button>
            </div>

            <div className="xl:sticky xl:top-24 xl:self-start">
              <p className="mb-2 text-sm font-semibold text-ink">Preview</p>
              <Preview theme={theme} />
              <p className="mt-3 text-xs text-muted">The preview updates as you choose. Nothing changes on the website until you save.</p>
            </div>
          </div>
        )}
      </SettingsGate>
    </>
  );
}
