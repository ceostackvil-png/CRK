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
    locale: 'en',
    path: `/practice-areas/${slug}`,
    title: area?.seoTitleEn || `${area?.titleEn || 'Practice Area'} | CRK Law Chambers`,
    description: area?.seoDescEn || area?.summaryEn || 'Verified legal practice area at CRK Law Chambers, Vijayawada.',
  });
}

export default async function PracticeAreaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return renderPracticeAreaDetailPage('en', slug);
}
