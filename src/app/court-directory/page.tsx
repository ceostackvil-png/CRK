import { renderCourtDirectoryPage } from '@/lib/public-pages';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const metadata = buildPageMetadata({
  locale: 'en',
  path: '/court-directory',
  title: 'Vijayawada & Andhra Pradesh Court Directory | CRK Law Chambers',
  description: 'Factual directory of courts in Vijayawada, NTR District, and the High Court of Andhra Pradesh at Amaravati.',
});

export default function CourtDirectoryPage() {
  return renderCourtDirectoryPage('en');
}
