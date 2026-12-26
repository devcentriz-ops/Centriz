'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ExternalLink, FileStack, Image as ImageIcon, Inbox, LayoutDashboard, ListTree, LogOut, Menu, Newspaper, Palette, Settings, TrendingUp, UserCog, Users, X,
} from 'lucide-react';
import { api, ConfirmProvider, ToastProvider, UserContext } from '@/components/admin/ui';
import { cn } from '@/lib/utils';

const NAV = [
  { section: 'Overview', items: [{ href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true }] },
  {
    section: 'Content',
    items: [
      { href: '/admin/pages', label: 'Pages', icon: FileStack },
      { href: '/admin/posts', label: 'Blog posts', icon: Newspaper },
      { href: '/admin/media', label: 'Media library', icon: ImageIcon },
    ],
  },
  { section: 'Enquiries', items: [{ href: '/admin/leads', label: 'Enquiries', icon: Inbox, badge: true }] },
  { section: 'Search', items: [{ href: '/admin/seo', label: 'SEO', icon: TrendingUp }] },
  {
    section: 'Site',
    adminOnly: true,
    items: [
      { href: '/admin/menus', label: 'Menus', icon: ListTree },
      { href: '/admin/appearance', label: 'Appearance', icon: Palette },
      { href: '/admin/settings', label: 'Settings', icon: Settings },
      { href: '/admin/users', label: 'Users', icon: Users },
    ],
  },
];

export function Shell({ user, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [newLeads, setNewLeads] = useState(0);

  useEffect(() => setOpen(false), [pathname]);

  // Small badge with the number of unread enquiries
  useEffect(() => {
    let cancelled = false;
    api('/api/admin/stats')
      .then((d) => !cancelled && setNewLeads(d.counts?.leadsNew || 0))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  async function signOut() {
    await api('/api/auth/logout', { method: 'POST' }).catch(() => {});
    router.replace('/admin/login');
    router.refresh();
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-ink text-white/75">
      <div className="flex h-16 shrink-0 items-center justify-between px-5">
        <Link href="/admin" className="font-display text-xl font-extrabold uppercase tracking-[0.06em] text-white" style={{ fontStretch: '100%' }}>
          C<span className="text-accent">e</span>ntriz
          <span className="ml-2 align-middle text-[0.6rem] font-semibold tracking-[0.2em] text-white/50">Admin</span>
        </Link>
        <button type="button" className="inline-flex size-9 items-center justify-center rounded-lg text-white/70 hover:bg-white/10 lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
          <X className="size-5" />
        </button>
      </div>

      <nav aria-label="Admin" className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        {NAV.filter((group) => !group.adminOnly || user.role === 'admin').map((group) => (
          <div key={group.section}>
            <p className="px-3 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-white/40">{group.section}</p>
            <ul className="mt-2 space-y-0.5">
              {group.items.map((item) => {
                const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2.5 text-[0.92rem] font-medium transition-colors',
                        active ? 'bg-white/[0.12] text-white' : 'hover:bg-white/[0.06] hover:text-white'
                      )}
                    >
                      <item.icon className={cn('size-[1.15rem]', active ? 'text-accent' : 'text-white/55')} aria-hidden="true" />
                      <span className="flex-1">{item.label}</span>
                      {item.badge && newLeads > 0 && (
                        <span className="rounded-full bg-accent px-2 py-0.5 text-[0.7rem] font-bold leading-none text-white">{newLeads}</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-white/10 p-3">
        <Link href="/admin/account" className={cn('flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-white/[0.06]', pathname === '/admin/account' && 'bg-white/[0.12]')}>
          <span className="inline-flex size-9 items-center justify-center rounded-full bg-white/15 font-semibold text-white">{user.name.slice(0, 1).toUpperCase()}</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-white">{user.name}</span>
            <span className="block truncate text-xs text-white/50">{user.email}</span>
          </span>
          <UserCog className="size-4 text-white/45" aria-hidden="true" />
        </Link>
        <button type="button" onClick={signOut} className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[0.92rem] font-medium hover:bg-white/[0.06] hover:text-white">
          <LogOut className="size-[1.15rem] text-white/55" aria-hidden="true" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <UserContext.Provider value={user}>
    <ToastProvider>
      <ConfirmProvider>
        <div className="min-h-dvh bg-[#f4f5fa] text-body">
          {/* Desktop sidebar */}
          <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">{sidebar}</aside>

          {/* Mobile drawer */}
          {open && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <div className="absolute inset-0 bg-ink/60" onClick={() => setOpen(false)} aria-hidden="true" />
              <aside className="absolute inset-y-0 left-0 w-[17rem] max-w-[85vw] shadow-float">{sidebar}</aside>
            </div>
          )}

          <div className="lg:pl-64">
            <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
              <button type="button" className="adm-btn adm-btn-quiet adm-btn-icon lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
                <Menu className="size-5" />
              </button>
              <p className="hidden text-sm text-muted lg:block">
                Signed in as <span className="font-semibold text-ink">{user.name}</span>
              </p>
              <a href="/" target="_blank" rel="noopener noreferrer" className="adm-btn adm-btn-plain">
                <ExternalLink className="size-4" aria-hidden="true" />
                View website
              </a>
            </header>
            <main className="mx-auto w-full max-w-[84rem] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">{children}</main>
          </div>
        </div>
      </ConfirmProvider>
    </ToastProvider>
    </UserContext.Provider>
  );
}
