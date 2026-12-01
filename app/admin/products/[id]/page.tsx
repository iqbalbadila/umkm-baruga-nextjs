import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth';
import { PageHeader } from '@/components/admin/ui';
import { ProductAdminForm } from '@/components/admin/forms';
import type { Category, Product } from '@/lib/types';

export const metadata: Metadata = { title: 'Edit Produk' };

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) notFound();

  const { db } = await requireAdmin();
  const [{ data: product }, { data: stores }, { data: categories }] = await Promise.all([
    db.from('products').select('*').eq('id', productId).maybeSingle(),
    db.from('stores').select('id, store_name').order('store_name'),
    db.from('categories').select('*').order('name'),
  ]);
  if (!product) notFound();

  return (
    <div className="max-w-3xl">
      <PageHeader title="Edit produk" subtitle={product.product_name} />
      <ProductAdminForm product={product as Product} stores={stores ?? []} categories={(categories ?? []) as Category[]} />
    </div>
  );
}
