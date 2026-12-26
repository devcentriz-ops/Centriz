import { Suspense } from 'react';
import { LoginForm } from '@/components/admin/LoginForm';
import { Rosette } from '@/components/site/Decor';

export const metadata = { title: 'Sign in | Centriz Admin', robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <main className="relative isolate flex min-h-dvh items-center justify-center overflow-hidden bg-ink px-5 py-12">
      <Rosette spin className="pointer-events-none absolute -right-52 -top-60 -z-10 size-[48rem] text-white/[0.08]" />
      <Rosette className="pointer-events-none absolute -bottom-72 -left-60 -z-10 size-[38rem] text-white/[0.05]" lines={24} />

      <div className="w-full max-w-md">
        <p className="mb-8 text-center font-display text-3xl font-extrabold uppercase tracking-[0.06em] text-white" style={{ fontStretch: '100%' }}>
          C<span className="text-accent">e</span>ntriz
        </p>
        <div className="rounded-2xl border border-white/15 bg-white p-7 shadow-float sm:p-9">
          <h1 className="text-2xl font-bold">Sign in to the dashboard</h1>
          <p className="mt-1.5 text-sm text-body">Manage pages, blog posts, enquiries and site settings.</p>
          <Suspense fallback={null}>
            <LoginForm />
          </Suspense>
        </div>
        <p className="mt-6 text-center text-sm text-white/60">
          <a href="/" className="underline underline-offset-4 hover:text-white">Back to the website</a>
        </p>
      </div>
    </main>
  );
}
