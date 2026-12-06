import { renderCompliancePage } from '@/lib/public-pages';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const metadata = buildPageMetadata({
  locale: 'te',
  path: '/disclaimer',
  title: 'వెబ్‌సైట్ నిరాకరణ — బార్ కౌన్సిల్ నియమం 36 | సిఆర్‌కె లా ఛాంబర్స్',
  description: 'భారత బార్ కౌన్సిల్ నియమం 36 సమాచార నిరాకరణ మరియు నిబంధనలు.',
});

export default function TeluguDisclaimerPage() {
  return renderCompliancePage('te', 'disclaimer');
}
