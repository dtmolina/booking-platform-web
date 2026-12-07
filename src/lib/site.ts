/** Public, non-secret site details. Sample content from the design spec. */
export const site = {
  name: process.env.NEXT_PUBLIC_SITE_NAME ?? 'Business Name',
  tagline: 'Events Venue & Resort',
  place: 'Town, Region',
  phone: '+00 000 000 000',
  email: 'events@example.com',
} as const;
