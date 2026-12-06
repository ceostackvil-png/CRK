import { renderCompliancePage } from '@/lib/public-pages';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const metadata = buildPageMetadata({
  locale: 'en',
  path: '/privacy-policy',
  title: 'Privacy Policy | CRK Law Chambers',
  description: 'Privacy, confidentiality, and private client vault security practices at CRK Law Chambers.',
});

export default function PrivacyPolicyPage() {
  return renderCompliancePage('en', 'privacy');
}
