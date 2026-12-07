import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import { site } from '@/lib/site';
import '@/styles/globals.css';

// Inter (variable, optical size axis) is the non-Apple fallback for SF Pro, per the design spec.
const inter = Inter({
  subsets: ['latin'],
  axes: ['opsz'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: { default: `${site.name} · ${site.tagline}`, template: `%s · ${site.name}` },
  description: 'Three event spaces, landscaped grounds and one celebration at a time.',
};

export const viewport: Viewport = { themeColor: '#F6F3EE' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
