import { renderCompliancePage } from '@/lib/public-pages';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const metadata = buildPageMetadata({
  locale: 'en',
  path: '/terms',
  title: 'Terms of Use | CRK Law Chambers',
  description: 'Terms governing informational access to the CRK Law Chambers public website.',
});

export default function TermsPage() {
  return renderCompliancePage('en', 'terms');
}
