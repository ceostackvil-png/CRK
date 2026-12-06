import { renderLegalUpdatesPage } from '@/lib/public-pages';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const metadata = buildPageMetadata({
  locale: 'te',
  path: '/legal-updates',
  title: 'న్యాయ నవీకరణలు | సిఆర్‌కె లా ఛాంబర్స్',
  description: 'భారతీయ చట్టాలు మరియు ఆంధ్రప్రదేశ్ న్యాయస్థాన ప్రకటనల అధికారిక సూచనలు.',
});

export default function TeluguLegalUpdatesPage() {
  return renderLegalUpdatesPage('te');
}
