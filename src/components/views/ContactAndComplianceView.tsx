import { MapPin, Phone, Mail, Clock, ShieldCheck } from 'lucide-react';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { dictionary, localePath, type Locale } from '@/lib/i18n';
import type { ChambersConfig } from '@prisma/client';

export function ContactView({
  locale,
  config,
}: {
  locale: Locale;
  config: ChambersConfig | null;
}) {
  const t = dictionary[locale];

  return (
    <div className="bg-white pt-20 text-obsidian min-h-screen">
      <section className="bg-ivory py-20 border-b border-plum/15">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <Breadcrumbs
            items={[
              { label: t.nav.home, href: localePath(locale, '/') },
              { label: t.nav.contact, href: localePath(locale, '/contact') },
            ]}
          />
          <h1 className="font-serif text-4xl sm:text-6xl font-normal text-plum">
            {t.sections.contactTitle}
          </h1>
          <p className="mt-4 max-w-2xl text-sm text-charcoal">
            {t.disclaimer.footerNotice}
          </p>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7 grid grid-cols-1 gap-6 sm:grid-cols-2 border border-plum/15 bg-ivory p-8 sm:p-10">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple">
                <MapPin className="h-4 w-4" />
                <span>{t.labels.officeAddress}</span>
              </div>
              <p className="text-sm leading-relaxed text-obsidian">
                {locale === 'te' ? config?.officeAddressTe : config?.officeAddressEn}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple">
                <Clock className="h-4 w-4" />
                <span>{t.labels.officeHours}</span>
              </div>
              <p className="text-sm leading-relaxed text-obsidian">
                {locale === 'te' ? config?.officeHoursTe : config?.officeHoursEn}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple">
                <Phone className="h-4 w-4" />
                <span>{t.labels.telephone}</span>
              </div>
              <p className="text-sm font-medium text-obsidian">{config?.telephone}</p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple">
                <Mail className="h-4 w-4" />
                <span>{t.labels.email}</span>
              </div>
              <p className="text-sm font-medium text-obsidian">{config?.email}</p>
            </div>
          </div>

          <div className="lg:col-span-5 border border-plum/15 bg-white p-8 space-y-4">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple">
              <ShieldCheck className="h-4 w-4" />
              <span>Location Map & Correspondence Policy</span>
            </div>
            {config?.mapApproved && config.mapEmbedUrl ? (
              <iframe
                title="CRK Law Chambers Location Map"
                src={config.mapEmbedUrl}
                className="h-64 w-full border border-plum/15"
                loading="lazy"
              />
            ) : (
              <div className="flex h-56 items-center justify-center border border-plum/15 bg-ivory p-6 text-center text-xs leading-relaxed text-charcoal">
                {locale === 'te'
                  ? 'కార్యాలయ మ్యాప్ ప్రచురణ నియంత్రణ ఆమోదం తర్వాత ప్రారంభించబడుతుంది.'
                  : 'Office location map display is configurable in Chambers Administration and remains disabled until compliance approval.'}
              </div>
            )}
            <p className="text-xs leading-relaxed text-charcoal">
              {locale === 'te'
                ? 'దయచేసి ముందస్తు అనుమతి లేకుండా గోప్యమైన కేసు పత్రాలను ఇమెయిల్ ద్వారా పంపవద్దు. నమోదైన క్లయింట్లు సురక్షిత క్లయింట్ పోర్టల్‌ను ఉపయోగించాలి.'
                : 'Do not transmit confidential case papers by unencrypted email prior to formal engagement. Existing clients should upload records exclusively through the Private Client Portal.'}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export function CompliancePolicyView({
  locale,
  kind,
  disclaimerText,
}: {
  locale: Locale;
  kind: 'disclaimer' | 'privacy' | 'terms';
  disclaimerText: string;
}) {
  const t = dictionary[locale];

  const titles = {
    disclaimer: t.labels.websiteDisclaimer,
    privacy: t.labels.privacyPolicy,
    terms: t.labels.termsOfUse,
  };

  return (
    <div className="bg-white pt-20 text-obsidian min-h-screen">
      <section className="bg-ivory py-16 border-b border-plum/15">
        <div className="mx-auto max-w-[1040px] px-4 sm:px-8">
          <Breadcrumbs
            items={[
              { label: t.nav.home, href: localePath(locale, '/') },
              {
                label: titles[kind],
                href: localePath(
                  locale,
                  kind === 'privacy' ? '/privacy-policy' : `/${kind}`
                ),
              },
            ]}
          />
          <h1 className="font-serif text-4xl sm:text-5xl font-normal text-plum">
            {titles[kind]}
          </h1>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-[1040px] px-4 sm:px-8 space-y-6 text-base leading-relaxed text-charcoal">
          {kind === 'disclaimer' && (
            <>
              <p>{disclaimerText}</p>
              <p>
                {locale === 'te'
                  ? 'భారత బార్ కౌన్సిల్ నియమావళి (నియమం 36) ప్రకారం, న్యాయవాదులు ప్రత్యక్షంగా లేదా పరోక్షంగా ప్రచారం చేయడం లేదా క్లయింట్లను ఆకర్షించడం నిషేధించబడింది. ఈ వెబ్‌సైట్ సమాచార ప్రయోజనాల కోసం మాత్రమే.'
                  : 'Pursuant to Rule 36 of the Bar Council of India Rules, advocates in India are prohibited from soliciting work or advertising. All materials herein are informational particulars accessed voluntarily by the visitor.'}
              </p>
            </>
          )}

          {kind === 'privacy' && (
            <>
              <p>
                {locale === 'te'
                  ? 'సిఆర్‌కె లా ఛాంబర్స్ మీ గోప్యతను మరియు క్లయింట్ సమాచార భద్రతను అత్యంత ప్రాధాన్యతగా పరిగణిస్తుంది. పబ్లిక్ పేజీలు ఎటువంటి ప్రకటన ట్రాకర్లను ఉపయోగించవు.'
                  : 'CRK Law Chambers treats visitor and client confidentiality as foundational. Public informational pages do not employ third-party advertising trackers.'}
              </p>
              <p>
                {locale === 'te'
                  ? 'ప్రైవేట్ క్లయింట్ పోర్టల్‌లో లాగిన్ సెషన్లు, ఆడిట్ లాగ్‌లు మరియు పత్రాలు ఎన్‌క్రిప్ట్ చేయబడిన నిల్వలో భద్రపరచబడతాయి.'
                  : 'Authenticated Client Portal access uses encrypted sessions, role-based access control, expiring signed download URLs, and server-side audit logging under applicable Indian data protection principles.'}
              </p>
            </>
          )}

          {kind === 'terms' && (
            <>
              <p>
                {locale === 'te'
                  ? 'ఈ వెబ్‌సైట్ వినియోగం ఎటువంటి న్యాయ సలహాకు ప్రత్యామ్నాయం కాదు మరియు న్యాయవాది-క్లయింట్ సంబంధాన్ని ఏర్పరచదు.'
                  : 'Use of this website is subject to the Bar Council of India Rule 36 Disclaimer. Accessing public educational resources does not constitute legal advice or establish an advocate-client relationship.'}
              </p>
              <p>
                {locale === 'te'
                  ? 'బాహ్య ప్రభుత్వ మరియు కోర్టు పోర్టల్‌ల లింకులు కేవలం సౌకర్యం కోసం మాత్రమే అందించబడ్డాయి.'
                  : 'External links to official judicial and legislative portals are provided strictly for convenience; CRK Law Chambers is not responsible for external portal availability.'}
              </p>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
