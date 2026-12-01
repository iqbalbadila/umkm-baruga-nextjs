import Link from 'next/link';
import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { getCategoriesWithCount, searchProducts, searchStores } from '@/lib/queries';
import { cleanKeyword } from '@/lib/utils';
import ProductCard from '@/components/ProductCard';
import StoreCard from '@/components/StoreCard';

export const metadata: Metadata = { title: 'Pencarian' };
const PER_PAGE = 15;

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ keyword?: string; category?: string; page?: string }> }) {
  const sp = await searchParams;
  const keyword = cleanKeyword(sp.keyword);
  const categorySlug = cleanKeyword(sp.category);
  const page = Math.max(1, Number(sp.page) || 1);

  const supabase = await createClient();
  const [categories, { products, count }, stores] = await Promise.all([
    getCategoriesWithCount(supabase),
    searchProducts(supabase, { keyword, categorySlug, onlyAvailable: true, limit: PER_PAGE, page }),
    keyword ? searchStores(supabase, { keyword, limit: 4 }) : Promise.resolve([]),
  ]);

  const totalPages = Math.max(1, Math.ceil(count / PER_PAGE));
  const qs = (p: number) => `/search?${new URLSearchParams({ ...(keyword && { keyword }), ...(categorySlug && { category: categorySlug }), page: String(p) })}`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <form className="flex flex-col gap-3 sm:flex-row">
        <input name="keyword" defaultValue={keyword} placeholder="Cari produk atau toko…" className="min-w-0 flex-1 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-sm shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200" />
        <select name="category" defaultValue={categorySlug} className="rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm shadow-sm">
          <option value="">Semua kategori</option>
          {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
        </select>
        <button className="rounded-2xl bg-emerald-600 px-7 py-3.5 text-sm font-black text-white hover:bg-emerald-700">Cari</button>
      </form>

      {stores.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-black text-slate-950">Toko</h2>
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{stores.map((s) => <StoreCard key={s.id} store={s} />)}</div>
        </section>
      )}

      <section className="mt-10">
        <h2 className="text-xl font-black text-slate-950">Produk <span className="text-base font-semibold text-slate-400">({count})</span></h2>
        {products.length ? (
          <div className="mt-4 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        ) : (
          <div className="mt-4 rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">Produk tidak ditemukan.</div>
        )}
      </section>

      {totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-3 text-sm font-bold">
          {page > 1 && <Link href={qs(page - 1)} className="rounded-xl border border-slate-200 bg-white px-4 py-2 hover:bg-slate-50">← Sebelumnya</Link>}
          <span className="text-slate-500">Halaman {page} dari {totalPages}</span>
          {page < totalPages && <Link href={qs(page + 1)} className="rounded-xl border border-slate-200 bg-white px-4 py-2 hover:bg-slate-50">Berikutnya →</Link>}
        </div>
      )}
    </div>
  );
}
