import { renderCompliancePage } from '@/lib/public-pages';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const metadata = buildPageMetadata({
  locale: 'en',
  path: '/disclaimer',
  title: 'Website Disclaimer — BCI Rule 36 | CRK Law Chambers',
  description: 'Bar Council of India Rule 36 informational disclaimer and terms of public access.',
});

export default function DisclaimerPage() {
  return renderCompliancePage('en', 'disclaimer');
}
