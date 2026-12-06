import type { Metadata } from 'next';
import { renderLegalLibraryDetailPage } from '@/lib/public-pages';
import { getApprovedResourceBySlug } from '@/lib/chambers-data';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const res = await getApprovedResourceBySlug(slug);
  return buildPageMetadata({
    locale: 'en',
    path: `/legal-library/${slug}`,
    title: res ? `${res.titleEn} | Legal Library` : 'Official Legal Resource | CRK Law Chambers',
    description: res?.descriptionEn || 'Official statutory and judicial portal reference.',
  });
}

export default async function LegalLibraryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return renderLegalLibraryDetailPage('en', slug);
}
