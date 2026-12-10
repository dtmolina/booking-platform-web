import type { BookingStatus } from '@/lib/demo/types';

export const STATUS_LABEL: Record<BookingStatus, string> = {
  PENDING: 'Pending',
  HOLD: 'On hold',
  CONFIRMED: 'Confirmed',
  DECLINED: 'Declined',
  CANCELLED: 'Cancelled',
  COMPLETED: 'Completed',
  EXPIRED: 'Expired',
};

export function StatusBadge({ status, label }: { status: BookingStatus; label?: string }) {
  return (
    <span className={`vb-badge vb-badge--${status.toLowerCase()}`}>
      {label ?? STATUS_LABEL[status]}
    </span>
  );
}
