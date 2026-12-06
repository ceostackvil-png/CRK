import { Suspense } from 'react';
import type { Metadata } from 'next';
import { LoginForm } from '@/components/portal/LoginForm';

export const metadata: Metadata = {
  title: 'Chambers Administration Login | CRK Law Chambers',
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-obsidian" />}>
      <LoginForm portal="admin" />
    </Suspense>
  );
}
