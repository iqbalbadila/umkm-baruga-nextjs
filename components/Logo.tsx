'use client';

import { useEffect, useRef, useState } from 'react';

/** Memakai /images/logo.png jika ada (taruh di public/images/logo.png), kalau tidak tampil huruf B. */
export default function Logo({ className = 'h-12 w-12' }: { className?: string }) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = ref.current;
    // error bisa terjadi sebelum React hydrate, jadi cek ulang saat mount
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  return (
    <div className={`flex items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}>
      {failed ? (
        <span className="text-xl font-black text-emerald-700">B</span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img ref={ref} src="/images/logo.png" alt="Logo Desa Baruga" className="h-full w-full object-cover" onError={() => setFailed(true)} />
      )}
    </div>
  );
}
