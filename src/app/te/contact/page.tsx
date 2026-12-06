import { renderContactPage } from '@/lib/public-pages';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const metadata = buildPageMetadata({
  locale: 'te',
  path: '/contact',
  title: 'సంప్రదింపులు | సిఆర్‌కె లా ఛాంబర్స్ విజయవాడ',
  description: 'విజయవాడలోని సిఆర్‌కె లా ఛాంబర్స్ కార్యాలయ చిరునామా, ఫోన్ మరియు ఇమెయిల్ వివరాలు.',
});

export default function TeluguContactPage() {
  return renderContactPage('te');
}
