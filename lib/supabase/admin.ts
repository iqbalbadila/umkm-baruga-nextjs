import { createClient } from '@supabase/supabase-js';

/**
 * Client dengan SERVICE ROLE KEY: melewati RLS & pembatasan kolom.
 * HANYA boleh dipanggil dari kode server (server action / server component)
 * dan HANYA setelah requireAdmin() lolos. Jangan pernah import dari file 'use client'.
 */
export function createAdminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error('SUPABASE_SERVICE_ROLE_KEY belum diatur di environment.');
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
