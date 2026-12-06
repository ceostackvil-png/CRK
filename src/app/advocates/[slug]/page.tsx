import type { Metadata } from 'next';
import { renderAdvocateDetailPage } from '@/lib/public-pages';
import { getApprovedAdvocateBySlug } from '@/lib/chambers-data';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const adv = await getApprovedAdvocateBySlug(slug);
  return buildPageMetadata({
    locale: 'en',
    path: `/advocates/${slug}`,
    title: adv ? `${adv.fullNameEn} | CRK Law Chambers` : 'Advocate Profile | CRK Law Chambers',
    description: adv?.bioSummaryEn || 'Verified advocate particulars at CRK Law Chambers, Vijayawada.',
  });
}

export default async function AdvocateDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return renderAdvocateDetailPage('en', slug);
}
