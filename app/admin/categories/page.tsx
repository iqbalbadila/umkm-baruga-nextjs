import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth';
import { deleteCategory } from '@/lib/actions/admin';
import ConfirmDeleteButton from '@/components/admin/ConfirmDeleteButton';
import { CategoryForm } from '@/components/admin/forms';
import { Empty, Flash, PageHeader } from '@/components/admin/ui';
import type { Category } from '@/lib/types';

export const metadata: Metadata = { title: 'Kategori' };

export default async function AdminCategories({ searchParams }: { searchParams: Promise<{ success?: string; error?: string }> }) {
  const sp = await searchParams;
  const { db } = await requireAdmin();

  const { data } = await db.from('categories').select('*, products(count)').order('name');
  const categories = (data ?? []) as (Category & { products: { count: number }[] })[];

  return (
    <div className="space-y-6">
      <PageHeader title="Kategori" subtitle="Kategori produk yang tampil di katalog." />
      <Flash success={sp.success} error={sp.error} />

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-black text-slate-950">Tambah kategori</h2>
        <CategoryForm />
      </section>

      {categories.length ? (
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <ul className="divide-y divide-slate-100">
            {categories.map((c) => {
              const count = c.products?.[0]?.count ?? 0;
              return (
                <li key={c.id} className="p-4 sm:px-6">
                  <details className="group">
                    <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="font-black text-slate-950">{c.name}</p>
                        <p className="text-xs text-slate-500">/{c.slug} · {count} produk</p>
                      </div>
                      <span className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 group-open:bg-slate-100">Edit</span>
                    </summary>
                    <div className="mt-4 rounded-2xl bg-slate-50 p-4">
                      <CategoryForm category={c} />
                      <div className="mt-3 flex items-center gap-3 border-t border-slate-200 pt-3">
                        <ConfirmDeleteButton action={deleteCategory} id={c.id} message={`Hapus kategori "${c.name}"?`} label="Hapus kategori" />
                        {count > 0 && <span className="text-xs text-slate-500">Kategori yang masih dipakai produk tidak bisa dihapus.</span>}
                      </div>
                    </div>
                  </details>
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        <Empty>Belum ada kategori.</Empty>
      )}
    </div>
  );
}
