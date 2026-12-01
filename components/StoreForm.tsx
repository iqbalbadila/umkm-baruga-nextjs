'use client';

import { useActionState } from 'react';
import { saveStore } from '@/lib/actions/seller';
import { Alert, Field, PhotoInput, SubmitButton, TextArea } from './Form';
import { photoUrl } from '@/lib/utils';
import type { Store } from '@/lib/types';

export default function StoreForm({ store }: { store: Store | null }) {
  const [state, action] = useActionState(saveStore, undefined);

  return (
    <form action={action} className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <Alert state={state} />
      <Field label="Nama toko" name="store_name" required defaultValue={store?.store_name} />
      <TextArea label="Deskripsi toko" name="description" defaultValue={store?.description} />
      <Field label="Alamat" name="address" defaultValue={store?.address} />
      <Field label="Nomor WhatsApp" name="whatsapp" type="tel" required defaultValue={store?.whatsapp} placeholder="08xxxxxxxxxx" hint="Dipakai pembeli untuk menghubungi Anda." />
      <Field label="Link Google Maps" name="google_maps" type="url" defaultValue={store?.google_maps} placeholder="https://maps.app.goo.gl/…" />
      <PhotoInput label="Foto toko" current={photoUrl(store?.photo)} />
      <p className="text-xs text-slate-500">Desa: Desa Baruga · Kabupaten: Kabupaten Bantaeng</p>
      <SubmitButton>Simpan profil toko</SubmitButton>
    </form>
  );
}
