import Link from 'next/link';
import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth';
import { adminDeleteProduct } from '@/lib/actions/admin';
import { cleanKeyword, formatNumber, formatRupiah, one } from '@/lib/utils';
import Photo from '@/components/Photo';
import ConfirmDeleteButton from '@/components/admin/ConfirmDeleteButton';
import { Badge, Empty, Flash, PAGE_SIZE, PageHeader, Pager, pageParam, SearchBar } from '@/components/admin/ui';
import type { Product } from '@/lib/types';

export const metadata: Metadata = { title: 'Produk' };

type Row = Product & { store: { id: number; store_name: string } | { id: number; store_name: string }[] | null; category: { name: string } | { name: string }[] | null };

export default async function AdminProducts({ searchParams }: { searchParams: Promise<{ q?: string; store?: string; page?: string; success?: string; error?: string }> }) {
  const sp = await searchParams;
  const { db } = await requireAdmin();

  const page = pageParam(sp.page);
  const keyword = cleanKeyword(sp.q);
  const storeId = Number(sp.store) > 0 ? Number(sp.store) : null;

  let query = db
    .from('products')
    .select('*, store:stores(id, store_name), category:categories(name)', { count: 'exact' })
    .order('created_at', { ascending: false });
  if (storeId) query = query.eq('store_id', storeId);
  if (keyword) query = query.or(`product_name.ilike.%${keyword}%,description.ilike.%${keyword}%`);
  const from = (page - 1) * PAGE_SIZE;

  const [{ data, count }, { data: stores }] = await Promise.all([
    query.range(from, from + PAGE_SIZE - 1),
    db.from('stores').select('id, store_name').order('store_name'),
  ]);
  const products = (data ?? []) as unknown as Row[];

  return (
    <div>
      <PageHeader
        title="Produk"
        subtitle="Semua produk dari semua toko."
        action={{ href: `/admin/products/new${storeId ? `?store=${storeId}` : ''}`, label: '+ Tambah produk' }}
      />
      <Flash success={sp.success} error={sp.error} />
      <SearchBar basePath="/admin/products" q={sp.q} placeholder="Cari nama atau deskripsi produk…">
        <select name="store" defaultValue={storeId ?? ''} className="max-w-[14rem] rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm">
          <option value="">Semua toko</option>
          {(stores ?? []).map((s) => (
            <option key={s.id} value={s.id}>{s.store_name}</option>
          ))}
        </select>
      </SearchBar>

      {products.length ? (
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <ul className="divide-y divide-slate-100">
            {products.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-4 p-4">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-slate-100"><Photo path={p.photo} alt={p.product_name} sizes="64px" /></div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 font-black text-slate-950">{p.product_name}</p>
                  <p className="text-xs text-slate-500">
                    {one(p.store)?.store_name ?? '-'} · {one(p.category)?.name ?? '-'} · {p.price ? `${formatRupiah(p.price)}${p.unit ? ` / ${p.unit}` : ''}` : 'Hubungi penjual'} · 👁 {formatNumber(p.view_count)}
                  </p>
                </div>
                <Badge tone={p.stock_status === 'tersedia' ? 'green' : 'red'}>{p.stock_status === 'tersedia' ? 'Tersedia' : 'Kosong'}</Badge>
                <div className="flex gap-2">
                  <Link href={`/produk/${p.id}`} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50">Lihat</Link>
                  <Link href={`/admin/products/${p.id}`} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50">Edit</Link>
                  <ConfirmDeleteButton action={adminDeleteProduct} id={p.id} message={`Hapus produk "${p.product_name}"?`} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <Empty>Tidak ada produk yang cocok.</Empty>
      )}
      <Pager page={page} total={count ?? 0} basePath="/admin/products" params={{ q: sp.q, store: storeId ? String(storeId) : undefined }} />
    </div>
  );
}
