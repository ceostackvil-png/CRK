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
    locale: 'te',
    path: `/insights/${slug}`,
    type: 'article',
    title: art?.seoTitleTe || `${art?.titleTe || 'న్యాయ వ్యాసం'} | సిఆర్‌కె న్యాయ పత్రిక`,
    description: art?.seoDescTe || art?.excerptTe || 'విద్యాపరమైన న్యాయ ప్రచురణ.',
  });
}

export default async function TeluguArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return renderArticleDetailPage('te', slug);
}
