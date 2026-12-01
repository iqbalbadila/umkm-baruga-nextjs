import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { searchStores } from '@/lib/queries';
import StoreCard from '@/components/StoreCard';

export const metadata: Metadata = { title: 'Daftar Toko' };

export default async function StoresPage() {
  const supabase = await createClient();
  const stores = await searchStores(supabase);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-black text-slate-950">Daftar Toko</h1>
      <p className="mt-1 text-slate-600">UMKM aktif di Desa Baruga, diurutkan berdasarkan rating.</p>
      {stores.length ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{stores.map((s) => <StoreCard key={s.id} store={s} />)}</div>
      ) : (
        <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">Belum ada toko aktif.</div>
      )}
    </div>
  );
}
