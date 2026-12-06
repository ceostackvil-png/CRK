import { renderInsightsPage } from '@/lib/public-pages';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const metadata = buildPageMetadata({
  locale: 'en',
  path: '/insights',
  title: 'CRK Legal Journal | Legal Insights Vijayawada',
  description: 'Educational legal articles and statutory guides curated by CRK Law Chambers subject to advocate review.',
});

export default function InsightsPage() {
  return renderInsightsPage('en');
}
