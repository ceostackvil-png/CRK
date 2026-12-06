import { renderAboutPage } from '@/lib/public-pages';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const metadata = buildPageMetadata({
  locale: 'te',
  path: '/about',
  title: 'ఛాంబర్స్ వివరాలు | సిఆర్‌కె లా ఛాంబర్స్ విజయవాడ',
  description: 'విజయవాడలోని సిఆర్‌కె లా ఛాంబర్స్ సంస్థాగత నిర్మాణం మరియు వృత్తిపరమైన నియంత్రణ వివరాలు.',
});

export default function TeluguAboutPage() {
  return renderAboutPage('te');
}
