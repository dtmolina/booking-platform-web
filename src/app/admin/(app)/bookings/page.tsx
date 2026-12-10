import { Suspense } from 'react';
import { BookingsList } from '@/components/admin/BookingsList';

export default function BookingsPage() {
  return (
    <Suspense>
      <BookingsList />
    </Suspense>
  );
}
