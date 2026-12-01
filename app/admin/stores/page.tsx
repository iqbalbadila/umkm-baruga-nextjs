import Link from 'next/link';
import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth';
import { adminDeleteStore } from '@/lib/actions/admin';
import { cleanKeyword, formatNumber, one } from '@/lib/utils';
import Photo from '@/components/Photo';
import StoreStatusBadge from '@/components/StoreStatusBadge';
import ConfirmDeleteButton from '@/components/admin/ConfirmDeleteButton';
import { Badge, Empty, Flash, PAGE_SIZE, PageHeader, Pager, pageParam, SearchBar } from '@/components/admin/ui';
import type { Store } from '@/lib/types';

export const metadata: Metadata = { title: 'Toko' };

type Row = Store & { owner: { name: string } | { name: string }[] | null; products: { count: number }[] };

export default async function AdminStores({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; page?: string; success?: string; error?: string }> }) {
  const sp = await searchParams;
  const { db } = await requireAdmin();

  const page = pageParam(sp.page);
  const keyword = cleanKeyword(sp.q);
  const status = sp.status === 'aktif' || sp.status === 'nonaktif' ? sp.status : '';

  let query = db.from('stores').select('*, owner:profiles(name), products(count)', { count: 'exact' }).order('created_at', { ascending: false });
  if (status) query = query.eq('status', status);
  if (keyword) query = query.or(`store_name.ilike.%${keyword}%,address.ilike.%${keyword}%,whatsapp.ilike.%${keyword}%`);
  const from = (page - 1) * PAGE_SIZE;
  const { data, count } = await query.range(from, from + PAGE_SIZE - 1);
  const stores = (data ?? []) as unknown as Row[];

  return (
    <div>
      <PageHeader title="Toko" subtitle="Kelola semua toko, termasuk yang nonaktif." action={{ href: '/admin/stores/new', label: '+ Tambah toko' }} />
      <Flash success={sp.success} error={sp.error} />
      <SearchBar basePath="/admin/stores" q={sp.q} placeholder="Cari nama toko, alamat, atau WhatsApp…">
        <select name="status" defaultValue={status} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm">
          <option value="">Semua status</option>
          <option value="aktif">Aktif</option>
          <option value="nonaktif">Nonaktif</option>
        </select>
      </SearchBar>

      {stores.length ? (
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <ul className="divide-y divide-slate-100">
            {stores.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center gap-4 p-4">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-slate-100"><Photo path={s.photo} alt={s.store_name} sizes="64px" /></div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 font-black text-slate-950">{s.store_name}</p>
                  <p className="text-xs text-slate-500">
                    Pemilik: {one(s.owner)?.name ?? '-'} · {s.products?.[0]?.count ?? 0} produk · ★ {Number(s.rating).toFixed(1)} ({s.rating_count}) · 👁 {formatNumber(s.view_count)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={s.status === 'aktif' ? 'green' : 'red'}>{s.status}</Badge>
                  <StoreStatusBadge store={s} />
                </div>
                <div className="flex gap-2">
                  <Link href={`/admin/products?store=${s.id}`} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50">Produk</Link>
                  <Link href={`/toko/${s.id}`} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50">Lihat</Link>
                  <Link href={`/admin/stores/${s.id}`} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50">Edit</Link>
                  <ConfirmDeleteButton action={adminDeleteStore} id={s.id} message={`Hapus toko "${s.store_name}" beserta semua produknya? Tindakan ini permanen.`} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <Empty>Tidak ada toko yang cocok.</Empty>
      )}
      <Pager page={page} total={count ?? 0} basePath="/admin/stores" params={{ q: sp.q, status }} />
    </div>
  );
}
