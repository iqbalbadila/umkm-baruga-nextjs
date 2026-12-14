'use client';

import { useFormStatus } from 'react-dom';
import { Spinner } from '@/components/Loader';
import type { ActionState } from '@/lib/types';

export function SubmitButton({ children, pending: label, className = '' }: { children: React.ReactNode; pending?: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-black text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
    >
      {pending ? (
        <>
          <Spinner className="h-4 w-4" />
          <span>{label ?? 'orang sabar di sayang tuhan…'}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}

export function Alert({ state }: { state: ActionState }) {
  if (!state?.error && !state?.success) return null;
  const ok = !!state.success;
  return (
    <div role="alert" className={`rounded-2xl border px-4 py-3 text-sm font-semibold ${ok ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-red-200 bg-red-50 text-red-700'}`}>
      {state.success ?? state.error}
    </div>
  );
}

export function Field({
  label,
  name,
  type = 'text',
  defaultValue,
  required,
  placeholder,
  hint,
  autoComplete,
  min,
  step,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string | number | null;
  required?: boolean;
  placeholder?: string;
  hint?: string;
  autoComplete?: string;
  min?: number;
  step?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-bold text-slate-700">
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      <input
        name={name}
        type={type}
        defaultValue={defaultValue ?? ''}
        required={required}
        placeholder={placeholder}
        autoComplete={autoComplete}
        min={min}
        step={step}
        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
      />
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

export function TextArea({ label, name, defaultValue, rows = 4 }: { label: string; name: string; defaultValue?: string | null; rows?: number }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-bold text-slate-700">{label}</span>
      <textarea
        name={name}
        rows={rows}
        defaultValue={defaultValue ?? ''}
        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
      />
    </label>
  );
}

export function PhotoInput({ label = 'Foto', current }: { label?: string; current?: string | null }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-bold text-slate-700">{label}</span>
      {current && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={current} alt="Foto saat ini" className="mb-3 h-32 w-32 rounded-2xl border border-slate-200 object-cover" />
      )}
      <input
        type="file"
        name="photo"
        accept="image/jpeg,image/png,image/webp"
        className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-xl file:border-0 file:bg-emerald-50 file:px-4 file:py-2.5 file:text-sm file:font-bold file:text-emerald-700 hover:file:bg-emerald-100"
      />
      <span className="mt-1 block text-xs text-slate-500">JPG, PNG, atau WEBP. Maksimal 2 MB.{current ? ' Kosongkan jika tidak ingin mengganti.' : ''}</span>
    </label>
  );
}
