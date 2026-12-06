import { renderCompliancePage } from '@/lib/public-pages';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const metadata = buildPageMetadata({
  locale: 'te',
  path: '/privacy-policy',
  title: 'గోప్యతా విధానం | సిఆర్‌కె లా ఛాంబర్స్',
  description: 'సిఆర్‌కె లా ఛాంబర్స్ గోప్యత మరియు ప్రైవేట్ క్లయింట్ పోర్టల్ భద్రతా విధానం.',
});

export default function TeluguPrivacyPolicyPage() {
  return renderCompliancePage('te', 'privacy');
}
