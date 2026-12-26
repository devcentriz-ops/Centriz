'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Eye, EyeOff, LoaderCircle } from 'lucide-react';
import { api } from '@/components/admin/ui';

export function LoginForm() {
  const params = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api('/api/auth/login', { method: 'POST', body: { email, password } });
      const next = params.get('next');
      // Only follow internal /admin paths
      window.location.assign(next && next.startsWith('/admin') && !next.startsWith('//') ? next : '/admin');
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-7 grid gap-4">
      <div>
        <label htmlFor="login-email" className="mb-1.5 block text-sm font-semibold text-ink">Email</label>
        <input id="login-email" type="email" autoComplete="username" required className="adm-input !min-h-11" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div>
        <label htmlFor="login-password" className="mb-1.5 block text-sm font-semibold text-ink">Password</label>
        <div className="relative">
          <input id="login-password" type={show ? 'text' : 'password'} autoComplete="current-password" required className="adm-input !min-h-11 pr-11" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-1 top-1 inline-flex size-9 items-center justify-center rounded-md text-muted hover:text-ink">
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </div>
      {error && (
        <p role="alert" className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy} className="adm-btn adm-btn-accent !min-h-11 w-full">
        {busy && <LoaderCircle className="size-4 animate-spin" />}
        {busy ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}
