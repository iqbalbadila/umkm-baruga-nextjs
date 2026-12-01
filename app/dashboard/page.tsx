import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';

/** Pintu masuk tunggal setelah login: arahkan sesuai role. */
export default async function DashboardRedirect() {
  const { user, role } = await getCurrentUser();
  if (!user) redirect('/login');
  redirect(role === 'admin' ? '/admin' : '/seller/dashboard');
}
