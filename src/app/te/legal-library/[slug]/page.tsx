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
    locale: 'te',
    path: `/legal-library/${slug}`,
    title: res ? `${res.titleTe} | న్యాయ గ్రంథాలయం` : 'అధికారిక న్యాయ వనరు | సిఆర్‌కె లా ఛాంబర్స్',
    description: res?.descriptionTe || 'అధికారిక చట్టపరమైన మరియు న్యాయస్థాన పోర్టల్ వివరాలు.',
  });
}

export default async function TeluguLegalLibraryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return renderLegalLibraryDetailPage('te', slug);
}
