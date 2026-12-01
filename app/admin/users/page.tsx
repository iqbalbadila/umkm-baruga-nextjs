import Link from 'next/link';
import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth';
import { deleteUserAccount } from '@/lib/actions/admin';
import ConfirmDeleteButton from '@/components/admin/ConfirmDeleteButton';
import { Badge, Empty, Flash, formatDate, PAGE_SIZE, PageHeader, Pager, pageParam, SearchBar } from '@/components/admin/ui';
import type { AdminUserRow } from '@/lib/types';

export const metadata: Metadata = { title: 'Pengguna' };

export default async function AdminUsers({ searchParams }: { searchParams: Promise<{ q?: string; page?: string; success?: string; error?: string }> }) {
  const sp = await searchParams;
  const { supabase, user: me } = await requireAdmin();

  // RPC admin_list_users() - dibatasi is_admin() di sisi database
  const { data, error } = await supabase.rpc('admin_list_users');
  if (error) throw new Error('Fungsi admin_list_users belum ada. Jalankan 003_admin_role.sql di Supabase.');

  const q = (sp.q ?? '').trim().toLowerCase();
  const rows = ((data ?? []) as AdminUserRow[]).filter(
    (u) => !q || [u.name, u.email, u.store_name ?? ''].some((v) => v.toLowerCase().includes(q)),
  );
  const page = pageParam(sp.page);
  const view = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div>
      <PageHeader title="Pengguna" subtitle="Semua akun yang terdaftar." action={{ href: '/admin/users/new', label: '+ Tambah penjual' }} />
      <Flash success={sp.success} error={sp.error} />
      <SearchBar basePath="/admin/users" q={sp.q} placeholder="Cari nama, email, atau nama toko…" />

      {view.length ? (
        <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-100 text-xs font-black uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-4">Pengguna</th>
                <th className="px-5 py-4">Role</th>
                <th className="px-5 py-4">Toko</th>
                <th className="px-5 py-4">Daftar</th>
                <th className="px-5 py-4">Login terakhir</th>
                <th className="px-5 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {view.map((u) => (
                <tr key={u.id}>
                  <td className="px-5 py-4">
                    <p className="font-bold text-slate-950">{u.name}{u.id === me.id && <span className="ml-2 text-xs font-semibold text-slate-400">(Anda)</span>}</p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </td>
                  <td className="px-5 py-4"><Badge tone={u.role === 'admin' ? 'amber' : 'slate'}>{u.role}</Badge></td>
                  <td className="px-5 py-4">
                    {u.store_id ? <Link href={`/admin/stores/${u.store_id}`} className="font-semibold text-emerald-700 hover:underline">{u.store_name}</Link> : <span className="text-slate-400">-</span>}
                  </td>
                  <td className="px-5 py-4 text-slate-600">{formatDate(u.created_at)}</td>
                  <td className="px-5 py-4 text-slate-600">{formatDate(u.last_sign_in_at)}</td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <Link href={`/admin/users/${u.id}`} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50">Edit</Link>
                      {u.role !== 'admin' && <ConfirmDeleteButton action={deleteUserAccount} id={u.id} message={`Hapus akun "${u.name}" beserta toko dan semua produknya? Tindakan ini permanen.`} />}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty>Tidak ada pengguna yang cocok.</Empty>
      )}
      <Pager page={page} total={rows.length} basePath="/admin/users" params={{ q: sp.q }} />
    </div>
  );
}
