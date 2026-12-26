import Link from 'next/link';

// Fallback for addresses that no part of the site handles.
export default function GlobalNotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-ink px-6 text-center text-white/80">
      <p className="font-display text-7xl font-bold text-white/25">404</p>
      <h1 className="display-2 mt-4 !text-white">This page does not exist</h1>
      <Link href="/" className="btn btn-primary mt-8">
        Go to the home page
      </Link>
    </main>
  );
}
