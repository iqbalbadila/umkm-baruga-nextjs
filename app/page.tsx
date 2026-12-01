import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getCategoriesWithCount, getStats, searchProducts, searchStores } from '@/lib/queries';
import { cleanKeyword, formatNumber } from '@/lib/utils';
import HeroSlider from '@/components/HeroSlider';
import ProductCard from '@/components/ProductCard';
import StoreCard from '@/components/StoreCard';

type SP = Promise<{ keyword?: string; category?: string }>;

function Section({ id, title, subtitle, children }: { id?: string; title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mx-auto max-w-7xl scroll-mt-24 px-4 py-10 sm:px-6 lg:px-8">
      <h2 className="text-2xl font-black text-slate-950 sm:text-3xl">{title}</h2>
      {subtitle && <p className="mt-1 text-slate-600">{subtitle}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

const Empty = ({ text }: { text: string }) => (
  <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">{text}</div>
);

export default async function HomePage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const keyword = cleanKeyword(sp.keyword);
  const categorySlug = cleanKeyword(sp.category);
  const hasSearch = !!keyword || !!categorySlug;

  const supabase = await createClient();

  const [categories, stats, stores, popular, latest] = await Promise.all([
    getCategoriesWithCount(supabase),
    getStats(supabase),
    searchStores(supabase, { keyword, categorySlug, limit: hasSearch ? undefined : 6 }),
    searchProducts(supabase, { keyword, categorySlug, order: 'popular', limit: hasSearch ? 48 : 8 }),
    hasSearch ? Promise.resolve({ products: [], count: 0 }) : searchProducts(supabase, { order: 'latest', limit: 8 }),
  ]);

  const statCards = [
    { label: 'Kategori', value: stats.totalCategories },
    { label: 'Toko aktif', value: stats.totalStores },
    { label: 'Produk', value: stats.totalProducts },
    { label: 'Total dilihat', value: stats.totalProductViews + stats.totalStoreViews },
  ];

  return (
    <>
      <HeroSlider keyword={keyword} categorySlug={categorySlug} />

      <div className="relative z-10 mx-auto -mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-xl sm:grid-cols-4 sm:p-6">
          {statCards.map((s) => (
            <div key={s.label} className="rounded-2xl bg-slate-50 p-4 text-center">
              <p className="text-2xl font-black text-emerald-700 sm:text-3xl">{formatNumber(s.value)}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-500">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      <Section title="Kategori Produk" subtitle="Pilih kategori untuk menyaring produk dan toko.">
        <div className="flex flex-wrap gap-3">
          <Link href="/" className={`rounded-full border px-5 py-2.5 text-sm font-bold transition ${!categorySlug ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300'}`}>
            Semua
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/?category=${c.slug}${keyword ? `&keyword=${encodeURIComponent(keyword)}` : ''}#produk`}
              className={`rounded-full border px-5 py-2.5 text-sm font-bold transition ${categorySlug === c.slug ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300'}`}
            >
              {c.name} <span className="opacity-70">({c.products_count})</span>
            </Link>
          ))}
        </div>
      </Section>

      {hasSearch ? (
        <>
          <Section id="produk" title="Hasil Pencarian Produk" subtitle={`${popular.count} produk ditemukan${keyword ? ` untuk "${keyword}"` : ''}.`}>
            {popular.products.length ? (
              <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
                {popular.products.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            ) : (
              <Empty text="Produk tidak ditemukan. Coba kata kunci atau kategori lain." />
            )}
          </Section>
          <Section title="Toko yang Cocok">
            {stores.length ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{stores.map((s) => <StoreCard key={s.id} store={s} />)}</div>
            ) : (
              <Empty text="Tidak ada toko yang cocok." />
            )}
          </Section>
        </>
      ) : (
        <>
          <Section id="produk" title="Produk Populer" subtitle="Paling banyak dilihat pengunjung.">
            {popular.products.length ? (
              <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">{popular.products.map((p) => <ProductCard key={p.id} product={p} />)}</div>
            ) : (
              <Empty text="Belum ada produk." />
            )}
          </Section>
          <Section title="Produk Terbaru">
            {latest.products.length ? (
              <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">{latest.products.map((p) => <ProductCard key={p.id} product={p} />)}</div>
            ) : (
              <Empty text="Belum ada produk." />
            )}
          </Section>
          <Section title="Toko Unggulan" subtitle="Diurutkan berdasarkan rating dan popularitas.">
            {stores.length ? (
              <>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{stores.map((s) => <StoreCard key={s.id} store={s} />)}</div>
                <div className="mt-6 text-center">
                  <Link href="/toko" className="inline-block rounded-2xl border border-slate-200 bg-white px-6 py-3 text-sm font-black text-slate-700 hover:bg-slate-50">Lihat semua toko</Link>
                </div>
              </>
            ) : (
              <Empty text="Belum ada toko." />
            )}
          </Section>
        </>
      )}
    </>
  );
}
