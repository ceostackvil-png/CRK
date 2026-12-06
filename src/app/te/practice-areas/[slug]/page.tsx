import type { Metadata } from 'next';
import { renderPracticeAreaDetailPage } from '@/lib/public-pages';
import { getApprovedPracticeAreaBySlug } from '@/lib/chambers-data';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const area = await getApprovedPracticeAreaBySlug(slug);
  return buildPageMetadata({
    locale: 'te',
    path: `/practice-areas/${slug}`,
    title: area?.seoTitleTe || `${area?.titleTe || 'న్యాయ సేవా రంగం'} | సిఆర్‌కె లా ఛాంబర్స్`,
    description: area?.seoDescTe || area?.summaryTe || 'సిఆర్‌కె లా ఛాంబర్స్ న్యాయ సేవా రంగం వివరాలు.',
  });
}

export default async function TeluguPracticeAreaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return renderPracticeAreaDetailPage('te', slug);
}
