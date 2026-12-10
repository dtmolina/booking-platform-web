import type { Metadata } from 'next';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { BookConfirmation } from '@/components/booking/BookConfirmation';

export const metadata: Metadata = { title: 'Booking received', robots: { index: false } };

export default async function ConfirmationPage({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = await params;
  return (
    <>
      <SiteHeader variant="simple" />
      <main id="main" className="container">
        <BookConfirmation reference={decodeURIComponent(reference).toUpperCase()} />
      </main>
      <SiteFooter />
    </>
  );
}
