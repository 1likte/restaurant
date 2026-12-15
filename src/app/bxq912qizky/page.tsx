import { redirect } from 'next/navigation';

export default function SecretAdminEntryPage() {
  redirect('/admin/login');
}
