'use client';

import { useFormStatus } from 'react-dom';
import { Spinner } from '@/components/Loader';

function DeleteBtn({ label }: { label: string }) {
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
          <span>orang sabar di sayang tuhan…</span>
        </>
      ) : (
        label
      )}
    </button>
  );
}

export default function ConfirmDeleteButton({
  action,
  id,
  message,
  label = 'Hapus',
}: {
  action: (formData: FormData) => Promise<void>;
  id: string | number;
  message: string;
  label?: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(message)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <DeleteBtn label={label} />
    </form>
  );
}
