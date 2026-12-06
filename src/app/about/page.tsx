import { renderAboutPage } from '@/lib/public-pages';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const metadata = buildPageMetadata({
  locale: 'en',
  path: '/about',
  title: 'The Chambers | CRK Law Chambers Vijayawada',
  description: 'Institutional structure, jurisdiction focus, and professional compliance of CRK Law Chambers in Vijayawada, Andhra Pradesh.',
});

export default function AboutPage() {
  return renderAboutPage('en');
}
