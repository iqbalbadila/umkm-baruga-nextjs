import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { formatNumber } from '@/lib/utils';
import { one } from '@/lib/utils';
import { formatDate, PageHeader } from '@/components/admin/ui';

export default async function AdminDashboard() {
  const { db } = await requireAdmin();
  const head = { count: 'exact' as const, head: true };

  const [users, stores, activeStores, products, categories, pViews, sViews, latestStores, latestProducts] = await Promise.all([
    db.from('profiles').select('*', head).eq('role', 'penjual'),
    db.from('stores').select('*', head),
    db.from('stores').select('*', head).eq('status', 'aktif'),
    db.from('products').select('*', head),
    db.from('categories').select('*', head),
    db.from('products').select('view_count'),
    db.from('stores').select('view_count'),
    db.from('stores').select('id, store_name, status, created_at, owner:profiles(name)').order('created_at', { ascending: false }).limit(5),
    db.from('products').select('id, product_name, created_at, store:stores(store_name)').order('created_at', { ascending: false }).limit(5),
  ]);

  const sum = (rows: { view_count: number }[] | null) => (rows ?? []).reduce((a, r) => a + Number(r.view_count), 0);

  const cards = [
    { label: 'Penjual terdaftar', value: users.count, href: '/admin/users' },
    { label: 'Total toko', value: stores.count, href: '/admin/stores' },
    { label: 'Toko aktif', value: activeStores.count, href: '/admin/stores?status=aktif' },
    { label: 'Total produk', value: products.count, href: '/admin/products' },
    { label: 'Kategori', value: categories.count, href: '/admin/categories' },
    { label: 'Dilihat (toko + produk)', value: sum(pViews.data) + sum(sViews.data) },
  ];

  return (
    <div className="space-y-8">
      <PageHeader title="Ringkasan" subtitle="Gambaran seluruh data di UMKM Baruga." />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
        {cards.map((c) => {
          const body = (
            <>
              <p className="text-3xl font-black text-emerald-700">{formatNumber(c.value ?? 0)}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-500">{c.label}</p>
            </>
          );
          const cls = 'rounded-3xl border border-slate-200 bg-white p-5 shadow-sm';
          return c.href ? (
            <Link key={c.label} href={c.href} className={`${cls} transition hover:border-emerald-300`}>{body}</Link>
          ) : (
            <div key={c.label} className={cls}>{body}</div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-black text-slate-950">Toko terbaru</h2>
          <ul className="mt-4 divide-y divide-slate-100">
            {(latestStores.data ?? []).map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <Link href={`/admin/stores/${s.id}`} className="line-clamp-1 font-bold text-slate-900 hover:text-emerald-700">{s.store_name}</Link>
                  <p className="text-xs text-slate-500">{one(s.owner as { name: string } | { name: string }[] | null)?.name ?? '-'} · {s.status}</p>
                </div>
                <span className="shrink-0 text-xs font-bold text-slate-500">{formatDate(s.created_at)}</span>
              </li>
            ))}
            {!latestStores.data?.length && <li className="py-3 text-sm text-slate-500">Belum ada toko.</li>}
          </ul>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-black text-slate-950">Produk terbaru</h2>
          <ul className="mt-4 divide-y divide-slate-100">
            {(latestProducts.data ?? []).map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <Link href={`/admin/products/${p.id}`} className="line-clamp-1 font-bold text-slate-900 hover:text-emerald-700">{p.product_name}</Link>
                  <p className="text-xs text-slate-500">{one(p.store as { store_name: string } | { store_name: string }[] | null)?.store_name ?? '-'}</p>
                </div>
                <span className="shrink-0 text-xs font-bold text-slate-500">{formatDate(p.created_at)}</span>
              </li>
            ))}
            {!latestProducts.data?.length && <li className="py-3 text-sm text-slate-500">Belum ada produk.</li>}
          </ul>
        </section>
      </div>
    </div>
  );
}
