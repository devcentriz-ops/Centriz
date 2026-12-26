'use client';

import { useState } from 'react';
import { Pencil, Trash2, UserPlus } from 'lucide-react';
import { api, Badge, ErrorNote, Field, Loading, Modal, PageTitle, Toggle, useConfirm, useLoad, useToast } from '@/components/admin/ui';
import { formatDateTime } from '@/lib/utils';

const BLANK = { name: '', email: '', role: 'editor', active: true, password: '' };

export default function UsersPage() {
  const toast = useToast();
  const confirm = useConfirm();
  const { data, loading, error, reload } = useLoad('/api/admin/users');
  const [editing, setEditing] = useState(null); // null | { ...user } (no _id = new)
  const [busy, setBusy] = useState(false);

  const items = data?.items || [];
  const set = (patch) => setEditing((u) => ({ ...u, ...patch }));

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const body = { name: editing.name, email: editing.email, role: editing.role, active: editing.active, password: editing.password };
      if (editing._id) await api(`/api/admin/users/${editing._id}`, { method: 'PUT', body });
      else await api('/api/admin/users', { method: 'POST', body });
      toast(editing._id ? 'User updated' : 'User added');
      setEditing(null);
      reload();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  async function remove(user) {
    const ok = await confirm({
      title: `Remove ${user.name}?`,
      message: `${user.email} will no longer be able to sign in to the dashboard.`,
      confirmLabel: 'Remove user',
    });
    if (!ok) return;
    try {
      await api(`/api/admin/users/${user._id}`, { method: 'DELETE' });
      toast('User removed');
      reload();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  return (
    <>
      <PageTitle title="Users" text="People who can sign in to this dashboard. Admins can change everything; editors manage pages, posts, media and enquiries.">
        <button type="button" className="adm-btn adm-btn-primary" onClick={() => setEditing({ ...BLANK })}><UserPlus className="size-4" /> Add user</button>
      </PageTitle>

      {loading && !data ? (
        <Loading />
      ) : error ? (
        <ErrorNote message={error} onRetry={reload} />
      ) : (
        <div className="adm-card overflow-hidden">
          <ul className="divide-y divide-line">
            {items.map((user) => (
              <li key={user._id} className="flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:gap-4 sm:px-5">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-ink font-semibold text-white max-sm:hidden">{user.name.slice(0, 1).toUpperCase()}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-ink">{user.name}</span>
                  <span className="block truncate text-sm text-body">{user.email}</span>
                </span>
                <span className="flex items-center justify-between gap-3 sm:justify-end">
                  <span className="flex items-center gap-2 text-xs text-muted">
                    <Badge tone={user.role} />
                    {!user.active && <Badge tone="inactive">Deactivated</Badge>}
                    <span className="hidden lg:inline">{user.lastLoginAt ? `Last sign-in ${formatDateTime(user.lastLoginAt)}` : 'Never signed in'}</span>
                  </span>
                  <span className="flex">
                    <button type="button" className="adm-btn adm-btn-quiet adm-btn-icon" onClick={() => setEditing({ ...user, password: '' })} aria-label={`Edit ${user.name}`} title="Edit"><Pencil className="size-4" /></button>
                    <button type="button" className="adm-btn adm-btn-quiet adm-btn-icon hover:!bg-rose-50 hover:!text-rose-700" onClick={() => remove(user)} aria-label={`Remove ${user.name}`} title="Remove"><Trash2 className="size-4" /></button>
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?._id ? 'Edit user' : 'Add user'} size="sm">
        {editing && (
          <form onSubmit={save} className="grid gap-4">
            <Field label="Name" htmlFor="user-name">
              <input id="user-name" className="adm-input" required value={editing.name} onChange={(e) => set({ name: e.target.value })} />
            </Field>
            <Field label="Email" htmlFor="user-email">
              <input id="user-email" type="email" className="adm-input" required autoComplete="off" value={editing.email} onChange={(e) => set({ email: e.target.value })} />
            </Field>
            <Field label="Role" htmlFor="user-role">
              <select id="user-role" className="adm-input" value={editing.role} onChange={(e) => set({ role: e.target.value })}>
                <option value="editor">Editor: pages, posts, media, enquiries</option>
                <option value="admin">Admin: everything, including settings and users</option>
              </select>
            </Field>
            <Field label={editing._id ? 'New password' : 'Password'} htmlFor="user-password" hint={editing._id ? 'Leave empty to keep the current password.' : 'At least 8 characters. Share it with the user privately.'}>
              <input id="user-password" type="password" className="adm-input" autoComplete="new-password" minLength={8} required={!editing._id} value={editing.password} onChange={(e) => set({ password: e.target.value })} />
            </Field>
            <Toggle id="user-active" label="Can sign in" hint="Turn off to block access without deleting the account." checked={editing.active} onChange={(active) => set({ active })} />
            <div className="mt-2 flex justify-end gap-2">
              <button type="button" className="adm-btn adm-btn-plain" onClick={() => setEditing(null)}>Cancel</button>
              <button type="submit" className="adm-btn adm-btn-primary" disabled={busy}>{editing._id ? 'Save user' : 'Add user'}</button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
