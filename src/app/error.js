'use client';

import { useEffect } from 'react';

// Shown when a page fails to load (for example when the database cannot be reached).
export default function ErrorPage({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-ink px-6 text-center text-white/80">
      <h1 className="display-2 !text-white">This page could not be loaded</h1>
      <p className="lede mt-4 max-w-md">Please try again in a moment. If it keeps happening, contact us by phone or WhatsApp.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={() => reset()} className="btn btn-primary">
          Try again
        </button>
        <a href="/" className="btn btn-ghost-light">
          Go to the home page
        </a>
      </div>
    </main>
  );
}
