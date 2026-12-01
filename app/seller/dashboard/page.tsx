import Link from 'next/link';
import type { Metadata } from 'next';
import { getSeller } from '@/lib/seller';
import { formatNumber, formatRupiah, getStoreStatus } from '@/lib/utils';
import StoreHoursCard from '@/components/StoreHoursCard';
import Stars from '@/components/Stars';
import type { Product } from '@/lib/types';

export const metadata: Metadata = { title: 'Dashboard Penjual' };

export default async function SellerDashboard() {
  const { supabase, store } = await getSeller();

  if (!store) {
    return (
      <div className="rounded-3xl border border-dashed border-emerald-300 bg-emerald-50 p-10 text-center">
        <h1 className="text-2xl font-black text-slate-950">Selamat datang!</h1>
        <p className="mt-2 text-slate-600">Lengkapi profil toko Anda terlebih dahulu agar produk bisa tampil di katalog.</p>
        <Link href="/seller/toko" className="mt-6 inline-block rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-black text-white hover:bg-emerald-700">Lengkapi profil toko</Link>
      </div>
    );
  }

  const { data } = await supabase
    .from('products')
    .select('*, category:categories(name)')
    .eq('store_id', store.id)
    .order('view_count', { ascending: false })
    .order('created_at', { ascending: false });
  const products = (data ?? []) as unknown as (Product & { category: { name: string } | { name: string }[] | null })[];
  const catName = (p: (typeof products)[number]) => (Array.isArray(p.category) ? p.category[0]?.name : p.category?.name) ?? '-';

  const total = products.length;
  const available = products.filter((p) => p.stock_status === 'tersedia').length;
  const totalViews = products.reduce((a, p) => a + Number(p.view_count), 0);
  const top = products.slice(0, 5);
  const latest = [...products].sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at)).slice(0, 5);

  const cards = [
    { label: 'Total produk', value: formatNumber(total) },
    { label: 'Tersedia', value: formatNumber(available) },
    { label: 'Stok kosong', value: formatNumber(total - available) },
    { label: 'Dilihat (produk)', value: formatNumber(totalViews) },
    { label: 'Dilihat (toko)', value: formatNumber(store.view_count) },
  ];

  const List = ({ title, items }: { title: string; items: typeof products }) => (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-black text-slate-950">{title}</h2>
      {items.length ? (
        <ul className="mt-4 divide-y divide-slate-100">
          {items.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <Link href={`/seller/produk/${p.id}/edit`} className="line-clamp-1 font-bold text-slate-900 hover:text-emerald-700">{p.product_name}</Link>
                <p className="text-xs text-slate-500">{catName(p)} · {p.price ? formatRupiah(p.price) : 'Hubungi penjual'}</p>
              </div>
              <span className="shrink-0 text-xs font-bold text-slate-500">👁 {formatNumber(p.view_count)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-slate-500">Belum ada produk.</p>
      )}
    </section>
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-950">{store.store_name}</h1>
          <div className="mt-1"><Stars rating={store.rating} count={store.rating_count} /></div>
        </div>
        <Link href="/seller/produk/create" className="rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-black text-white hover:bg-emerald-700">+ Tambah produk</Link>
      </div>

      <StoreHoursCard store={store} status={getStoreStatus(store)} />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {cards.map((c) => (
          <div key={c.label} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-3xl font-black text-emerald-700">{c.value}</p>
            <p className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-500">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <List title="Produk paling banyak dilihat" items={top} />
        <List title="Produk terbaru" items={latest} />
      </div>
    </div>
  );
}