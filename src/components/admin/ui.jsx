'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CircleAlert, CircleCheck, LoaderCircle, X } from 'lucide-react';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ fetch */

/** Call the admin API. Throws an Error with a readable message when the request fails. */
export async function api(path, { method = 'GET', body, form } = {}) {
  let res;
  try {
    res = await fetch(path, {
      method,
      credentials: 'same-origin',
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: form || (body !== undefined ? JSON.stringify(body) : undefined),
    });
  } catch {
    throw new Error('No connection to the server. Check your internet and try again.');
  }
  if (res.status === 401 && !path.includes('/api/auth/')) {
    window.location.href = `/admin/login?next=${encodeURIComponent(window.location.pathname)}`;
    throw new Error('Your session has ended.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
  return data;
}

/* ------------------------------------------------------------ signed-in user */

export const UserContext = createContext({ name: '', email: '', role: 'editor' });
/** The signed-in dashboard user: { name, email, role } */
export const useUser = () => useContext(UserContext);

/* ----------------------------------------------------------------- toasts */

const ToastContext = createContext(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((message, type = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), type === 'error' ? 6000 : 3200);
  }, []);

  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[200] flex flex-col items-center gap-2 px-4" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.type === 'error' ? 'alert' : 'status'}
            className={cn(
              'pointer-events-auto flex max-w-md items-start gap-2.5 rounded-lg px-4 py-3 text-sm font-medium text-white shadow-float',
              t.type === 'error' ? 'bg-[#b91c3a]' : 'bg-ink'
            )}
          >
            {t.type === 'error' ? <CircleAlert className="mt-0.5 size-4 shrink-0" /> : <CircleCheck className="mt-0.5 size-4 shrink-0" />}
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/* ------------------------------------------------------------------ modal */

export function Modal({ open, onClose, title, children, footer, size = 'md' }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    const previous = document.activeElement;
    ref.current?.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      previous?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;
  const widths = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-4xl', xl: 'max-w-6xl' };

  return (
    <div className="fixed inset-0 z-[150] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-ink/55 backdrop-blur-[2px]" onClick={onClose} aria-hidden="true" />
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn('relative flex max-h-[92dvh] w-full flex-col rounded-t-2xl bg-white shadow-float outline-none sm:rounded-2xl', widths[size])}
      >
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
          <h2 className="font-sans text-base font-semibold tracking-normal text-ink" style={{ fontStretch: '100%' }}>{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="adm-btn adm-btn-quiet adm-btn-icon">
            <X className="size-4" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">{children}</div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line px-5 py-4">{footer}</div>}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- confirm */

const ConfirmContext = createContext(async () => false);
/** const confirm = useConfirm();  if (await confirm({ title, message, confirmLabel })) … */
export const useConfirm = () => useContext(ConfirmContext);

export function ConfirmProvider({ children }) {
  const [state, setState] = useState(null);
  const resolver = useRef(null);

  const confirm = useCallback(
    (options) =>
      new Promise((resolve) => {
        resolver.current = resolve;
        setState(options);
      }),
    []
  );

  const close = (answer) => {
    resolver.current?.(answer);
    resolver.current = null;
    setState(null);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Modal
        open={Boolean(state)}
        onClose={() => close(false)}
        title={state?.title || 'Are you sure?'}
        size="sm"
        footer={
          <>
            <button type="button" className="adm-btn adm-btn-plain" onClick={() => close(false)}>Cancel</button>
            <button type="button" className={cn('adm-btn', state?.danger === false ? 'adm-btn-primary' : 'adm-btn-accent')} onClick={() => close(true)}>
              {state?.confirmLabel || 'Delete'}
            </button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-body">{state?.message}</p>
      </Modal>
    </ConfirmContext.Provider>
  );
}

/* ------------------------------------------------------------ small parts */

export function Field({ label, hint, htmlFor, children, className }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={htmlFor} className="mb-1.5 block text-[0.82rem] font-semibold text-ink">
          {label}
        </label>
      )}
      {children}
      {hint && <p className="mt-1.5 text-xs leading-relaxed text-muted">{hint}</p>}
    </div>
  );
}

export function Toggle({ checked, onChange, label, hint, id }) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-3">
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input id={id} type="checkbox" role="switch" checked={Boolean(checked)} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
        <span className="h-6 w-11 rounded-full bg-[#cfd4e4] transition-colors peer-checked:bg-ink peer-focus-visible:ring-2 peer-focus-visible:ring-royal peer-focus-visible:ring-offset-2" />
        <span className="absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
      </span>
      <span>
        <span className="block text-sm font-semibold text-ink">{label}</span>
        {hint && <span className="mt-0.5 block text-xs leading-relaxed text-muted">{hint}</span>}
      </span>
    </label>
  );
}

const BADGES = {
  published: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  draft: 'bg-amber-50 text-amber-800 ring-amber-600/25',
  new: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  contacted: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  qualified: 'bg-violet-50 text-violet-700 ring-violet-600/20',
  won: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  lost: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  admin: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  editor: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  inactive: 'bg-slate-100 text-slate-500 ring-slate-500/20',
};

export function Badge({ tone, children }) {
  return (
    <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ring-inset', BADGES[tone] || BADGES.lost)}>
      {children || tone}
    </span>
  );
}

export function Spinner({ className }) {
  return <LoaderCircle className={cn('size-5 animate-spin text-muted', className)} aria-label="Loading" />;
}

export function Loading({ label = 'Loading…' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-20 text-sm text-muted">
      <Spinner /> {label}
    </div>
  );
}

export function PageTitle({ title, text, children }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[1.65rem] font-bold leading-tight sm:text-3xl">{title}</h1>
        {text && <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-body">{text}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function EmptyState({ icon: IconCmp, title, text, children }) {
  return (
    <div className="adm-card flex flex-col items-center px-6 py-14 text-center">
      {IconCmp && (
        <span className="mb-4 inline-flex size-12 items-center justify-center rounded-full bg-mist text-royal">
          <IconCmp className="size-6" />
        </span>
      )}
      <h2 className="font-sans text-base font-semibold tracking-normal" style={{ fontStretch: '100%' }}>{title}</h2>
      {text && <p className="mt-1.5 max-w-sm text-sm text-body">{text}</p>}
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}

export function ErrorNote({ message, onRetry }) {
  return (
    <div className="adm-card flex flex-col items-center gap-3 px-6 py-12 text-center">
      <CircleAlert className="size-7 text-accent" />
      <p className="max-w-sm text-sm text-body">{message}</p>
      {onRetry && (
        <button type="button" className="adm-btn adm-btn-plain" onClick={onRetry}>Try again</button>
      )}
    </div>
  );
}

/** Load data from the admin API with loading and error state. */
export function useLoad(path, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    try {
      const data = await api(path);
      setState({ data, loading: false, error: '' });
    } catch (err) {
      setState({ data: null, loading: false, error: err.message });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, ...deps]);
  useEffect(() => {
    load();
  }, [load]);
  return { ...state, reload: load, setData: (data) => setState((s) => ({ ...s, data })) };
}

/** Warn before leaving the page while there are unsaved changes. */
export function useUnsavedWarning(dirty) {
  useEffect(() => {
    if (!dirty) return undefined;
    const handler = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);
}
