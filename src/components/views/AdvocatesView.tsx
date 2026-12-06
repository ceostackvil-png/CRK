import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { dictionary, localePath, type Locale } from '@/lib/i18n';
import type { Advocate } from '@prisma/client';

export function AdvocatesListView({
  locale,
  advocates,
}: {
  locale: Locale;
  advocates: Advocate[];
}) {
  const t = dictionary[locale];

  return (
    <div className="bg-ivory pt-20 text-obsidian min-h-screen">
      <section className="bg-plum py-20 text-ivory">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <Breadcrumbs
            dark
            items={[
              { label: t.nav.home, href: localePath(locale, '/') },
              { label: t.nav.advocates, href: localePath(locale, '/advocates') },
            ]}
          />
          <h1 className="font-serif text-4xl sm:text-6xl font-normal text-ivory">
            {t.sections.advocateTitle}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-lavender/90">
            {locale === 'te'
              ? 'నమోదైన న్యాయవాదుల ధృవీకరించబడిన అర్హతలు మరియు బార్ కౌన్సిల్ వివరాలు.'
              : 'Verified advocate enrolment records, academic qualifications, and Bar Association particulars.'}
          </p>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 space-y-10">
          {advocates.map((adv) => {
            const areas = Array.isArray(adv.verifiedPracticeAreas)
              ? (adv.verifiedPracticeAreas as string[])
              : [];
            return (
              <div
                key={adv.id}
                className="grid grid-cols-1 gap-8 border border-plum/15 bg-white p-6 sm:p-10 lg:grid-cols-12 shadow-sm"
              >
                <div className="lg:col-span-4 space-y-4">
                  <div className="relative aspect-[4/3] w-full overflow-hidden border border-plum/15 bg-warmwhite">
                    <Image
                      src={
                        adv.portraitApproved && adv.portraitUrl
                          ? adv.portraitUrl
                          : '/images/chamber-desk.jpg'
                      }
                      alt={
                        adv.portraitApproved
                          ? locale === 'te'
                            ? adv.fullNameTe
                            : adv.fullNameEn
                          : 'Private advocate legal study desk at CRK Law Chambers'
                      }
                      fill
                      className="object-cover"
                    />
                    <div className="absolute bottom-0 left-0 right-0 bg-ivory/95 px-3.5 py-2 text-[10px] font-medium uppercase tracking-widecaps text-royalpurple border-t border-plum/10">
                      {adv.portraitApproved
                        ? 'Verified Portrait'
                        : 'Chambers Desk · Portrait Pending Approval'}
                    </div>
                  </div>
                  <Link
                    href={localePath(locale, `/advocates/${adv.slug}`)}
                    className="inline-flex w-full items-center justify-between bg-plum px-5 py-3 text-xs font-semibold uppercase tracking-widecaps text-ivory transition-colors hover:bg-royalpurple"
                  >
                    <span>{t.labels.readMore}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

                <div className="lg:col-span-8 divide-y divide-plum/10">
                  {[
                    { label: t.labels.fullName, value: locale === 'te' ? adv.fullNameTe : adv.fullNameEn },
                    { label: t.labels.designation, value: locale === 'te' ? adv.designationTe : adv.designationEn },
                    { label: t.labels.academicQual, value: locale === 'te' ? adv.academicQualificationsTe : adv.academicQualificationsEn },
                    { label: t.labels.profQual, value: locale === 'te' ? adv.professionalQualificationsTe : adv.professionalQualificationsEn },
                    { label: t.labels.enrolmentNo, value: adv.enrolmentNumber },
                    { label: t.labels.enrolmentDate, value: adv.enrolmentDate },
                    { label: t.labels.originalCouncil, value: locale === 'te' ? adv.originalBarCouncilTe : adv.originalBarCouncilEn },
                    { label: t.labels.currentCouncil, value: locale === 'te' ? adv.currentBarCouncilTe : adv.currentBarCouncilEn },
                    { label: t.labels.barAssociation, value: locale === 'te' ? adv.barAssociationTe : adv.barAssociationEn },
                    { label: t.labels.verifiedAreas, value: areas.join(' · ') },
                    { label: t.labels.contactDetails, value: locale === 'te' ? adv.contactInfoTe : adv.contactInfoEn },
                  ]
                    .filter((r) => Boolean(r.value))
                    .map((row) => (
                      <div key={row.label} className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-12">
                        <div className="sm:col-span-4 text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple">
                          {row.label}
                        </div>
                        <div className="sm:col-span-8 text-sm text-obsidian">
                          {row.value}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export function AdvocateDetailView({
  locale,
  advocate,
}: {
  locale: Locale;
  advocate: Advocate;
}) {
  const t = dictionary[locale];
  const areas = Array.isArray(advocate.verifiedPracticeAreas)
    ? (advocate.verifiedPracticeAreas as string[])
    : [];

  return (
    <div className="bg-white pt-20 text-obsidian min-h-screen">
      <section className="bg-ivory py-16 border-b border-plum/15 text-obsidian">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <Breadcrumbs
            items={[
              { label: t.nav.home, href: localePath(locale, '/') },
              { label: t.nav.advocates, href: localePath(locale, '/advocates') },
              {
                label: locale === 'te' ? advocate.fullNameTe : advocate.fullNameEn,
                href: localePath(locale, `/advocates/${advocate.slug}`),
              },
            ]}
          />
          <p className="text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple">
            {locale === 'te' ? advocate.designationTe : advocate.designationEn}
          </p>
          <h1 className="mt-3 font-serif text-4xl sm:text-6xl font-normal text-plum">
            {locale === 'te' ? advocate.fullNameTe : advocate.fullNameEn}
          </h1>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-6">
            <div className="relative aspect-[4/3] w-full overflow-hidden border border-plum/15 bg-warmwhite">
              <Image
                src={
                  advocate.portraitApproved && advocate.portraitUrl
                    ? advocate.portraitUrl
                    : '/images/chamber-desk.jpg'
                }
                alt="CRK Law Chambers study desk"
                fill
                className="object-cover"
              />
            </div>
            <p className="text-base leading-relaxed text-charcoal">
              {locale === 'te' ? advocate.bioSummaryTe : advocate.bioSummaryEn}
            </p>
            <div className="border border-plum/15 bg-ivory p-6 space-y-2">
              <p className="text-[11px] uppercase tracking-widecaps text-royalpurple font-semibold">
                {t.labels.contactDetails}
              </p>
              <p className="text-sm text-obsidian">
                {locale === 'te' ? advocate.contactInfoTe : advocate.contactInfoEn}
              </p>
            </div>
          </div>

          <div className="lg:col-span-8 border border-plum/15 divide-y divide-plum/10">
            {[
              { label: t.labels.academicQual, value: locale === 'te' ? advocate.academicQualificationsTe : advocate.academicQualificationsEn },
              { label: t.labels.profQual, value: locale === 'te' ? advocate.professionalQualificationsTe : advocate.professionalQualificationsEn },
              { label: t.labels.enrolmentNo, value: advocate.enrolmentNumber },
              { label: t.labels.enrolmentDate, value: advocate.enrolmentDate },
              { label: t.labels.originalCouncil, value: locale === 'te' ? advocate.originalBarCouncilTe : advocate.originalBarCouncilEn },
              { label: t.labels.currentCouncil, value: locale === 'te' ? advocate.currentBarCouncilTe : advocate.currentBarCouncilEn },
              { label: t.labels.barAssociation, value: locale === 'te' ? advocate.barAssociationTe : advocate.barAssociationEn },
              { label: t.labels.verifiedAreas, value: areas.join(' · ') },
            ]
              .filter((r) => Boolean(r.value))
              .map((row) => (
                <div key={row.label} className="grid grid-cols-1 gap-2 px-6 py-4 sm:grid-cols-12">
                  <div className="sm:col-span-4 text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple">
                    {row.label}
                  </div>
                  <div className="sm:col-span-8 text-sm text-obsidian">{row.value}</div>
                </div>
              ))}
          </div>
        </div>
      </section>
    </div>
  );
}
