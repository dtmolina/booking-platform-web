import { Suspense } from 'react';
import { WeekCalendar } from '@/components/admin/WeekCalendar';

export default function CalendarPage() {
  return (
    <Suspense>
      <WeekCalendar />
    </Suspense>
  );
}
