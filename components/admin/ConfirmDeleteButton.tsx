'use client';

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
      <button className="rounded-xl border border-red-200 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50">{label}</button>
    </form>
  );
}
