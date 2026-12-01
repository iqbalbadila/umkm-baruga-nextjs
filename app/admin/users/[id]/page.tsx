import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth';
import { PageHeader } from '@/components/admin/ui';
import { UserForm } from '@/components/admin/forms';

export const metadata: Metadata = { title: 'Edit Pengguna' };

export default async function EditUser({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { db } = await requireAdmin();

  const [{ data: auth }, { data: profile }] = await Promise.all([db.auth.admin.getUserById(id), db.from('profiles').select('name').eq('id', id).maybeSingle()]);
  if (!auth?.user || !profile) notFound();

  return (
    <div className="max-w-2xl">
      <PageHeader title="Edit pengguna" subtitle={auth.user.email} />
      <UserForm user={{ id, name: profile.name, email: auth.user.email ?? '' }} />
    </div>
  );
}
