'use client';

import { useActionState, useState } from 'react';
import { rateStore } from '@/lib/actions/public';
import { Alert, SubmitButton } from './Form';

export default function RatingForm({ storeId, alreadyRated }: { storeId: number; alreadyRated: boolean }) {
  const [state, action] = useActionState(rateStore.bind(null, storeId), undefined);
  const [value, setValue] = useState(0);

  if (alreadyRated && !state?.success) {
    return <p className="text-sm font-semibold text-slate-500">Terima kasih, Anda sudah memberikan rating untuk toko ini.</p>;
  }

  return (
    <form action={action} className="space-y-3">
      <div className="flex gap-1" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            key={i}
            type="button"
            onClick={() => setValue(i)}
            aria-label={`Berikan rating ${i} bintang`}
            className={`text-3xl leading-none transition hover:scale-110 ${i <= value ? 'text-amber-400' : 'text-slate-300'}`}
          >
            ★
          </button>
        ))}
      </div>
      <input type="hidden" name="rating" value={value} />
      <Alert state={state} />
      <SubmitButton pending="Mengirim…">Kirim rating</SubmitButton>
    </form>
  );
}
