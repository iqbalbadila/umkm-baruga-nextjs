'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { saveStoreHours, toggleStoreOpen } from '@/lib/actions/seller';
import { hhmm } from '@/lib/utils';
import { Alert, SubmitButton } from './Form';
import { Spinner } from './Loader';
import type { Store } from '@/lib/types';

function ToggleButton({ isOpen }: { isOpen: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      disabled={pending}
      className={`inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-black text-white shadow-sm transition disabled:opacity-60 ${isOpen ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'}`}
    >
      {pending ? (
        <>
          <Spinner className="h-4 w-4" />
          <span>orang sabar di sayang tuhan…</span>
        </>
      ) : isOpen ? (
        'Tutup toko sekarang'
      ) : (
        'Buka toko sekarang'
      )}
    </button>
  );
}

export default function StoreHoursCard({
  store,
  status,
}: {
  store: Pick<Store, 'is_open' | 'open_time' | 'close_time'>;
  status: { isOpen: boolean; label: string; note: string | null };
}) {
  const [state, action] = useActionState(saveStoreHours, undefined);

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-black text-slate-950">Status &amp; jam buka toko</h2>
          <p className="mt-1 flex items-center gap-2 text-sm">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-black uppercase ${status.isOpen ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
              <span className={`h-2 w-2 rounded-full ${status.isOpen ? 'bg-emerald-500' : 'bg-red-500'}`} />
              {status.label}
            </span>
            {status.note && <span className="font-semibold text-slate-500">{status.note}</span>}
          </p>
        </div>
        <form action={toggleStoreOpen}>
          <ToggleButton isOpen={store.is_open} />
        </form>
      </div>

      <form action={action} className="mt-6 space-y-4 border-t border-slate-100 pt-6">
        <Alert state={state} />

        <label className="flex items-center gap-3 text-sm font-bold text-slate-700">
          <input type="checkbox" name="is_open" defaultChecked={store.is_open} className="h-5 w-5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500" />
          Toko menerima pesanan (hilangkan centang = tutup sementara, mis. libur)
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-sm font-bold text-slate-700">Jam buka</span>
            <input type="time" name="open_time" defaultValue={hhmm(store.open_time) ?? ''} className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-bold text-slate-700">Jam tutup</span>
            <input type="time" name="close_time" defaultValue={hhmm(store.close_time) ?? ''} className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200" />
          </label>
        </div>
        <p className="text-xs text-slate-500">Waktu mengikuti WITA. Kosongkan jam buka dan jam tutup jika tidak ingin memakai jadwal. Jam yang melewati tengah malam (mis. 18:00 - 02:00) juga didukung.</p>

        <SubmitButton>Simpan jam buka</SubmitButton>
      </form>
    </section>
  );
}
