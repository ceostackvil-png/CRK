import { renderContactPage } from '@/lib/public-pages';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const metadata = buildPageMetadata({
  locale: 'en',
  path: '/contact',
  title: 'Contact | CRK Law Chambers Vijayawada',
  description: 'Office address, telephone, email, and chambers hours for CRK Law Chambers in Vijayawada, Andhra Pradesh.',
});

export default function ContactPage() {
  return renderContactPage('en');
}
