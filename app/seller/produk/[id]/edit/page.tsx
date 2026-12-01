import { notFound, redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getSeller } from '@/lib/seller';
import ProductForm from '@/components/ProductForm';
import type { Category, Product } from '@/lib/types';

export const metadata: Metadata = { title: 'Edit Produk' };

export default async function ProductEditPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const { supabase, store } = await getSeller();
  if (!store) redirect('/seller/toko?error=toko');

  // Hanya produk milik toko sendiri (dicek eksplisit + dijaga RLS)
  const { data: product } = await supabase.from('products').select('*').eq('id', id).eq('store_id', store.id).maybeSingle<Product>();
  if (!product) notFound();

  const { data: categories } = await supabase.from('categories').select('*').order('name');

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-3xl font-black text-slate-950">Edit Produk</h1>
      <ProductForm categories={(categories ?? []) as Category[]} product={product} />
    </div>
  );
}
