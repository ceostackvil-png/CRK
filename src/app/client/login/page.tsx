import { Suspense } from 'react';
import type { Metadata } from 'next';
import { LoginForm } from '@/components/portal/LoginForm';

export const metadata: Metadata = {
  title: 'Client Portal Login | CRK Law Chambers',
  robots: { index: false, follow: false },
};

export default function ClientLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-obsidian" />}>
      <LoginForm portal="client" />
    </Suspense>
  );
}
