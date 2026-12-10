import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AdminLogin } from '@/components/admin/AdminLogin';

export const metadata: Metadata = { title: 'Staff sign in', robots: { index: false } };

export default function LoginPage() {
  return (
    <Suspense>
      <AdminLogin />
    </Suspense>
  );
}
