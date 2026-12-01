'use client';

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-2xl font-black text-slate-950">Terjadi kesalahan</h1>
      <p className="mt-2 text-slate-600">Data tidak dapat dimuat. Periksa koneksi lalu coba lagi.</p>
      <button onClick={reset} className="mt-6 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-black text-white hover:bg-emerald-700">Coba lagi</button>
    </div>
  );
}
