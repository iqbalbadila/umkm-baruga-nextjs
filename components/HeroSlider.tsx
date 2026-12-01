'use client';

import { useEffect, useState } from 'react';

const SLIDES = [
  { image: '/images/hero-1.jpg', eyebrow: 'Katalog Produk Lokal', title: 'Produk UMKM Desa Baruga dalam satu katalog digital.', text: 'Temukan produk lokal, lihat informasi toko, dan hubungi penjual secara langsung melalui WhatsApp.' },
  { image: '/images/hero-2.jpg', eyebrow: 'Material Bangunan Lokal', title: 'Batu bata dan batako lokal untuk berbagai kebutuhan.', text: 'Temukan produsen material bangunan lokal dengan informasi produk dan kontak yang lebih jelas.' },
  { image: '/images/hero-3.jpg', eyebrow: 'Potensi Pesisir', title: 'Produk rumput laut Desa Baruga lebih mudah ditemukan.', text: 'Promosi digital membantu produk masyarakat pesisir menjangkau lebih banyak calon pembeli.' },
  { image: '/images/hero-4.jpg', eyebrow: 'KKN Angkatan 77 UMI 2026', title: 'Digitalisasi UMKM untuk mendukung pertumbuhan ekonomi desa.', text: 'Platform ini dikembangkan sebagai kontribusi KKN Angkatan 77 UMI Tahun 2026 untuk UMKM Desa Baruga.' },
];

export default function HeroSlider({ keyword, categorySlug }: { keyword: string; categorySlug: string }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setActive((a) => (a + 1) % SLIDES.length), 5500);
    return () => clearInterval(t);
  }, [active]);

  const slide = SLIDES[active];

  return (
    <section className="relative isolate min-h-[560px] overflow-hidden bg-emerald-950 sm:min-h-[640px]">
      {SLIDES.map((s, i) => (
        <div
          key={s.image}
          className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ${i === active ? 'opacity-100' : 'opacity-0'}`}
          style={{ backgroundImage: `url('${s.image}')` }}
        />
      ))}
      <div className="absolute inset-0 bg-slate-950/55" />

      <div className="relative mx-auto flex min-h-[560px] max-w-7xl items-center px-4 pb-24 pt-16 sm:min-h-[640px] sm:px-6 lg:px-8">
        <div className="max-w-4xl text-white">
          <span className="inline-flex rounded-full border border-white/25 bg-slate-950/30 px-4 py-2 text-[11px] font-black uppercase tracking-[0.18em]">
            Desa Baruga, Kabupaten Bantaeng
          </span>
          <div className="mt-8 h-1 w-16 rounded-full bg-emerald-400" />
          <p className="mt-5 text-xs font-black uppercase tracking-[0.28em] text-emerald-200">{slide.eyebrow}</p>
          <h1 className="mt-4 text-4xl font-black leading-[1.07] tracking-tight sm:text-5xl lg:text-6xl">{slide.title}</h1>
          <p className="mt-6 max-w-2xl text-base font-medium leading-8 text-slate-100 sm:text-lg">{slide.text}</p>

          <form action="/" className="mt-8 flex max-w-2xl flex-col gap-2 rounded-3xl bg-white p-2 shadow-xl sm:flex-row">
            {categorySlug && <input type="hidden" name="category" value={categorySlug} />}
            <input
              name="keyword"
              defaultValue={keyword}
              placeholder="Cari produk, toko, atau kategori…"
              className="min-w-0 flex-1 rounded-2xl px-5 py-3.5 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            <button className="rounded-2xl bg-emerald-600 px-7 py-3.5 text-sm font-black text-white transition hover:bg-emerald-700">Cari</button>
          </form>

          <div className="mt-8 flex gap-2">
            {SLIDES.map((s, i) => (
              <button
                key={s.image}
                aria-label={`Slide ${i + 1}`}
                onClick={() => setActive(i)}
                className={`h-2 rounded-full transition-all ${i === active ? 'w-8 bg-emerald-400' : 'w-2 bg-white/50'}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
