import type { MetadataRoute } from 'next';
import { getPublicChambersData } from '@/lib/chambers-data';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { advocates, practiceAreas, articles, resources } =
    await getPublicChambersData();

  const staticPaths = [
    '',
    '/about',
    '/advocates',
    '/practice-areas',
    '/insights',
    '/legal-library',
    '/legal-updates',
    '/court-directory',
    '/contact',
    '/disclaimer',
    '/privacy-policy',
    '/terms',
  ];

  const entries: MetadataRoute.Sitemap = [];

  for (const p of staticPaths) {
    const enUrl = `${SITE_URL}${p || '/'}`;
    const teUrl = `${SITE_URL}/te${p}`;
    entries.push({
      url: enUrl,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: p === '' ? 1.0 : 0.8,
      alternates: { languages: { 'en-IN': enUrl, 'te-IN': teUrl } },
    });
    entries.push({
      url: teUrl,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: p === '' ? 0.9 : 0.7,
      alternates: { languages: { 'en-IN': enUrl, 'te-IN': teUrl } },
    });
  }

  for (const adv of advocates) {
    for (const prefix of ['', '/te']) {
      entries.push({
        url: `${SITE_URL}${prefix}/advocates/${adv.slug}`,
        lastModified: adv.updatedAt,
        changeFrequency: 'monthly',
        priority: 0.7,
      });
    }
  }

  for (const area of practiceAreas) {
    for (const prefix of ['', '/te']) {
      entries.push({
        url: `${SITE_URL}${prefix}/practice-areas/${area.slug}`,
        lastModified: area.updatedAt,
        changeFrequency: 'monthly',
        priority: 0.8,
      });
    }
  }

  for (const art of articles) {
    for (const prefix of ['', '/te']) {
      entries.push({
        url: `${SITE_URL}${prefix}/insights/${art.slug}`,
        lastModified: art.lastUpdatedAt,
        changeFrequency: 'monthly',
        priority: 0.7,
      });
    }
  }

  for (const res of resources) {
    for (const prefix of ['', '/te']) {
      entries.push({
        url: `${SITE_URL}${prefix}/legal-library/${res.slug}`,
        lastModified: res.updatedAt,
        changeFrequency: 'monthly',
        priority: 0.6,
      });
    }
  }

  return entries;
}
