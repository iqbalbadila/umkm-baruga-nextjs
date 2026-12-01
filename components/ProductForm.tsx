'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { createProduct, updateProduct } from '@/lib/actions/seller';
import { Alert, Field, PhotoInput, SubmitButton, TextArea } from './Form';
import { photoUrl } from '@/lib/utils';
import type { Category, Product } from '@/lib/types';

export default function ProductForm({ categories, product }: { categories: Category[]; product?: Product }) {
  const [selected, setSelected] = useState<string>(product ? String(product.category_id) : '');
  const [state, action] = useActionState(product ? updateProduct.bind(null, product.id) : createProduct, undefined);

  return (
    <form action={action} className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <Alert state={state} />

      <Field label="Nama produk" name="product_name" required defaultValue={product?.product_name} />

      <label className="block">
        <span className="mb-1.5 block text-sm font-bold text-slate-700">
          Kategori <span className="text-red-500">*</span>
        </span>
        <select
          name="category_id"
          required
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
        >
          <option value="" disabled>Pilih kategori</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
          <option value="new">+ Kategori lainnya (ketik sendiri)…</option>
        </select>
      </label>

      {selected === 'new' && (
        <Field label="Nama kategori baru" name="new_category" required placeholder="mis. Kerajinan, Kue Kering" hint="2-50 karakter. Jika kategori ini sudah ada, yang sudah ada akan dipakai." />
      )}

      <TextArea label="Deskripsi" name="description" defaultValue={product?.description} />

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Harga (Rp)" name="price" type="number" min={0} step="any" defaultValue={product?.price} hint="Kosongkan jika harga ditanyakan ke penjual." />
        <Field label="Satuan" name="unit" defaultValue={product?.unit} placeholder="per kg, per buah, dll." />
      </div>

      <label className="block">
        <span className="mb-1.5 block text-sm font-bold text-slate-700">Status stok</span>
        <select
          name="stock_status"
          defaultValue={product?.stock_status ?? 'tersedia'}
          className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
        >
          <option value="tersedia">Tersedia</option>
          <option value="kosong">Stok kosong</option>
        </select>
      </label>

      <PhotoInput label="Foto produk" current={photoUrl(product?.photo)} />

      <div className="flex items-center gap-3 pt-2">
        <SubmitButton>{product ? 'Simpan perubahan' : 'Tambah produk'}</SubmitButton>
        <Link href="/seller/produk" className="rounded-2xl border border-slate-200 px-6 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50">Batal</Link>
      </div>
    </form>
  );
}