import { notFound } from 'next/navigation';
import { BlockRenderer } from '@/components/blocks';
import { getPage, getSettings } from '@/lib/content';
import { getSession } from '@/lib/auth';
import { buildMetadata } from '@/lib/page-meta';

export const dynamic = 'force-dynamic';

async function load() {
  const [settings, session] = await Promise.all([getSettings(), getSession()]);
  const page = await getPage('home', Boolean(session));
  return { settings, page };
}

export async function generateMetadata() {
  const { settings, page } = await load();
  if (!page) return {};
  return buildMetadata({ doc: page, settings, path: '/' });
}

export default async function HomePage() {
  const { settings, page } = await load();
  if (!page) notFound();
  return <BlockRenderer blocks={page.blocks} settings={settings} page={page} />;
}
