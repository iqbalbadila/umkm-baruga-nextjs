'use client';

import { useFormStatus } from 'react-dom';
import { Spinner } from '@/components/Loader';
import { deleteProduct } from '@/lib/actions/seller';

function DeleteBtn() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? (
        <>
          <Spinner className="h-3.5 w-3.5" />
          <span>Menghapus…</span>
        </>
      ) : (
        'Hapus'
      )}
    </button>
  );
}

export default function DeleteProductButton({ id, name }: { id: number; name: string }) {
  return (
    <form
      action={deleteProduct}
      onSubmit={(e) => {
        if (!confirm(`Hapus produk "${name}"?`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <DeleteBtn />
    </form>
  );
}
