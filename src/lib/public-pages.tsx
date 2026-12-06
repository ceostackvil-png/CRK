import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { PublicShell } from '@/components/layout/PublicShell';
import { HomeView } from '@/components/home/HomeView';
import { AboutView } from '@/components/views/AboutView';
import { AdvocatesListView, AdvocateDetailView } from '@/components/views/AdvocatesView';
import { PracticeAreasListView, PracticeAreaDetailView } from '@/components/views/PracticeAreasView';
import { InsightsIndexView, ArticleDetailView } from '@/components/views/InsightsView';
import {
  LegalLibraryView,
  LegalLibraryDetailView,
  CourtDirectoryView,
  LegalUpdatesView,
} from '@/components/views/LegalDirectoryView';
import { ContactView, CompliancePolicyView } from '@/components/views/ContactAndComplianceView';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  getPublicChambersData,
  getApprovedAdvocateBySlug,
  getApprovedPracticeAreaBySlug,
  getApprovedArticleBySlug,
  getApprovedResourceBySlug,
} from '@/lib/chambers-data';
import { buildPageMetadata } from '@/lib/seo';
import type { Locale } from '@/lib/i18n';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export function getHomeMetadata(locale: Locale): Metadata {
  return buildPageMetadata({
    locale,
    path: '/',
    title:
      locale === 'te'
        ? 'సిఆర్‌కె లా ఛాంబర్స్ | విజయవాడ, ఆంధ్రప్రదేశ్'
        : 'CRK Law Chambers | Vijayawada, Andhra Pradesh',
    description:
      locale === 'te'
        ? 'విజయవాడ, ఆంధ్రప్రదేశ్‌లోని సిఆర్‌కె లా ఛాంబర్స్, న్యాయవాది అర్హతలు, ధృవీకరించబడిన న్యాయ సేవా రంగాలు మరియు సంప్రదింపు వివరాల సమాచారం.'
        : 'Professional information about CRK Law Chambers, advocate qualifications, verified areas of practice and contact details in Vijayawada, Andhra Pradesh.',
  });
}

export async function renderHomePage(locale: Locale) {
  const data = await getPublicChambersData();
  const orgSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'CRK Law Chambers',
    url: SITE_URL,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Vijayawada',
      addressRegion: 'Andhra Pradesh',
      addressCountry: 'IN',
    },
  };
  const webSiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'CRK Law Chambers',
    url: SITE_URL,
    inLanguage: ['en-IN', 'te-IN'],
  };

  return (
    <PublicShell locale={locale} transparentHeader>
      <JsonLd data={orgSchema} />
      <JsonLd data={webSiteSchema} />
      <HomeView locale={locale} {...data} />
    </PublicShell>
  );
}

export async function renderAboutPage(locale: Locale) {
  const { config } = await getPublicChambersData();
  return (
    <PublicShell locale={locale}>
      <AboutView locale={locale} config={config} />
    </PublicShell>
  );
}

export async function renderAdvocatesPage(locale: Locale) {
  const { advocates } = await getPublicChambersData();
  return (
    <PublicShell locale={locale}>
      <AdvocatesListView locale={locale} advocates={advocates} />
    </PublicShell>
  );
}

export async function renderAdvocateDetailPage(locale: Locale, slug: string) {
  const advocate = await getApprovedAdvocateBySlug(slug);
  if (!advocate) notFound();

  const personSchema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: locale === 'te' ? advocate.fullNameTe : advocate.fullNameEn,
    jobTitle: locale === 'te' ? advocate.designationTe : advocate.designationEn,
    worksFor: { '@type': 'Organization', name: 'CRK Law Chambers' },
  };

  return (
    <PublicShell locale={locale}>
      <JsonLd data={personSchema} />
      <AdvocateDetailView locale={locale} advocate={advocate} />
    </PublicShell>
  );
}

export async function renderPracticeAreasPage(locale: Locale) {
  const { practiceAreas } = await getPublicChambersData();
  return (
    <PublicShell locale={locale}>
      <PracticeAreasListView locale={locale} practiceAreas={practiceAreas} />
    </PublicShell>
  );
}

export async function renderPracticeAreaDetailPage(locale: Locale, slug: string) {
  const [area, { practiceAreas }] = await Promise.all([
    getApprovedPracticeAreaBySlug(slug),
    getPublicChambersData(),
  ]);
  if (!area) notFound();

  return (
    <PublicShell locale={locale}>
      <PracticeAreaDetailView locale={locale} area={area} allAreas={practiceAreas} />
    </PublicShell>
  );
}

export async function renderInsightsPage(locale: Locale) {
  const { articles } = await getPublicChambersData();
  return (
    <PublicShell locale={locale}>
      <InsightsIndexView
        locale={locale}
        articles={articles.map((a) => ({
          id: a.id,
          slug: a.slug,
          category: a.category,
          titleEn: a.titleEn,
          titleTe: a.titleTe,
          excerptEn: a.excerptEn,
          excerptTe: a.excerptTe,
          authorNameDisplay: a.authorNameDisplay,
          publishedAt: a.publishedAt ? a.publishedAt.toISOString() : null,
          readingTimeMin: a.readingTimeMin,
          isFeatured: a.isFeatured,
        }))}
      />
    </PublicShell>
  );
}

export async function renderArticleDetailPage(locale: Locale, slug: string) {
  const article = await getApprovedArticleBySlug(slug);
  if (!article) notFound();

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: locale === 'te' ? article.titleTe : article.titleEn,
    author: { '@type': 'Person', name: article.authorNameDisplay },
    datePublished: article.publishedAt?.toISOString(),
    dateModified: article.lastUpdatedAt.toISOString(),
    publisher: { '@type': 'Organization', name: 'CRK Law Chambers' },
  };

  return (
    <PublicShell locale={locale}>
      <JsonLd data={articleSchema} />
      <ArticleDetailView locale={locale} article={article} />
    </PublicShell>
  );
}

export async function renderLegalLibraryPage(locale: Locale) {
  const { resources } = await getPublicChambersData();
  return (
    <PublicShell locale={locale}>
      <LegalLibraryView locale={locale} resources={resources} />
    </PublicShell>
  );
}

export async function renderLegalLibraryDetailPage(locale: Locale, slug: string) {
  const resource = await getApprovedResourceBySlug(slug);
  if (!resource) notFound();
  return (
    <PublicShell locale={locale}>
      <LegalLibraryDetailView locale={locale} resource={resource} />
    </PublicShell>
  );
}

export async function renderCourtDirectoryPage(locale: Locale) {
  return (
    <PublicShell locale={locale}>
      <CourtDirectoryView locale={locale} />
    </PublicShell>
  );
}

export async function renderLegalUpdatesPage(locale: Locale) {
  return (
    <PublicShell locale={locale}>
      <LegalUpdatesView locale={locale} />
    </PublicShell>
  );
}

export async function renderContactPage(locale: Locale) {
  const { config } = await getPublicChambersData();
  return (
    <PublicShell locale={locale}>
      <ContactView locale={locale} config={config} />
    </PublicShell>
  );
}

export async function renderCompliancePage(
  locale: Locale,
  kind: 'disclaimer' | 'privacy' | 'terms'
) {
  const { config } = await getPublicChambersData();
  const disclaimerText =
    locale === 'te' ? config?.disclaimerTe || '' : config?.disclaimerEn || '';
  return (
    <PublicShell locale={locale}>
      <CompliancePolicyView
        locale={locale}
        kind={kind}
        disclaimerText={disclaimerText}
      />
    </PublicShell>
  );
}
