import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getCurrentUser, isStaffRole } from '@/lib/auth';
import { AdminDashboardClient } from '@/components/admin/AdminDashboardClient';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Chambers Administration | CRK Law Chambers',
  robots: { index: false, follow: false },
};

export default async function AdminDashboardPage() {
  const current = await getCurrentUser();
  if (!current || !isStaffRole(current.user.role)) {
    redirect('/admin/login');
  }

  return (
    <AdminDashboardClient
      userName={current.user.name}
      userRole={current.user.role}
    />
  );
}
