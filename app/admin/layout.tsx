import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth';
import AdminNav from '@/components/admin/AdminNav';

export const metadata: Metadata = { title: { default: 'Panel Admin', template: '%s | Admin UMKM Baruga' }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin(); // pagar server-side untuk SEMUA halaman /admin

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center gap-3 rounded-3xl bg-slate-950 px-6 py-5 text-white shadow-sm">
        <span className="rounded-full bg-emerald-500 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-white">Admin</span>
        <div>
          <p className="text-lg font-black leading-5">Panel Administrator</p>
          <p className="text-xs font-semibold text-slate-400">Kelola semua pengguna, toko, produk, dan kategori.</p>
        </div>
      </div>
      <AdminNav />
      {children}
    </div>
  );
}
