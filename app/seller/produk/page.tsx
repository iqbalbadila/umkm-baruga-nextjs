import Link from 'next/link';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSeller } from '@/lib/seller';
import { formatNumber, formatRupiah } from '@/lib/utils';
import Photo from '@/components/Photo';
import DeleteProductButton from '@/components/DeleteProductButton';
import type { Product } from '@/lib/types';

export const metadata: Metadata = { title: 'Produk Saya' };

const FLASH: Record<string, string> = { dibuat: 'Produk berhasil ditambahkan.', diperbarui: 'Produk berhasil diperbarui.', dihapus: 'Produk berhasil dihapus.' };

export default async function ProductIndex({ searchParams }: { searchParams: Promise<{ success?: string }> }) {
  const { success } = await searchParams;
  const { supabase, store } = await getSeller();
  if (!store) redirect('/seller/toko?error=toko');

  const { data } = await supabase
    .from('products')
    .select('*, category:categories(name)')
    .eq('store_id', store.id)
    .order('created_at', { ascending: false });
  const products = (data ?? []) as unknown as (Product & { category: { name: string } | { name: string }[] | null })[];

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-black text-slate-950">Produk Saya</h1>
        <Link href="/seller/produk/create" className="rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-black text-white hover:bg-emerald-700">+ Tambah produk</Link>
      </div>

      {success && FLASH[success] && <p className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">{FLASH[success]}</p>}

      {products.length ? (
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <ul className="divide-y divide-slate-100">
            {products.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-4 p-4">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-slate-100"><Photo path={p.photo} alt={p.product_name} sizes="64px" /></div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 font-black text-slate-950">{p.product_name}</p>
                  <p className="text-xs text-slate-500">
                    {(Array.isArray(p.category) ? p.category[0]?.name : p.category?.name) ?? '-'} · {p.price ? `${formatRupiah(p.price)}${p.unit ? ` / ${p.unit}` : ''}` : 'Hubungi penjual'} · 👁 {formatNumber(p.view_count)}
                  </p>
                </div>
                <span className={`rounded-full px-3 py-1 text-[10px] font-black uppercase ${p.stock_status === 'tersedia' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                  {p.stock_status === 'tersedia' ? 'Tersedia' : 'Kosong'}
                </span>
                <div className="flex gap-2">
                  <Link href={`/produk/${p.id}`} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50">Lihat</Link>
                  <Link href={`/seller/produk/${p.id}/edit`} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50">Edit</Link>
                  <DeleteProductButton id={p.id} name={p.product_name} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">Belum ada produk. Tambahkan produk pertama Anda.</div>
      )}
    </div>
  );
}
