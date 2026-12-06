import { renderLegalLibraryPage } from '@/lib/public-pages';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const metadata = buildPageMetadata({
  locale: 'te',
  path: '/legal-library',
  title: 'న్యాయ గ్రంథాలయం & అధికారిక వనరులు | సిఆర్‌కె లా ఛాంబర్స్',
  description: 'సుప్రీంకోర్టు, ఆంధ్రప్రదేశ్ హైకోర్టు, ఈ-కోర్ట్స్ మరియు ఇండియా కోడ్ అధికారిక పోర్టల్‌ల డైరెక్టరీ.',
});

export default function TeluguLegalLibraryPage() {
  return renderLegalLibraryPage('te');
}
