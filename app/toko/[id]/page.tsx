import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { formatNumber, normalizeWhatsapp, whatsappLink } from '@/lib/utils';
import type { ProductWithRelations, Store } from '@/lib/types';
import Photo from '@/components/Photo';
import Stars from '@/components/Stars';
import ProductCard from '@/components/ProductCard';
import RatingForm from '@/components/RatingForm';
import StoreStatusBadge from '@/components/StoreStatusBadge';
import { getStoreStatus } from '@/lib/utils';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from('stores').select('store_name').eq('id', Number(id)).maybeSingle();
  return { title: data?.store_name ?? 'Toko' };
}

export default async function StorePage({ params }: Props) {
  const { id } = await params;
  const storeId = Number(id);
  if (!Number.isInteger(storeId)) notFound();

  const supabase = await createClient();
  const { data: store } = await supabase.from('stores').select('*').eq('id', storeId).maybeSingle<Store>();
  if (!store) notFound();

  await supabase.rpc('increment_store_view', { p_store_id: storeId });

  const { data } = await supabase
    .from('products')
    .select('*, store:stores(id, store_name, status, whatsapp, rating), category:categories(id, name, slug)')
    .eq('store_id', storeId)
    .order('created_at', { ascending: false });
  const products = (data ?? []) as unknown as ProductWithRelations[];

  const jar = await cookies();
  const alreadyRated = !!jar.get(`rated_store_${storeId}`);

  const wa = whatsappLink(store.whatsapp, `Halo ${store.store_name}, saya melihat toko Anda di katalog UMKM Baruga dan ingin bertanya tentang produk Anda.`);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-sm">
          <Photo path={store.photo} alt={store.store_name} sizes="(max-width: 1024px) 100vw, 40vw" priority />
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-[11px] font-black uppercase tracking-wider ${store.status === 'aktif' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
              {store.status === 'aktif' ? 'Toko aktif' : 'Nonaktif'}
            </span>
            <StoreStatusBadge store={store} showNote />
            <span className="text-xs font-bold text-slate-500">👁 {formatNumber(store.view_count)} kali dilihat</span>
          </div>
          <h1 className="mt-3 text-3xl font-black text-slate-950 sm:text-4xl">{store.store_name}</h1>
          <div className="mt-2"><Stars rating={store.rating} count={store.rating_count} size="md" /></div>
          {store.description && <p className="mt-4 leading-7 text-slate-600">{store.description}</p>}

          <dl className="mt-6 space-y-3 rounded-3xl border border-slate-200 bg-white p-5 text-sm">
            <div><dt className="font-bold text-slate-500">Lokasi</dt><dd className="text-slate-900">{[store.address, store.village, store.district].filter(Boolean).join(', ')}</dd></div>
            {getStoreStatus(store).hours && <div><dt className="font-bold text-slate-500">Jam buka</dt><dd className="text-slate-900">{getStoreStatus(store).hours}</dd></div>}
            <div><dt className="font-bold text-slate-500">WhatsApp</dt><dd className="text-slate-900">{normalizeWhatsapp(store.whatsapp) ? store.whatsapp : 'Nomor belum tersedia.'}</dd></div>
          </dl>

          <div className="mt-5 flex flex-wrap gap-3">
            {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-black text-white shadow-sm hover:bg-emerald-700">Hubungi via WhatsApp</a>}
            {store.google_maps && <a href={store.google_maps} target="_blank" rel="noopener noreferrer" className="rounded-2xl border border-slate-200 bg-white px-6 py-3 text-sm font-black text-slate-700 hover:bg-slate-50">Buka Google Maps</a>}
          </div>

          <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-5">
            <h2 className="mb-3 text-sm font-black text-slate-900">Berikan rating toko</h2>
            <RatingForm storeId={store.id} alreadyRated={alreadyRated} />
          </div>
        </div>
      </div>

      <h2 className="mt-14 text-2xl font-black text-slate-950">Produk dari {store.store_name}</h2>
      {products.length ? (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      ) : (
        <div className="mt-6 rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">Toko ini belum memiliki produk.</div>
      )}
    </div>
  );
}