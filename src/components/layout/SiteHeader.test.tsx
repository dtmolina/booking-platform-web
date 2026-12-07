import { render, screen } from '@testing-library/react';
import { SiteHeader } from './SiteHeader';

describe('SiteHeader', () => {
  it('links to booking status and availability', () => {
    render(<SiteHeader />);
    expect(screen.getByRole('link', { name: 'Check booking status' })).toHaveAttribute(
      'href',
      '/booking-status',
    );
    expect(screen.getByRole('link', { name: 'Plan your event' })).toHaveAttribute(
      'href',
      '/availability',
    );
  });

  it('dials the phone number without spaces', () => {
    render(<SiteHeader />);
    expect(screen.getByRole('link', { name: '+00 000 000 000' })).toHaveAttribute(
      'href',
      'tel:+00000000000',
    );
  });
});
