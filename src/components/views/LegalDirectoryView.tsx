import Link from 'next/link';
import { ArrowUpRight, ArrowRight, Scale, Building2 } from 'lucide-react';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { dictionary, localePath, type Locale } from '@/lib/i18n';
import type { LegalResource } from '@prisma/client';

export function LegalLibraryView({
  locale,
  resources,
}: {
  locale: Locale;
  resources: LegalResource[];
}) {
  const t = dictionary[locale];

  return (
    <div className="bg-warmwhite pt-20 text-obsidian min-h-screen">
      <section className="bg-ivory py-20 border-b border-plum/15">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <Breadcrumbs
            items={[
              { label: t.nav.home, href: localePath(locale, '/') },
              { label: t.nav.legalLibrary, href: localePath(locale, '/legal-library') },
            ]}
          />
          <h1 className="font-serif text-4xl sm:text-6xl font-normal text-plum">
            {t.sections.resourcesTitle}
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-charcoal">
            {t.sections.resourcesDisclaimer}
          </p>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {resources.map((res) => (
            <div
              key={res.id}
              className="flex flex-col justify-between border border-plum/15 bg-white p-8"
            >
              <div>
                <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-widecaps text-royalpurple">
                  <span className="bg-lavender/50 px-2.5 py-1 text-plum">{res.category}</span>
                  <span>{t.labels.externalLink}</span>
                </div>
                <h2 className="mt-4 font-serif text-3xl text-plum">
                  {locale === 'te' ? res.titleTe : res.titleEn}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-charcoal">
                  {locale === 'te' ? res.descriptionTe : res.descriptionEn}
                </p>
              </div>
              <div className="mt-8 flex items-center justify-between border-t border-plum/10 pt-5">
                <Link
                  href={localePath(locale, `/legal-library/${res.slug}`)}
                  className="text-xs font-semibold uppercase tracking-widecaps text-plum hover:text-royalpurple"
                >
                  {t.labels.readMore} →
                </Link>
                {res.externalUrl && (
                  <a
                    href={res.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-plum px-4 py-2 text-xs uppercase tracking-widecaps text-ivory hover:bg-royalpurple"
                  >
                    <span>Open Official Site</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function LegalLibraryDetailView({
  locale,
  resource,
}: {
  locale: Locale;
  resource: LegalResource;
}) {
  const t = dictionary[locale];
  return (
    <div className="bg-white pt-20 text-obsidian min-h-screen">
      <section className="bg-ivory py-20 border-b border-plum/15">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-8">
          <Breadcrumbs
            items={[
              { label: t.nav.home, href: localePath(locale, '/') },
              { label: t.nav.legalLibrary, href: localePath(locale, '/legal-library') },
              {
                label: locale === 'te' ? resource.titleTe : resource.titleEn,
                href: localePath(locale, `/legal-library/${resource.slug}`),
              },
            ]}
          />
          <p className="text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple">
            {t.labels.externalLink} · {resource.category}
          </p>
          <h1 className="mt-3 font-serif text-4xl sm:text-6xl font-normal text-plum">
            {locale === 'te' ? resource.titleTe : resource.titleEn}
          </h1>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-8 space-y-8">
          <p className="text-lg leading-relaxed text-charcoal">
            {locale === 'te' ? resource.descriptionTe : resource.descriptionEn}
          </p>
          <div className="border border-plum/15 bg-ivory p-6 text-xs leading-relaxed text-charcoal">
            {t.sections.resourcesDisclaimer}
          </div>
          {resource.externalUrl && (
            <a
              href={resource.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 bg-plum px-8 py-4 text-xs font-semibold uppercase tracking-widecaps text-ivory hover:bg-royalpurple"
            >
              <span>Proceed to Official Portal ({resource.externalUrl})</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          )}
        </div>
      </section>
    </div>
  );
}

const VIJAYAWADA_COURTS = [
  {
    nameEn: 'High Court of Andhra Pradesh',
    nameTe: 'ఆంధ్రప్రదేశ్ ఉన్నత న్యాయస్థానం',
    location: 'Nelapadu, Amaravati, Guntur District, Andhra Pradesh',
    jurisdictionEn: 'Constitutional Writs (Art. 226), Civil & Criminal Appeals, Revisions',
    portal: 'https://aphc.gov.in/',
  },
  {
    nameEn: 'Principal District & Sessions Court, NTR District (Vijayawada)',
    nameTe: 'ప్రధాన జిల్లా మరియు సెషన్స్ కోర్టు, ఎన్టీఆర్ జిల్లా (విజయవాడ)',
    location: 'District Court Complex, Governorpet / Vijayawada, Andhra Pradesh',
    jurisdictionEn: 'Sessions Trials, Civil Appeals, Motor Accident Claims, Commercial Disputes',
    portal: 'https://services.ecourts.gov.in/',
  },
  {
    nameEn: 'Principal Senior Civil Judge & Junior Civil Judge Courts, Vijayawada',
    nameTe: 'ప్రిన్సిపల్ సీనియర్ మరియు జూనియర్ సివిల్ జడ్జి కోర్టులు, విజయవాడ',
    location: 'Vijayawada Court Complex, Vijayawada, Andhra Pradesh',
    jurisdictionEn: 'Original Civil Suits, Injunctions, Execution Petitions, Summary Suits',
    portal: 'https://services.ecourts.gov.in/',
  },
  {
    nameEn: 'Family Court & Additional Family Court, Vijayawada',
    nameTe: 'కుటుంబ న్యాయస్థానం, విజయవాడ',
    location: 'Vijayawada, NTR District, Andhra Pradesh',
    jurisdictionEn: 'Matrimonial Proceedings, Custody, Maintenance under Family Courts Act, 1984',
    portal: 'https://services.ecourts.gov.in/',
  },
  {
    nameEn: 'Chief Metropolitan Magistrate & Judicial Magistrate Courts, Vijayawada',
    nameTe: 'చీఫ్ మెట్రోపాలిటన్ మెజిస్ట్రేట్ కోర్టులు, విజయవాడ',
    location: 'Vijayawada, Andhra Pradesh',
    jurisdictionEn: 'Criminal Cognizance, Bail Applications, Section 138 NI Act Matters',
    portal: 'https://services.ecourts.gov.in/',
  },
  {
    nameEn: 'District Consumer Disputes Redressal Commission, Vijayawada',
    nameTe: 'జిల్లా వినియోగదారుల వివాదాల పరిష్కార కమిషన్, విజయవాడ',
    location: 'Vijayawada, Andhra Pradesh',
    jurisdictionEn: 'Consumer Complaints under the Consumer Protection Act, 2019',
    portal: 'https://e-jagriti.gov.in/',
  },
];

export function CourtDirectoryView({ locale }: { locale: Locale }) {
  const t = dictionary[locale];
  return (
    <div className="bg-white pt-20 text-obsidian min-h-screen">
      <section className="bg-plum py-20 text-ivory">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <Breadcrumbs
            dark
            items={[
              { label: t.nav.home, href: localePath(locale, '/') },
              { label: t.nav.courtDirectory, href: localePath(locale, '/court-directory') },
            ]}
          />
          <h1 className="font-serif text-4xl sm:text-6xl font-normal text-ivory">
            {locale === 'te'
              ? 'విజయవాడ మరియు ఆంధ్రప్రదేశ్ న్యాయస్థానాల డైరెక్టరీ'
              : 'Vijayawada & Andhra Pradesh Court Directory'}
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-lavender/90">
            {t.sections.resourcesDisclaimer}
          </p>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 divide-y divide-plum/15 border-y border-plum/15">
          {VIJAYAWADA_COURTS.map((court) => (
            <div
              key={court.nameEn}
              className="grid grid-cols-1 gap-6 py-8 lg:grid-cols-12 lg:items-center"
            >
              <div className="lg:col-span-5">
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple">
                  <Building2 className="h-3.5 w-3.5" />
                  <span>Andhra Pradesh Judiciary</span>
                </div>
                <h2 className="mt-2 font-serif text-2xl sm:text-3xl text-plum">
                  {locale === 'te' ? court.nameTe : court.nameEn}
                </h2>
              </div>
              <div className="lg:col-span-5 space-y-1 text-sm text-charcoal">
                <p className="font-medium text-obsidian">{court.location}</p>
                <p>{court.jurisdictionEn}</p>
              </div>
              <div className="lg:col-span-2 lg:text-right">
                <a
                  href={court.portal}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-plum px-4 py-2.5 text-xs uppercase tracking-widecaps text-plum hover:bg-plum hover:text-ivory"
                >
                  <span>eCourts</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function LegalUpdatesView({ locale }: { locale: Locale }) {
  const t = dictionary[locale];
  const statutoryUpdates = [
    {
      date: '2024-07-01',
      titleEn: 'Commencement of Bharatiya Nyaya Sanhita, BNSS & Bharatiya Sakshya Adhiniyam',
      titleTe: 'భారతీయ న్యాయ సంహిత, బిఎన్ఎస్ఎస్ మరియు భారతీయ సాక్ష్య అధినియం అమలు',
      source: 'Ministry of Law and Justice, Government of India',
      url: 'https://www.indiacode.nic.in/',
    },
    {
      date: 'Ongoing',
      titleEn: 'High Court of Andhra Pradesh — Daily Cause Lists & Case Status Notifications',
      titleTe: 'ఆంధ్రప్రదేశ్ హైకోర్టు — రోజువారీ కారణాల జాబితా మరియు కేసు స్థితి ప్రకటనలు',
      source: 'High Court of Andhra Pradesh',
      url: 'https://aphc.gov.in/',
    },
    {
      date: 'Ongoing',
      titleEn: 'Supreme Court Reports (e-SCR) — Official Digital Judgment Archive',
      titleTe: 'సుప్రీంకోర్టు నివేదికలు (e-SCR) — అధికారిక డిజిటల్ తీర్పుల ఆర్కైవ్',
      source: 'Supreme Court of India',
      url: 'https://www.sci.gov.in/',
    },
  ];

  return (
    <div className="bg-ivory pt-20 text-obsidian min-h-screen">
      <section className="bg-white py-20 border-b border-plum/15">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <Breadcrumbs
            items={[
              { label: t.nav.home, href: localePath(locale, '/') },
              { label: t.nav.legalUpdates, href: localePath(locale, '/legal-updates') },
            ]}
          />
          <h1 className="font-serif text-4xl sm:text-6xl font-normal text-plum">
            {t.nav.legalUpdates}
          </h1>
          <p className="mt-4 max-w-2xl text-sm text-charcoal">
            {t.labels.educationalOnly}
          </p>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 space-y-6">
          {statutoryUpdates.map((item) => (
            <div
              key={item.titleEn}
              className="flex flex-col justify-between gap-4 border border-plum/15 bg-white p-8 md:flex-row md:items-center"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple">
                  <Scale className="h-3.5 w-3.5" />
                  <span>{item.date} · {item.source}</span>
                </div>
                <h2 className="font-serif text-2xl text-plum">
                  {locale === 'te' ? item.titleTe : item.titleEn}
                </h2>
              </div>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-2 border border-plum px-5 py-3 text-xs uppercase tracking-widecaps text-plum hover:bg-plum hover:text-ivory"
              >
                <span>{t.labels.externalLink}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          ))}

          <div className="pt-4">
            <Link
              href={localePath(locale, '/insights')}
              className="editorial-link gap-2 text-xs font-semibold uppercase tracking-widecaps text-plum hover:text-royalpurple"
            >
              <span>{t.nav.insights}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
