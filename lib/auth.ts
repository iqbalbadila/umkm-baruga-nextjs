import { cache } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export type Role = 'admin' | 'penjual';

/** User + role saat ini (di-cache per request supaya Navbar/layout/page tidak query berulang). */
export const getCurrentUser = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, role: null as Role | null };

  const { data } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle();
  return { supabase, user, role: (data?.role === 'admin' ? 'admin' : 'penjual') as Role };
});

/**
 * Pagar server-side untuk semua halaman & aksi admin.
 * Middleware hanya lapisan pertama; fungsi ini yang benar-benar menjamin keamanannya.
 * Mengembalikan `db` (service role) untuk operasi tanpa batasan RLS.
 */
export async function requireAdmin() {
  const { supabase, user, role } = await getCurrentUser();
  if (!user) redirect('/login?next=/admin');
  if (role !== 'admin') redirect('/seller/dashboard');
  return { supabase, user, db: createAdminClient() };
}
