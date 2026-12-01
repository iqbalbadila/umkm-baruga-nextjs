import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { formatNumber, formatRupiah, one, whatsappLink } from '@/lib/utils';
import type { ProductWithRelations } from '@/lib/types';
import Photo from '@/components/Photo';
import Stars from '@/components/Stars';
import StoreStatusBadge from '@/components/StoreStatusBadge';

type Props = { params: Promise<{ id: string }> };

async function load(id: string) {
  const n = Number(id);
  if (!Number.isInteger(n)) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from('products')
    .select('*, store:stores(id, store_name, status, whatsapp, rating, address, village, district, is_open, open_time, close_time), category:categories(id, name, slug)')
    .eq('id', n)
    .maybeSingle();
  if (!data) return null;
  const row = data as unknown as Record<string, unknown>;
  return { supabase, product: { ...row, store: one(row.store as never), category: one(row.category as never) } as ProductWithRelations & { store: { address: string | null; village: string; district: string; is_open: boolean; open_time: string | null; close_time: string | null } } };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await load((await params).id);
  return { title: r?.product.product_name ?? 'Produk' };
}

export default async function ProductPage({ params }: Props) {
  const r = await load((await params).id);
  if (!r) notFound();
  const { supabase, product } = r;

  await supabase.rpc('increment_product_view', { p_product_id: product.id });

  const harga = product.price ? formatRupiah(product.price) : 'Hubungi Penjual';
  const wa = whatsappLink(
    product.store?.whatsapp,
    `Halo ${product.store?.store_name ?? 'Admin'}, saya tertarik dengan produk "${product.product_name}" (${harga}) yang saya lihat di katalog UMKM Baruga. Apakah masih tersedia?`,
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav className="mb-6 text-sm text-slate-500">
        <Link href="/" className="hover:text-emerald-700">Beranda</Link> /{' '}
        {product.category && <><Link href={`/kategori/${product.category.slug}`} className="hover:text-emerald-700">{product.category.name}</Link> / </>}
        <span className="text-slate-800">{product.product_name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-sm">
          <Photo path={product.photo} alt={product.product_name} sizes="(max-width: 1024px) 100vw, 50vw" priority />
        </div>

        <div>
          {product.category && (
            <Link href={`/kategori/${product.category.slug}`} className="rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-emerald-700">
              {product.category.name}
            </Link>
          )}
          <h1 className="mt-3 text-3xl font-black text-slate-950 sm:text-4xl">{product.product_name}</h1>
          <p className="mt-3 text-3xl font-black text-emerald-700">
            {product.price ? formatRupiah(product.price) : <span className="text-lg text-slate-500">Hubungi penjual untuk harga</span>}
            {product.price && product.unit && <span className="text-base font-semibold text-slate-400"> / {product.unit.replace(/^per\s+/i, '')}</span>}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
            <span className={`font-black ${product.stock_status === 'tersedia' ? 'text-emerald-700' : 'text-red-600'}`}>
              ● {product.stock_status === 'tersedia' ? 'Tersedia' : 'Stok kosong'}
            </span>
            <span className="font-bold text-slate-500">👁 {formatNumber(product.view_count)} kali dilihat</span>
          </div>

          {product.description && <p className="mt-6 whitespace-pre-line leading-7 text-slate-600">{product.description}</p>}

          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="mt-8 inline-block rounded-2xl bg-emerald-600 px-8 py-4 text-sm font-black text-white shadow-sm hover:bg-emerald-700">
              Pesan via WhatsApp
            </a>
          )}

          {product.store && (
            <Link href={`/toko/${product.store.id}`} className="mt-8 block rounded-3xl border border-slate-200 bg-white p-5 transition hover:border-emerald-300 hover:shadow-md">
              <p className="text-xs font-black uppercase tracking-wider text-slate-400">Dijual oleh</p>
              <p className="mt-1 text-lg font-black text-slate-950">{product.store.store_name}</p>
              <div className="mt-1"><Stars rating={product.store.rating} /></div>
              <div className="mt-2"><StoreStatusBadge store={product.store} showNote /></div>
              {product.store.address && <p className="mt-2 text-sm text-slate-500">{product.store.address}</p>}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}