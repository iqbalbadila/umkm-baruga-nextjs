import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { logout } from '@/lib/actions/auth';
import Logo from './Logo';
import MobileMenu from './MobileMenu';

export default async function Navbar() {
  const { user, role } = await getCurrentUser();

  const links = [
    { href: '/', label: 'Beranda' },
    { href: '/toko', label: 'Daftar Toko' },
    ...(user
      ? [role === 'admin' ? { href: '/admin', label: 'Panel Admin' } : { href: '/seller/dashboard', label: 'Dashboard' }]
      : []),
  ];

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 shadow-sm backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <Logo />
          <div>
            <p className="text-base font-black leading-5 text-slate-950 sm:text-lg">UMKM Baruga</p>
            <p className="text-xs font-bold text-emerald-700">KKN Angkatan 77 UMI 2026</p>
          </div>
        </Link>

        <div className="hidden items-center gap-1 rounded-2xl border border-slate-200 bg-slate-50 p-1 text-sm font-bold lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-xl px-4 py-2.5 text-slate-700 transition hover:bg-white hover:text-emerald-700 hover:shadow-sm">
              {l.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <form action={logout}>
              <button className="rounded-2xl bg-slate-950 px-5 py-2.5 text-sm font-black text-white shadow-sm transition hover:bg-slate-800">
                Logout
              </button>
            </form>
          ) : (
            <>
              <Link href="/login" className="rounded-2xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-black text-slate-700 shadow-sm transition hover:bg-slate-50">
                Login
              </Link>
              <Link href="/register" className="rounded-2xl bg-emerald-600 px-5 py-2.5 text-sm font-black text-white shadow-sm transition hover:bg-emerald-700">
                Daftar Penjual
              </Link>
            </>
          )}
        </div>

        <MobileMenu links={links} loggedIn={!!user} logoutAction={logout} />
      </div>
    </nav>
  );
}
