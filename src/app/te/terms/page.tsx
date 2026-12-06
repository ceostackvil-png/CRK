import { renderCompliancePage } from '@/lib/public-pages';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const metadata = buildPageMetadata({
  locale: 'te',
  path: '/terms',
  title: 'వినియోగ నిబంధనలు | సిఆర్‌కె లా ఛాంబర్స్',
  description: 'సిఆర్‌కె లా ఛాంబర్స్ పబ్లిక్ వెబ్‌సైట్ వినియోగ నిబంధనలు.',
});

export default function TeluguTermsPage() {
  return renderCompliancePage('te', 'terms');
}
