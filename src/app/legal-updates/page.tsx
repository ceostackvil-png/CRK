import { renderLegalUpdatesPage } from '@/lib/public-pages';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const metadata = buildPageMetadata({
  locale: 'en',
  path: '/legal-updates',
  title: 'Legal Updates & Official Gazette References | CRK Law Chambers',
  description: 'Statutory reference links for central enactments and Andhra Pradesh judicial notifications.',
});

export default function LegalUpdatesPage() {
  return renderLegalUpdatesPage('en');
}
