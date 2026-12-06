import { renderCourtDirectoryPage } from '@/lib/public-pages';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const metadata = buildPageMetadata({
  locale: 'te',
  path: '/court-directory',
  title: 'విజయవాడ మరియు ఆంధ్రప్రదేశ్ న్యాయస్థానాల డైరెక్టరీ | సిఆర్‌కె లా ఛాంబర్స్',
  description: 'విజయవాడ కోర్టులు మరియు అమరావతిలోని ఆంధ్రప్రదేశ్ హైకోర్టు వాస్తవ సమాచార డైరెక్టరీ.',
});

export default function TeluguCourtDirectoryPage() {
  return renderCourtDirectoryPage('te');
}
