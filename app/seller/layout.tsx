import Link from 'next/link';

const tabs = [
  { href: '/seller/dashboard', label: 'Dashboard' },
  { href: '/seller/toko', label: 'Profil Toko' },
  { href: '/seller/produk', label: 'Produk' },
  { href: '/profile', label: 'Akun' },
];

export default function SellerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex gap-2 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1.5 text-sm font-bold shadow-sm">
        {tabs.map((t) => (
          <Link key={t.href} href={t.href} className="whitespace-nowrap rounded-xl px-4 py-2.5 text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700">
            {t.label}
          </Link>
        ))}
      </div>
      {children}
    </div>
  );
}
