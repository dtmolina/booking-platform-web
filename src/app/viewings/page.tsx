import type { Metadata } from 'next';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { ViewingForm } from '@/components/public/ViewingForm';

export const metadata: Metadata = { title: 'Book a viewing' };

export default function ViewingsPage() {
  return (
    <>
      <SiteHeader variant="simple" />
      <main id="main" className="container vb-section">
        <ViewingForm />
      </main>
      <SiteFooter />
    </>
  );
}
