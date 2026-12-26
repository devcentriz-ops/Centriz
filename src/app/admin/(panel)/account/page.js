'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, Field, PageTitle, useToast, useUser } from '@/components/admin/ui';

export default function AccountPage() {
  const toast = useToast();
  const router = useRouter();
  const user = useUser();
  const [name, setName] = useState(user.name);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    if (newPassword && newPassword !== confirmPassword) return setError('The two new passwords do not match.');
    setBusy(true);
    try {
      await api('/api/admin/account', { method: 'PUT', body: { name, currentPassword, newPassword } });
      toast(newPassword ? 'Password changed' : 'Account updated');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageTitle title="Your account" text="Change the name shown in the dashboard, or set a new password." />
      <form onSubmit={onSubmit} className="adm-card grid max-w-xl gap-4 p-5 sm:p-6">
        <p className="text-sm text-body">Signed in as <span className="font-semibold text-ink">{user.email}</span></p>
        <Field label="Name" htmlFor="account-name">
          <input id="account-name" className="adm-input" required value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <hr className="my-1 border-line" />
        <p className="text-sm text-body">To change your password, enter the current one and choose a new one. Leave these empty to keep it.</p>
        <Field label="Current password" htmlFor="account-current">
          <input id="account-current" type="password" className="adm-input" autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="New password" htmlFor="account-new" hint="At least 8 characters.">
            <input id="account-new" type="password" className="adm-input" autoComplete="new-password" minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          </Field>
          <Field label="Repeat new password" htmlFor="account-confirm">
            <input id="account-confirm" type="password" className="adm-input" autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
          </Field>
        </div>
        {error && <p role="alert" className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700">{error}</p>}
        <div>
          <button type="submit" className="adm-btn adm-btn-accent" disabled={busy}>Save account</button>
        </div>
      </form>
    </>
  );
}
