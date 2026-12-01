import Link from 'next/link';

export const PAGE_SIZE = 15;

const OK: Record<string, string> = {
  dibuat: 'Data berhasil ditambahkan.',
  diperbarui: 'Data berhasil diperbarui.',
  dihapus: 'Data berhasil dihapus.',
};
const ERR: Record<string, string> = {
  self: 'Anda tidak bisa menghapus akun Anda sendiri.',
  admin: 'Akun admin tidak bisa dihapus dari panel ini.',
  terpakai: 'Kategori masih dipakai produk. Pindahkan atau hapus produknya terlebih dahulu.',
  gagal: 'Operasi gagal. Silakan coba lagi.',
};

export function formatDate(value: string | null | undefined) {
  if (!value) return '-';
  return new Date(value).toLocaleDateString('id-ID', { dateStyle: 'medium', timeZone: 'Asia/Makassar' });
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: { href: string; label: string } }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-black text-slate-950">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-600">{subtitle}</p>}
      </div>
      {action && (
        <Link href={action.href} className="rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-black text-white shadow-sm hover:bg-emerald-700">
          {action.label}
        </Link>
      )}
    </div>
  );
}

export function Flash({ success, error }: { success?: string; error?: string }) {
  const ok = success && OK[success];
  const bad = error && (ERR[error] ?? ERR.gagal);
  if (!ok && !bad) return null;
  return (
    <p
      role="alert"
      className={`mb-4 rounded-2xl border px-4 py-3 text-sm font-semibold ${ok ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-red-200 bg-red-50 text-red-700'}`}
    >
      {ok || bad}
    </p>
  );
}

export function Badge({ tone, children }: { tone: 'green' | 'red' | 'slate' | 'amber'; children: React.ReactNode }) {
  const tones = {
    green: 'bg-emerald-100 text-emerald-700',
    red: 'bg-red-100 text-red-700',
    slate: 'bg-slate-100 text-slate-600',
    amber: 'bg-amber-100 text-amber-700',
  };
  return <span className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-wider ${tones[tone]}`}>{children}</span>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">{children}</div>;
}

/** Form pencarian GET sederhana. `extra` = param tambahan yang dipertahankan. children = filter tambahan (select). */
export function SearchBar({ basePath, q, placeholder, extra, children }: { basePath: string; q?: string; placeholder: string; extra?: Record<string, string | undefined>; children?: React.ReactNode }) {
  return (
    <form action={basePath} className="mb-5 flex flex-wrap gap-2">
      {Object.entries(extra ?? {}).map(([k, v]) => v && <input key={k} type="hidden" name={k} value={v} />)}
      <input
        name="q"
        defaultValue={q}
        placeholder={placeholder}
        className="min-w-0 flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
      />
      {children}
      <button className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white hover:bg-slate-800">Cari</button>
    </form>
  );
}

export function Pager({ page, total, basePath, params }: { page: number; total: number; basePath: string; params?: Record<string, string | undefined> }) {
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const href = (p: number) => {
    const sp = new URLSearchParams();
    Object.entries(params ?? {}).forEach(([k, v]) => v && sp.set(k, v));
    sp.set('page', String(p));
    return `${basePath}?${sp.toString()}`;
  };
  const btn = 'rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50';
  return (
    <div className="mt-5 flex items-center justify-between text-sm text-slate-500">
      <span>{total} data · halaman {Math.min(page, pages)} dari {pages}</span>
      {pages > 1 && (
        <div className="flex gap-2">
          {page > 1 && <Link href={href(page - 1)} className={btn}>← Sebelumnya</Link>}
          {page < pages && <Link href={href(page + 1)} className={btn}>Berikutnya →</Link>}
        </div>
      )}
    </div>
  );
}

export function pageParam(raw: string | undefined) {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : 1;
}
