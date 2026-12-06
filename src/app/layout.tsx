import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Manrope, Noto_Sans_Telugu } from 'next/font/google';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-manrope',
  display: 'swap',
});

const notoTelugu = Noto_Sans_Telugu({
  subsets: ['telugu'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-telugu',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const viewport: Viewport = {
  themeColor: '#F8F7F4',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'CRK Law Chambers | Vijayawada, Andhra Pradesh',
    template: '%s | CRK Law Chambers',
  },
  description:
    'Professional information about CRK Law Chambers, advocate qualifications, verified areas of practice and contact details in Vijayawada, Andhra Pradesh.',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    alternateLocale: ['te_IN'],
    siteName: 'CRK Law Chambers',
    title: 'CRK Law Chambers | Vijayawada, Andhra Pradesh',
    description:
      'Professional information about CRK Law Chambers, advocate qualifications, verified areas of practice and contact details in Vijayawada, Andhra Pradesh.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CRK Law Chambers | Vijayawada, Andhra Pradesh',
    description:
      'Professional information about CRK Law Chambers in Vijayawada, Andhra Pradesh.',
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.BING_SITE_VERIFICATION
      ? { 'msvalidate.01': process.env.BING_SITE_VERIFICATION }
      : undefined,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${manrope.variable} ${notoTelugu.variable}`}
    >
      <body className="min-h-screen bg-ivory font-sans text-obsidian antialiased">
        {children}
      </body>
    </html>
  );
}
