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
    locale: 'te',
    path: `/advocates/${slug}`,
    title: adv ? `${adv.fullNameTe} | సిఆర్‌కె లా ఛాంబర్స్` : 'న్యాయవాది వివరాలు | సిఆర్‌కె లా ఛాంబర్స్',
    description: adv?.bioSummaryTe || 'సిఆర్‌కె లా ఛాంబర్స్ న్యాయవాది ధృవీకరించబడిన వివరాలు.',
  });
}

export default async function TeluguAdvocateDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return renderAdvocateDetailPage('te', slug);
}
