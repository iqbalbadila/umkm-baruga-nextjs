'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function MobileMenu({
  links,
  loggedIn,
  logoutAction,
}: {
  links: { href: string; label: string }[];
  loggedIn: boolean;
  logoutAction: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label="Buka menu"
        className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-sm"
      >
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          {open ? <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" /> : <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>

      {open && (
        <div className="absolute inset-x-0 top-full border-t border-slate-200 bg-white px-4 py-4 shadow-lg">
          <div className="mx-auto max-w-7xl space-y-2 text-sm font-bold">
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block rounded-2xl px-4 py-3 text-slate-700 hover:bg-slate-100 hover:text-emerald-700">
                {l.label}
              </Link>
            ))}
            {loggedIn ? (
              <form action={logoutAction}>
                <button className="w-full rounded-2xl bg-slate-950 px-4 py-3 text-white">Logout</button>
              </form>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Link href="/login" onClick={() => setOpen(false)} className="rounded-2xl border border-slate-200 px-4 py-3 text-center text-slate-700">Login</Link>
                <Link href="/register" onClick={() => setOpen(false)} className="rounded-2xl bg-emerald-600 px-4 py-3 text-center text-white">Daftar</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
