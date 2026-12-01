import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { DeleteAccountForm, PasswordForm, ProfileForm } from '@/components/AuthForms';

export const metadata: Metadata = { title: 'Profil' };

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { data: profile } = await supabase.from('profiles').select('name').eq('id', user.id).maybeSingle();

  const Card = ({ title, desc, children, danger }: { title: string; desc: string; children: React.ReactNode; danger?: boolean }) => (
    <section className={`rounded-3xl border bg-white p-6 shadow-sm sm:p-8 ${danger ? 'border-red-200' : 'border-slate-200'}`}>
      <h2 className={`text-lg font-black ${danger ? 'text-red-700' : 'text-slate-950'}`}>{title}</h2>
      <p className="mb-5 mt-1 text-sm text-slate-600">{desc}</p>
      {children}
    </section>
  );

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-10">
      <h1 className="text-3xl font-black text-slate-950">Profil Akun</h1>
      <Card title="Informasi profil" desc="Perbarui nama dan alamat email akun Anda."><ProfileForm name={profile?.name ?? ''} email={user.email ?? ''} /></Card>
      <Card title="Ubah password" desc="Gunakan password yang panjang dan acak agar akun tetap aman."><PasswordForm /></Card>
      <Card danger title="Hapus akun" desc="Akun, toko, dan seluruh produk akan dihapus permanen."><DeleteAccountForm /></Card>
    </div>
  );
}
