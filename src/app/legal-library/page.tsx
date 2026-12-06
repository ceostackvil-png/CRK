import { renderLegalLibraryPage } from '@/lib/public-pages';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const metadata = buildPageMetadata({
  locale: 'en',
  path: '/legal-library',
  title: 'Legal Library & Official Resources | CRK Law Chambers',
  description: 'Verified directory of official Indian judicial and legislative resources including Supreme Court, High Court of AP, eCourts, and India Code.',
});

export default function LegalLibraryPage() {
  return renderLegalLibraryPage('en');
}
