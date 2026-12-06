import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight, Lock, MapPin, Phone, Mail, Clock, BookOpen } from 'lucide-react';
import { HeroCinematic } from './HeroCinematic';
import { PracticeDirectoryInteractive } from './PracticeDirectoryInteractive';
import {
  RevealBlock,
  MaskedImageParallax,
  AnimatedDividerRule,
} from '@/components/motion/MotionSystem';
import { dictionary, localePath, type Locale } from '@/lib/i18n';
import type {
  Advocate,
  ChambersConfig,
  LegalArticle,
  LegalResource,
  PracticeArea,
} from '@prisma/client';

interface HomeViewProps {
  locale: Locale;
  config: ChambersConfig | null;
  advocates: Advocate[];
  practiceAreas: PracticeArea[];
  articles: LegalArticle[];
  resources: LegalResource[];
}

export function HomeView({
  locale,
  config,
  advocates,
  practiceAreas,
  articles,
  resources,
}: HomeViewProps) {
  const t = dictionary[locale];
  const primaryAdvocate = advocates[0] || null;
  const verifiedPracticeList = Array.isArray(primaryAdvocate?.verifiedPracticeAreas)
    ? (primaryAdvocate.verifiedPracticeAreas as string[])
    : [];

  return (
    <>
      {/* SECTION 01 — Editorial Hero (Ivory White #F8F7F4) */}
      <HeroCinematic locale={locale} />

      {/* SECTION 02 — The Chambers (Pure White #FFFFFF) */}
      <section className="bg-white py-24 sm:py-32 text-obsidian">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <AnimatedDividerRule className="bg-plum/15 mb-12" />
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <RevealBlock className="lg:col-span-4 space-y-4">
              <div className="flex items-baseline gap-4">
                <span className="font-serif text-6xl sm:text-7xl font-light text-royalpurple">
                  {t.sections.chambersNum}
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-widecaps text-charcoal">
                  {t.sections.chambersEyebrow}
                </span>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-plum">
                {t.sections.chambersTitle}
              </h2>
            </RevealBlock>

            <RevealBlock className="lg:col-span-8 space-y-10" delay={0.08}>
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                <p className="text-base leading-relaxed text-charcoal">
                  {locale === 'te'
                    ? 'సిఆర్‌కె లా ఛాంబర్స్ ఆంధ్రప్రదేశ్‌లోని విజయవాడలో స్థాపించబడిన స్వతంత్ర న్యాయ ఛాంబర్స్. చట్టపరమైన ఖచ్చితత్వం, పత్రాల పరిశీలన మరియు నియంత్రణ నియమాలకు కట్టుబడి ఉండటంపై మా పని విధానం ఆధారపడి ఉంటుంది.'
                    : 'CRK Law Chambers operates from Vijayawada, Andhra Pradesh, structured around disciplined statutory research, procedural clarity, and strict professional confidentiality.'}
                </p>
                <p className="text-base leading-relaxed text-charcoal">
                  {locale === 'te'
                    ? 'భారత బార్ కౌన్సిల్ నియమం 36 ప్రకారం, ఈ వెబ్‌సైట్‌లో నమోదైన న్యాయవాదుల ధృవీకరించబడిన విద్యార్హతలు, నమోదు వివరాలు మరియు ప్రాతినిధ్య విభాగాలు మాత్రమే ప్రదర్శించబడతాయి.'
                    : 'In accordance with Rule 36 of the Bar Council of India Rules, public disclosures are confined strictly to verified enrolment particulars, academic qualifications, and factual practice scope.'}
                </p>
              </div>

              <MaskedImageParallax className="relative aspect-[16/9] w-full border border-plum/15 bg-warmwhite">
                <Image
                  src="/images/chamber-conference.jpg"
                  alt="Private legal conference chamber with dark walnut table, statutory volumes, and natural daylight at CRK Law Chambers"
                  fill
                  sizes="(max-width: 1024px) 95vw, 860px"
                  className="object-cover"
                />
              </MaskedImageParallax>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-plum/10 pt-6">
                <span className="text-xs font-medium uppercase tracking-widecaps text-royalpurple">
                  {locale === 'te'
                    ? config?.brandConceptTe || t.concept
                    : config?.brandConceptEn || t.concept}
                </span>
                <Link
                  href={localePath(locale, '/about')}
                  className="editorial-link gap-2 text-xs font-semibold uppercase tracking-widecaps text-plum hover:text-royalpurple"
                >
                  <span>{t.hero.ctaChambers}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* SECTION 03 — Areas of Practice (Deep Royal Plum #21152F) */}
      <section className="bg-plum py-24 sm:py-32 text-ivory">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <AnimatedDividerRule className="bg-ivory/15 mb-12" />
          <div className="mb-14 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-6">
              <div className="flex items-baseline gap-4">
                <span className="font-serif text-6xl sm:text-7xl font-light text-lavender">
                  {t.sections.practiceNum}
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-widecaps text-lavender">
                  {t.sections.practiceEyebrow}
                </span>
              </div>
              <h2 className="mt-3 font-serif text-3xl sm:text-5xl font-normal tracking-tight text-ivory">
                {t.sections.practiceTitle}
              </h2>
            </div>
            <div className="lg:col-span-6 lg:text-right">
              <p className="text-xs leading-relaxed text-lavender/85 lg:ml-auto lg:max-w-md">
                {t.sections.practiceNote}
              </p>
              <Link
                href={localePath(locale, '/practice-areas')}
                className="mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widecaps text-ivory hover:text-lavender"
              >
                <span>{t.labels.viewAll}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <PracticeDirectoryInteractive
            locale={locale}
            areas={practiceAreas.map((a) => ({
              id: a.id,
              slug: a.slug,
              code: a.code,
              titleEn: a.titleEn,
              titleTe: a.titleTe,
              summaryEn: a.summaryEn,
              summaryTe: a.summaryTe,
              imageUrl: a.imageUrl,
            }))}
          />
        </div>
      </section>

      {/* SECTION 04 — Advocate Profile (Warm Ivory #F8F7F4) */}
      <section className="bg-ivory py-24 sm:py-32 text-obsidian">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <AnimatedDividerRule className="bg-plum/15 mb-12" />
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <RevealBlock className="lg:col-span-4 space-y-6">
              <div className="flex items-baseline gap-4">
                <span className="font-serif text-6xl sm:text-7xl font-light text-royalpurple">
                  {t.sections.advocateNum}
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-widecaps text-charcoal">
                  {t.sections.advocateEyebrow}
                </span>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-plum">
                {t.sections.advocateTitle}
              </h2>

              <div className="relative aspect-[4/3] w-full overflow-hidden border border-plum/15 bg-warmwhite">
                <Image
                  src={
                    primaryAdvocate?.portraitApproved && primaryAdvocate.portraitUrl
                      ? primaryAdvocate.portraitUrl
                      : '/images/chamber-desk.jpg'
                  }
                  alt={
                    primaryAdvocate?.portraitApproved
                      ? locale === 'te'
                        ? primaryAdvocate.fullNameTe
                        : primaryAdvocate.fullNameEn
                      : 'Private advocate legal study desk at CRK Law Chambers, Vijayawada'
                  }
                  fill
                  sizes="(max-width: 1024px) 95vw, 380px"
                  className="object-cover"
                />
                <div className="absolute bottom-0 left-0 right-0 bg-ivory/95 px-4 py-2 text-[10px] font-medium uppercase tracking-widecaps text-royalpurple border-t border-plum/10">
                  {primaryAdvocate?.portraitApproved
                    ? 'Verified Chambers Portrait'
                    : 'Chambers Study · Portrait Pending Approval'}
                </div>
              </div>

              <p className="text-sm leading-relaxed text-charcoal">
                {locale === 'te'
                  ? primaryAdvocate?.bioSummaryTe
                  : primaryAdvocate?.bioSummaryEn}
              </p>
              <Link
                href={localePath(locale, '/advocates')}
                className="editorial-link gap-2 text-xs font-semibold uppercase tracking-widecaps text-plum hover:text-royalpurple"
              >
                <span>{t.nav.advocates}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </RevealBlock>

            <RevealBlock className="lg:col-span-8" delay={0.08}>
              {primaryAdvocate ? (
                <div className="border border-plum/15 bg-white shadow-sm">
                  <div className="divide-y divide-plum/10">
                    {[
                      {
                        label: t.labels.fullName,
                        value:
                          locale === 'te'
                            ? primaryAdvocate.fullNameTe
                            : primaryAdvocate.fullNameEn,
                      },
                      {
                        label: t.labels.designation,
                        value:
                          locale === 'te'
                            ? primaryAdvocate.designationTe
                            : primaryAdvocate.designationEn,
                      },
                      {
                        label: t.labels.academicQual,
                        value:
                          locale === 'te'
                            ? primaryAdvocate.academicQualificationsTe
                            : primaryAdvocate.academicQualificationsEn,
                      },
                      {
                        label: t.labels.profQual,
                        value:
                          locale === 'te'
                            ? primaryAdvocate.professionalQualificationsTe
                            : primaryAdvocate.professionalQualificationsEn,
                      },
                      {
                        label: t.labels.enrolmentNo,
                        value: primaryAdvocate.enrolmentNumber,
                      },
                      {
                        label: t.labels.enrolmentDate,
                        value: primaryAdvocate.enrolmentDate,
                      },
                      {
                        label: t.labels.originalCouncil,
                        value:
                          locale === 'te'
                            ? primaryAdvocate.originalBarCouncilTe
                            : primaryAdvocate.originalBarCouncilEn,
                      },
                      {
                        label: t.labels.currentCouncil,
                        value:
                          locale === 'te'
                            ? primaryAdvocate.currentBarCouncilTe
                            : primaryAdvocate.currentBarCouncilEn,
                      },
                      {
                        label: t.labels.barAssociation,
                        value:
                          locale === 'te'
                            ? primaryAdvocate.barAssociationTe
                            : primaryAdvocate.barAssociationEn,
                      },
                      {
                        label: t.labels.verifiedAreas,
                        value: verifiedPracticeList.join(' · '),
                      },
                      {
                        label: t.labels.contactDetails,
                        value:
                          locale === 'te'
                            ? primaryAdvocate.contactInfoTe
                            : primaryAdvocate.contactInfoEn,
                      },
                    ]
                      .filter((row) => Boolean(row.value))
                      .map((row) => (
                        <div
                          key={row.label}
                          className="grid grid-cols-1 gap-2 px-6 py-4 sm:grid-cols-12 sm:items-baseline"
                        >
                          <div className="sm:col-span-4 text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple">
                            {row.label}
                          </div>
                          <div className="sm:col-span-8 text-sm font-medium text-obsidian">
                            {row.value}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              ) : (
                <div className="border border-plum/15 bg-white p-8 text-sm text-charcoal">
                  Advocate profile particulars are pending compliance verification.
                </div>
              )}
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* SECTION 05 — Legal Insights: CRK Legal Journal (Pure White #FFFFFF) */}
      <section className="bg-white py-24 sm:py-32 text-obsidian">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <AnimatedDividerRule className="bg-plum/15 mb-12" />
          <div className="flex flex-col justify-between gap-6 pb-10 md:flex-row md:items-end">
            <div>
              <div className="flex items-baseline gap-4">
                <span className="font-serif text-6xl sm:text-7xl font-light text-royalpurple">
                  {t.sections.insightsNum}
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-widecaps text-charcoal">
                  {t.sections.insightsEyebrow}
                </span>
              </div>
              <h2 className="mt-3 font-serif text-3xl sm:text-5xl font-normal tracking-tight text-plum">
                {t.sections.insightsTitle}
              </h2>
            </div>

            <Link
              href={localePath(locale, '/insights')}
              className="editorial-link gap-2 text-xs font-semibold uppercase tracking-widecaps text-plum hover:text-royalpurple"
            >
              <span>{t.nav.insights}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {articles.length > 0 ? (
            <div className="grid grid-cols-1 gap-8 border-t border-plum/15 pt-10 md:grid-cols-3">
              {articles.slice(0, 3).map((article) => (
                <article
                  key={article.id}
                  className="flex flex-col justify-between border-b border-plum/10 pb-8 md:border-b-0 md:border-r md:pr-8 last:border-r-0"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple">
                      <span>{article.category}</span>
                      <span>{article.readingTimeMin} min</span>
                    </div>
                    <h3 className="mt-4 font-serif text-2xl font-medium leading-snug text-plum">
                      <Link
                        href={localePath(locale, `/insights/${article.slug}`)}
                        className="hover:text-royalpurple transition-colors"
                      >
                        {locale === 'te' ? article.titleTe : article.titleEn}
                      </Link>
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-charcoal">
                      {locale === 'te' ? article.excerptTe : article.excerptEn}
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-plum/10 text-xs text-charcoal/80">
                    {article.authorNameDisplay}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 border border-plum/15 bg-ivory p-8 sm:p-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-4 relative aspect-[4/3] w-full overflow-hidden border border-plum/15">
                <Image
                  src="/images/chamber-courtyard.jpg"
                  alt="Warm sandstone and teak entrance veranda of CRK Law Chambers in Vijayawada"
                  fill
                  sizes="(max-width: 1024px) 95vw, 380px"
                  className="object-cover"
                />
              </div>
              <div className="lg:col-span-8 space-y-4">
                <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple">
                  <BookOpen className="h-4 w-4" />
                  <span>CRK Legal Journal — Editorial Review Workflow</span>
                </div>
                <h3 className="font-serif text-2xl sm:text-3xl text-plum">
                  {locale === 'te'
                    ? '15 విద్యాపరమైన న్యాయ మార్గదర్శకాలు సమీక్షలో ఉన్నాయి'
                    : 'Fifteen Educational Legal Resources Prepared for Compliance Review'}
                </h3>
                <p className="text-sm leading-relaxed text-charcoal">
                  {t.labels.noPublishedArticles}
                </p>
                <Link
                  href={localePath(locale, '/insights')}
                  className="inline-flex min-h-[46px] items-center gap-3 border border-plum bg-white px-6 py-3 text-xs font-semibold uppercase tracking-widecaps text-plum transition-colors hover:bg-plum hover:text-ivory"
                >
                  <span>{locale === 'te' ? 'జర్నల్ విభాగం చూడండి' : 'Visit Journal Masthead'}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 06 — Official Legal Resources (Warm Off-White / Soft Lavender Accent #F0EDE8) */}
      <section className="bg-warmwhite py-24 sm:py-32 text-obsidian">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <AnimatedDividerRule className="bg-plum/15 mb-12" />
          <div className="grid grid-cols-1 gap-8 pb-12 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-6">
              <div className="flex items-baseline gap-4">
                <span className="font-serif text-6xl sm:text-7xl font-light text-royalpurple">
                  {t.sections.resourcesNum}
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple">
                  {t.sections.resourcesEyebrow}
                </span>
              </div>
              <h2 className="mt-3 font-serif text-3xl sm:text-5xl font-normal tracking-tight text-plum">
                {t.sections.resourcesTitle}
              </h2>
            </div>
            <div className="lg:col-span-6">
              <p className="text-xs leading-relaxed text-charcoal">
                {t.sections.resourcesDisclaimer}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 border border-plum/15 bg-white md:grid-cols-2">
            {resources.map((res, idx) => (
              <a
                key={res.id}
                href={res.externalUrl || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className={`group flex flex-col justify-between border-plum/15 p-6 sm:p-8 transition-colors hover:bg-lavender/20 ${
                  idx % 2 === 0 ? 'md:border-r' : ''
                } ${idx < resources.length - 1 ? 'border-b md:border-b-0' : ''} ${
                  idx < resources.length - 2 ? 'md:border-b' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-widecaps text-royalpurple">
                    <span className="bg-lavender/50 px-2.5 py-1 text-plum">
                      {t.labels.externalLink}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-royalpurple transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                  <h3 className="mt-4 font-serif text-2xl font-normal text-plum group-hover:text-royalpurple transition-colors">
                    {locale === 'te' ? res.titleTe : res.titleEn}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-charcoal">
                    {locale === 'te' ? res.descriptionTe : res.descriptionEn}
                  </p>
                </div>
              </a>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-8">
            <Link
              href={localePath(locale, '/legal-library')}
              className="editorial-link gap-2 text-xs font-semibold uppercase tracking-widecaps text-plum hover:text-royalpurple"
            >
              <span>{t.nav.legalLibrary}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href={localePath(locale, '/court-directory')}
              className="editorial-link gap-2 text-xs font-semibold uppercase tracking-widecaps text-charcoal hover:text-royalpurple"
            >
              <span>{t.nav.courtDirectory}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 07 — Private Client Access (Obsidian Black #101014 with Lavender & Purple) */}
      <section className="border-y border-plum/20 bg-obsidian py-24 text-ivory">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-4">
              <div className="flex items-baseline gap-4">
                <span className="font-serif text-5xl sm:text-6xl font-light text-lavender">
                  {t.sections.clientNum}
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-widecaps text-lavender">
                  {t.sections.clientEyebrow}
                </span>
              </div>
              <h2 className="font-serif text-3xl sm:text-5xl font-normal text-ivory">
                {t.sections.clientTitle}
              </h2>
              <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-ivory/75">
                {t.sections.clientDesc}
              </p>
            </div>
            <div className="lg:col-span-4 lg:text-right">
              <Link
                href="/client/login"
                className="inline-flex min-h-[52px] items-center gap-3 bg-royalpurple px-8 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-plum hover:border hover:border-lavender"
              >
                <Lock className="h-4 w-4 text-lavender" />
                <span>{t.sections.clientButton}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 08 — Contact Information (Warm Ivory #F8F7F4) */}
      <section className="bg-ivory py-24 sm:py-32 text-obsidian">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <AnimatedDividerRule className="bg-plum/15 mb-12" />
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-baseline gap-4">
                <span className="font-serif text-6xl sm:text-7xl font-light text-royalpurple">
                  {t.sections.contactNum}
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-widecaps text-charcoal">
                  {t.sections.contactEyebrow}
                </span>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-plum">
                {t.sections.contactTitle}
              </h2>
              <Link
                href={localePath(locale, '/contact')}
                className="editorial-link inline-flex gap-2 pt-2 text-xs font-semibold uppercase tracking-widecaps text-plum hover:text-royalpurple"
              >
                <span>{t.nav.contact}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 gap-6 sm:grid-cols-2 border border-plum/15 p-6 sm:p-10 bg-white shadow-sm">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{t.labels.officeAddress}</span>
                </div>
                <p className="text-sm leading-relaxed text-obsidian">
                  {locale === 'te' ? config?.officeAddressTe : config?.officeAddressEn}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{t.labels.officeHours}</span>
                </div>
                <p className="text-sm leading-relaxed text-obsidian">
                  {locale === 'te' ? config?.officeHoursTe : config?.officeHoursEn}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple">
                  <Phone className="h-3.5 w-3.5" />
                  <span>{t.labels.telephone}</span>
                </div>
                <p className="text-sm font-medium text-obsidian">
                  {config?.telephone}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple">
                  <Mail className="h-3.5 w-3.5" />
                  <span>{t.labels.email}</span>
                </div>
                <p className="text-sm font-medium text-obsidian">
                  {config?.email}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
