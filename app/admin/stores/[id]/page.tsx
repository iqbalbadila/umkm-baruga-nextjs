import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth';
import { PageHeader } from '@/components/admin/ui';
import { StoreAdminForm } from '@/components/admin/forms';
import type { Store } from '@/lib/types';

export const metadata: Metadata = { title: 'Edit Toko' };

export default async function EditStore({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const storeId = Number(id);
  if (!Number.isInteger(storeId) || storeId <= 0) notFound();

  const { db } = await requireAdmin();
  const { data: store } = await db.from('stores').select('*, owner:profiles(id, name)').eq('id', storeId).maybeSingle();
  if (!store) notFound();
  const owner = Array.isArray(store.owner) ? store.owner[0] : store.owner;

  return (
    <div className="max-w-3xl">
      <PageHeader title="Edit toko" subtitle={`Pemilik: ${owner?.name ?? '-'}`} />
      <p className="-mt-3 mb-5 flex gap-4 text-sm font-bold">
        {owner && <Link href={`/admin/users/${owner.id}`} className="text-emerald-700 hover:underline">Edit akun pemilik →</Link>}
        <Link href={`/admin/products?store=${storeId}`} className="text-emerald-700 hover:underline">Lihat produk toko →</Link>
      </p>
      <StoreAdminForm store={store as unknown as Store} />
    </div>
  );
}
