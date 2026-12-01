import type { Metadata } from 'next';
import { getSeller } from '@/lib/seller';
import StoreForm from '@/components/StoreForm';

export const metadata: Metadata = { title: 'Profil Toko' };

export default async function StoreEditPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const { store } = await getSeller();

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-3xl font-black text-slate-950">Profil Toko</h1>
      <p className="mb-6 mt-1 text-slate-600">Informasi ini tampil di halaman toko Anda.</p>
      {error === 'toko' && <p className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">Silakan lengkapi profil toko terlebih dahulu.</p>}
      <StoreForm store={store} />
    </div>
  );
}
