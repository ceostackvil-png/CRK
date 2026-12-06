import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q')?.trim() || '';
  if (!q || q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  const [practiceAreas, resources, articles] = await Promise.all([
    prisma.practiceArea.findMany({
      where: {
        publicationStatus: 'APPROVED',
        isVerifiedPractice: true,
        OR: [
          { titleEn: { contains: q, mode: 'insensitive' } },
          { titleTe: { contains: q, mode: 'insensitive' } },
          { summaryEn: { contains: q, mode: 'insensitive' } },
        ],
      },
      take: 6,
    }),
    prisma.legalResource.findMany({
      where: {
        publicationStatus: 'APPROVED',
        OR: [
          { titleEn: { contains: q, mode: 'insensitive' } },
          { titleTe: { contains: q, mode: 'insensitive' } },
          { descriptionEn: { contains: q, mode: 'insensitive' } },
        ],
      },
      take: 6,
    }),
    prisma.legalArticle.findMany({
      where: {
        publicationStatus: 'APPROVED',
        OR: [
          { titleEn: { contains: q, mode: 'insensitive' } },
          { titleTe: { contains: q, mode: 'insensitive' } },
          { excerptEn: { contains: q, mode: 'insensitive' } },
        ],
      },
      take: 6,
    }),
  ]);

  return NextResponse.json({
    practiceAreas: practiceAreas.map((p) => ({
      slug: p.slug,
      titleEn: p.titleEn,
      titleTe: p.titleTe,
      summaryEn: p.summaryEn,
    })),
    resources: resources.map((r) => ({
      slug: r.slug,
      titleEn: r.titleEn,
      titleTe: r.titleTe,
      externalUrl: r.externalUrl,
    })),
    articles: articles.map((a) => ({
      slug: a.slug,
      titleEn: a.titleEn,
      titleTe: a.titleTe,
      category: a.category,
    })),
  });
}
