import { renderInsightsPage } from '@/lib/public-pages';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const metadata = buildPageMetadata({
  locale: 'te',
  path: '/insights',
  title: 'సిఆర్‌కె న్యాయ పత్రిక | న్యాయ వ్యాసాలు',
  description: 'న్యాయవాదుల సమీక్షకు లోబడి ఉన్న విద్యాపరమైన న్యాయ వ్యాసాలు మరియు మార్గదర్శకాలు.',
});

export default function TeluguInsightsPage() {
  return renderInsightsPage('te');
}
