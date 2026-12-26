import { redirect } from 'next/navigation';
import { Shell } from '@/components/admin/Shell';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Admin | Centriz', robots: { index: false, follow: false } };

export default async function AdminLayout({ children }) {
  // The proxy already checks the session cookie; this also confirms the account still exists and is active.
  const user = await getCurrentUser();
  if (!user) redirect('/admin/login');

  return <Shell user={{ name: user.name, email: user.email, role: user.role }}>{children}</Shell>;
}
