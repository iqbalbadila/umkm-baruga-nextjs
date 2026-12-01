import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-6xl font-black text-emerald-600">404</p>
      <h1 className="mt-4 text-2xl font-black text-slate-950">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-slate-600">Halaman yang Anda cari tidak ada atau sudah dipindahkan.</p>
      <Link href="/" className="mt-6 inline-block rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-black text-white hover:bg-emerald-700">Kembali ke beranda</Link>
    </div>
  );
}
