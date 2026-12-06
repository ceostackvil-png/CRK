import { renderPracticeAreasPage } from '@/lib/public-pages';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const metadata = buildPageMetadata({
  locale: 'en',
  path: '/practice-areas',
  title: 'Areas of Practice | CRK Law Chambers Vijayawada',
  description: 'Verified areas of legal representation at CRK Law Chambers in Vijayawada and Andhra Pradesh.',
});

export default function PracticeAreasPage() {
  return renderPracticeAreasPage('en');
}
