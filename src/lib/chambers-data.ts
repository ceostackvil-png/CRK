import { prisma } from './db';

export async function getPublicChambersData() {
  const [config, advocates, practiceAreas, articles, resources] = await Promise.all([
    prisma.chambersConfig.findUnique({ where: { id: 'default' } }),
    prisma.advocate.findMany({
      where: { publicationStatus: 'APPROVED' },
      orderBy: [{ isPrimary: 'desc' }, { displayOrder: 'asc' }],
    }),
    prisma.practiceArea.findMany({
      where: { publicationStatus: 'APPROVED', isVerifiedPractice: true },
      orderBy: { displayOrder: 'asc' },
    }),
    prisma.legalArticle.findMany({
      where: { publicationStatus: 'APPROVED' },
      orderBy: [{ isFeatured: 'desc' }, { publishedAt: 'desc' }],
    }),
    prisma.legalResource.findMany({
      where: { publicationStatus: 'APPROVED' },
      orderBy: { displayOrder: 'asc' },
    }),
  ]);

  return { config, advocates, practiceAreas, articles, resources };
}

export async function getApprovedAdvocateBySlug(slug: string) {
  return prisma.advocate.findFirst({
    where: { slug, publicationStatus: 'APPROVED' },
  });
}

export async function getApprovedPracticeAreaBySlug(slug: string) {
  return prisma.practiceArea.findFirst({
    where: { slug, publicationStatus: 'APPROVED', isVerifiedPractice: true },
  });
}

export async function getApprovedArticleBySlug(slug: string) {
  return prisma.legalArticle.findFirst({
    where: { slug, publicationStatus: 'APPROVED' },
  });
}

export async function getApprovedResourceBySlug(slug: string) {
  return prisma.legalResource.findFirst({
    where: { slug, publicationStatus: 'APPROVED' },
  });
}
