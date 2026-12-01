// Upload foto lama Laravel (storage/app/public) ke Supabase Storage bucket "photos".
// Path HARUS sama dengan kolom `photo` di 002_seed_data.sql.
// Jalankan: npm run migrate:photos   (butuh .env.local berisi URL + SUPABASE_SERVICE_ROLE_KEY)
import { createClient } from '@supabase/supabase-js';
import fs from 'node:fs';
import path from 'node:path';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('Isi NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di .env.local dulu.');
  process.exit(1);
}

const supabase = createClient(url, key, { auth: { persistSession: false } });

const OWNER = '81df22b3-aa29-42ba-b998-0105aed5e7f4'; // UUID user "fari" di 002_seed_data.sql
const files = [
  ['stores', 'BURhMqlgpvKvOF8GDvIElYTt28gBJ26vAFmNr0o5.jpg'],
  ['products', 'fVf9FD8KLb2pSrSXFmj0aK9nD3rla49xkmNRv1Lj.jpg'],
];

const types = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };

for (const [folder, name] of files) {
  const local = path.join('legacy-photos', folder, name);
  const remote = `${OWNER}/${folder}/${name}`;
  const { error } = await supabase.storage
    .from('photos')
    .upload(remote, fs.readFileSync(local), { contentType: types[path.extname(name)], upsert: true });
  console.log(error ? `GAGAL  ${remote}: ${error.message}` : `OK     ${remote}`);
}
