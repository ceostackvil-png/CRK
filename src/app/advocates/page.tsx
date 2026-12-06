import { renderAdvocatesPage } from '@/lib/public-pages';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const metadata = buildPageMetadata({
  locale: 'en',
  path: '/advocates',
  title: 'Advocates | CRK Law Chambers Vijayawada',
  description: 'Verified advocate enrolment particulars, qualifications, and Bar Association memberships at CRK Law Chambers.',
});

export default function AdvocatesPage() {
  return renderAdvocatesPage('en');
}
