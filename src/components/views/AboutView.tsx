import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import {
  MaskedImageParallax,
  RevealBlock,
  AnimatedDividerRule,
} from '@/components/motion/MotionSystem';
import { dictionary, localePath, type Locale } from '@/lib/i18n';
import type { ChambersConfig } from '@prisma/client';

export function AboutView({
  locale,
  config,
}: {
  locale: Locale;
  config: ChambersConfig | null;
}) {
  const t = dictionary[locale];

  return (
    <div className="bg-white pt-20 text-obsidian">
      {/* Warm Ivory Header Band */}
      <section className="bg-ivory py-20 border-b border-plum/15 text-obsidian">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <Breadcrumbs
            items={[
              { label: t.nav.home, href: localePath(locale, '/') },
              { label: t.nav.chambers, href: localePath(locale, '/about') },
            ]}
          />
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple">
                {locale === 'te' ? config?.brandConceptTe : config?.brandConceptEn}
              </p>
              <h1 className="mt-4 font-serif text-4xl sm:text-6xl lg:text-7xl font-normal tracking-tight text-plum">
                {t.sections.chambersTitle}
              </h1>
            </div>
            <div className="lg:col-span-4">
              <p className="text-sm leading-relaxed text-charcoal">
                {t.location}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Asymmetric Content */}
      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
            <RevealBlock className="lg:col-span-5 space-y-6">
              <h2 className="font-serif text-3xl sm:text-4xl text-plum">
                {locale === 'te'
                  ? 'నియంత్రణ క్రమశిక్షణ మరియు గోప్యత'
                  : 'Procedural Rigour & Regulatory Discipline'}
              </h2>
              <p className="text-base leading-relaxed text-charcoal">
                {locale === 'te'
                  ? 'సిఆర్‌కె లా ఛాంబర్స్ ఆంధ్రప్రదేశ్‌లోని విజయవాడలో స్థాపించబడిన స్వతంత్ర న్యాయ ఛాంబర్స్. చట్టపరమైన ఖచ్చితత్వం, పత్రాల పరిశీలన మరియు నియంత్రణ నియమాలకు కట్టుబడి ఉండటంపై మా పని విధానం ఆధారపడి ఉంటుంది.'
                  : 'CRK Law Chambers is an independent legal chambers situated in Vijayawada, Andhra Pradesh. Work within the chambers is structured around primary statutory interpretation, disciplined pleadings, and strict protection of client privilege.'}
              </p>
              <p className="text-base leading-relaxed text-charcoal">
                {locale === 'te'
                  ? 'భారత బార్ కౌన్సిల్ నియమాల నియమం 36 ప్రకారం, ప్రచారం, పోలికలు లేదా హామీ ప్రకటనలు లేకుండా కేవలం వాస్తవ సమాచారం మాత్రమే ప్రచురించబడుతుంది.'
                  : 'Every public-facing disclosure on this digital platform is governed by a formal compliance approval workflow aligned with Rule 36 of the Bar Council of India Rules.'}
              </p>

              <AnimatedDividerRule className="bg-plum/15 my-4" />
              <div className="space-y-3">
                <p className="text-[11px] uppercase tracking-widecaps text-royalpurple font-semibold">
                  {t.labels.officeAddress}
                </p>
                <p className="text-sm text-obsidian">
                  {locale === 'te' ? config?.officeAddressTe : config?.officeAddressEn}
                </p>
              </div>
            </RevealBlock>

            <RevealBlock className="lg:col-span-7 space-y-8" delay={0.1}>
              <MaskedImageParallax className="relative aspect-[16/10] w-full border border-plum/15">
                <Image
                  src="/images/chamber-conference.jpg"
                  alt="Private legal conference chamber at CRK Law Chambers in Vijayawada"
                  fill
                  sizes="(max-width: 1024px) 95vw, 760px"
                  className="object-cover"
                />
              </MaskedImageParallax>

              <div className="grid grid-cols-1 gap-6 border border-plum/15 bg-ivory p-8 sm:grid-cols-2">
                <div>
                  <p className="text-[11px] uppercase tracking-widecaps text-royalpurple font-semibold">
                    01 · Jurisdiction Focus
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal">
                    {locale === 'te'
                      ? 'విజయవాడలోని జిల్లా మరియు సివిల్/క్రిమినల్ కోర్టులు మరియు అమరావతిలోని ఆంధ్రప్రదేశ్ హైకోర్టు.'
                      : 'District and Subordinate Courts in Vijayawada (NTR District) and the High Court of Andhra Pradesh at Amaravati.'}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-widecaps text-royalpurple font-semibold">
                    02 · Client Confidentiality
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal">
                    {locale === 'te'
                      ? 'క్లయింట్ పత్రాలు మరియు కేసు వివరాలు ప్రత్యేక ఎన్‌క్రిప్టెడ్ ప్రైవేట్ పోర్టల్‌లో భద్రపరచబడతాయి.'
                      : 'All case records, hearing calendars, and privileged filings are isolated within an authenticated private client vault.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-2">
                <Link
                  href={localePath(locale, '/advocates')}
                  className="editorial-link gap-2 text-xs font-semibold uppercase tracking-widecaps text-plum hover:text-royalpurple"
                >
                  <span>{t.nav.advocates}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href={localePath(locale, '/practice-areas')}
                  className="editorial-link gap-2 text-xs font-semibold uppercase tracking-widecaps text-plum hover:text-royalpurple"
                >
                  <span>{t.nav.practiceAreas}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </RevealBlock>
          </div>
        </div>
      </section>
    </div>
  );
}
