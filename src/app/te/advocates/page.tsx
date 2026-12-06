import { renderAdvocatesPage } from '@/lib/public-pages';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const metadata = buildPageMetadata({
  locale: 'te',
  path: '/advocates',
  title: 'న్యాయవాదులు | సిఆర్‌కె లా ఛాంబర్స్ విజయవాడ',
  description: 'నమోదైన న్యాయవాదుల ధృవీకరించబడిన అర్హతలు మరియు బార్ కౌన్సిల్ వివరాలు.',
});

export default function TeluguAdvocatesPage() {
  return renderAdvocatesPage('te');
}
