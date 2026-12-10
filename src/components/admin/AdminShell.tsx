'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { resetDemo, signOut, useStaffSession } from '@/lib/demo/store';
import { site } from '@/lib/site';
import styles from './Admin.module.css';

const NAV = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/bookings', label: 'Bookings' },
  { href: '/admin/calendar', label: 'Calendar' },
  { href: '/admin/viewings', label: 'Viewings' },
  { href: '/admin/spaces', label: 'Spaces & rates' },
  { href: '/admin/staff', label: 'Staff', admin: true },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const staff = useStaffSession();
  const router = useRouter();
  const path = usePathname();

  useEffect(() => {
    if (staff === null) router.replace(`/admin/login?next=${encodeURIComponent(path)}`);
  }, [staff, router, path]);

  if (!staff) {
    return <div className={styles.loading} aria-busy="true" aria-label="Loading admin" />;
  }

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <Link href="/admin" className={styles.brand}>
          {site.name}
          <small>Bookings admin</small>
        </Link>
        <nav aria-label="Admin">
          {NAV.filter((n) => !n.admin || staff.role === 'ADMIN').map((n) => {
            const active = n.href === '/admin' ? path === '/admin' : path.startsWith(n.href);
            return (
              <Link key={n.href} href={n.href} aria-current={active ? 'page' : undefined}>
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className={styles.me}>
          <p>
            {staff.name}
            <small>{staff.role === 'ADMIN' ? 'Admin' : 'Staff'}</small>
          </p>
          <button
            type="button"
            onClick={() => {
              signOut();
              router.push('/admin/login');
            }}
          >
            Sign out
          </button>
          <Link href="/">View public site</Link>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Reset all demo data to the original sample bookings?'))
                resetDemo();
            }}
          >
            Reset demo data
          </button>
        </div>
      </aside>
      <main id="main" className={styles.main}>
        {children}
      </main>
    </div>
  );
}
