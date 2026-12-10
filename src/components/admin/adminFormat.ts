import { SESSION_INFO } from '@/lib/demo/catalogue';
import type { Booking, Space } from '@/lib/demo/types';

export const customerName = (b: Booking) => b.company || `${b.firstName} ${b.lastName}`;

export const spaceSession = (b: Booking, spaces: Space[]) =>
  `${spaces.find((s) => s.slug === b.spaceSlug)?.shortName ?? b.spaceSlug} · ${SESSION_INFO[b.session].label}`;
