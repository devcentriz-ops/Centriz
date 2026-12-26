'use client';

import { useEffect, useMemo, useState } from 'react';
import { LoaderCircle, Save } from 'lucide-react';
import { api, ErrorNote, Loading, useToast, useUnsavedWarning } from '@/components/admin/ui';

/** Loads the site settings and returns helpers for editing and saving them. */
export function useSettings() {
  const toast = useToast();
  const [settings, setSettings] = useState(null);
  const [saved, setSaved] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/api/admin/settings')
      .then((d) => {
        setSettings(d.settings);
        setSaved(JSON.stringify(d.settings));
      })
      .catch((err) => setError(err.message));
  }, []);

  const dirty = useMemo(() => Boolean(settings) && JSON.stringify(settings) !== saved, [settings, saved]);
  useUnsavedWarning(dirty);

  async function save(message = 'Settings saved') {
    setBusy(true);
    try {
      const d = await api('/api/admin/settings', { method: 'PUT', body: settings });
      setSettings(d.settings);
      setSaved(JSON.stringify(d.settings));
      toast(message);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  const setSection = (section, value) => setSettings((s) => ({ ...s, [section]: value }));
  const reset = () => setSettings(JSON.parse(saved));

  return { settings, setSettings, setSection, error, dirty, busy, save, reset };
}

/** Standard save bar shown at the top of settings screens. */
export function SaveBar({ dirty, busy, onSave, onReset, label = 'Save changes' }) {
  return (
    <div className="flex items-center gap-2">
      {dirty && (
        <button type="button" className="adm-btn adm-btn-quiet" onClick={onReset} disabled={busy}>Discard</button>
      )}
      <button type="button" className="adm-btn adm-btn-accent" onClick={onSave} disabled={busy || !dirty}>
        {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />}
        {label}
      </button>
    </div>
  );
}

export function SettingsGate({ state, children }) {
  if (state.error) return <ErrorNote message={state.error} />;
  if (!state.settings) return <Loading />;
  return children;
}
