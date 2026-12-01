'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const tabs = [
  { href: '/admin', label: 'Ringkasan' },
  { href: '/admin/users', label: 'Pengguna' },
  { href: '/admin/stores', label: 'Toko' },
  { href: '/admin/products', label: 'Produk' },
  { href: '/admin/categories', label: 'Kategori' },
  { href: '/profile', label: 'Akun' },
];

export default function AdminNav() {
  const pathname = usePathname();
  return (
    <div className="mb-8 flex gap-2 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1.5 text-sm font-bold shadow-sm">
      {tabs.map((t) => {
        const active = t.href === '/admin' ? pathname === '/admin' : pathname.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            className={`whitespace-nowrap rounded-xl px-4 py-2.5 transition ${active ? 'bg-slate-950 text-white' : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-700'}`}
          >
            {t.label}
          </Link>
        );
      })}
    </div>
  );
}
