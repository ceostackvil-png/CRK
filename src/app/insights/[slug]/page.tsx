import type { Metadata } from 'next';
import { renderArticleDetailPage } from '@/lib/public-pages';
import { getApprovedArticleBySlug } from '@/lib/chambers-data';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const art = await getApprovedArticleBySlug(slug);
  return buildPageMetadata({
    locale: 'en',
    path: `/insights/${slug}`,
    type: 'article',
    title: art?.seoTitleEn || `${art?.titleEn || 'Legal Article'} | CRK Legal Journal`,
    description: art?.seoDescEn || art?.excerptEn || 'Educational legal publication from CRK Law Chambers.',
  });
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return renderArticleDetailPage('en', slug);
}
