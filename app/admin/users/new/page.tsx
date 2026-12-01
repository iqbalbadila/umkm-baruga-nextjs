import type { Metadata } from 'next';
import { PageHeader } from '@/components/admin/ui';
import { UserForm } from '@/components/admin/forms';

export const metadata: Metadata = { title: 'Tambah Penjual' };

export default function NewUser() {
  return (
    <div className="max-w-2xl">
      <PageHeader title="Tambah penjual" />
      <UserForm />
    </div>
  );
}
