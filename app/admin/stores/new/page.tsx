import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth';
import { PageHeader } from '@/components/admin/ui';
import { StoreAdminForm } from '@/components/admin/forms';
import type { AdminUserRow } from '@/lib/types';

export const metadata: Metadata = { title: 'Tambah Toko' };

export default async function NewStore() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.rpc('admin_list_users');

  // Hanya penjual yang belum punya toko
  const owners = ((data ?? []) as AdminUserRow[])
    .filter((u) => u.role === 'penjual' && !u.store_id)
    .map((u) => ({ id: u.id, label: `${u.name} (${u.email})` }));

  return (
    <div className="max-w-3xl">
      <PageHeader title="Tambah toko" subtitle={owners.length ? undefined : 'Semua penjual sudah punya toko. Tambahkan penjual baru terlebih dahulu.'} />
      <StoreAdminForm owners={owners} />
    </div>
  );
}
