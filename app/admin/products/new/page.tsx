import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth';
import { PageHeader } from '@/components/admin/ui';
import { ProductAdminForm } from '@/components/admin/forms';
import type { Category } from '@/lib/types';

export const metadata: Metadata = { title: 'Tambah Produk' };

export default async function NewProduct({ searchParams }: { searchParams: Promise<{ store?: string }> }) {
  const sp = await searchParams;
  const { db } = await requireAdmin();
  const [{ data: stores }, { data: categories }] = await Promise.all([
    db.from('stores').select('id, store_name').order('store_name'),
    db.from('categories').select('*').order('name'),
  ]);

  return (
    <div className="max-w-3xl">
      <PageHeader title="Tambah produk" />
      <ProductAdminForm stores={stores ?? []} categories={(categories ?? []) as Category[]} defaultStoreId={Number(sp.store) > 0 ? Number(sp.store) : undefined} />
    </div>
  );
}
