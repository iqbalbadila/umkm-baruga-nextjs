import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getSeller } from '@/lib/seller';
import ProductForm from '@/components/ProductForm';
import type { Category } from '@/lib/types';

export const metadata: Metadata = { title: 'Tambah Produk' };

export default async function ProductCreatePage() {
  const { supabase, store } = await getSeller();
  if (!store) redirect('/seller/toko?error=toko');
  const { data } = await supabase.from('categories').select('*').order('name');

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-3xl font-black text-slate-950">Tambah Produk</h1>
      <ProductForm categories={(data ?? []) as Category[]} />
    </div>
  );
}
