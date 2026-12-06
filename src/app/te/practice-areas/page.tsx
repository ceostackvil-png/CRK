import { renderPracticeAreasPage } from '@/lib/public-pages';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const metadata = buildPageMetadata({
  locale: 'te',
  path: '/practice-areas',
  title: 'న్యాయ సేవా రంగాలు | సిఆర్‌కె లా ఛాంబర్స్ విజయవాడ',
  description: 'విజయవాడ మరియు ఆంధ్రప్రదేశ్‌లో ధృవీకరించబడిన న్యాయ సేవా రంగాలు.',
});

export default function TeluguPracticeAreasPage() {
  return renderPracticeAreasPage('te');
}
