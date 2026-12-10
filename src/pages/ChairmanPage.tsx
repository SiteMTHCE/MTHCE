import type {LangCode, SiteData} from '../types/site';
import {t, UI_LABELS} from '../lib/i18n';
import {
  ChairmanSection,
  ManagingDirectorsSection,
  WhyChooseSection,
  ContactCtaSection,
} from '../components/ChairmanAndValuesSection';
import {BubbleHeading, RevealBlock} from '../components/MotionPrimitives';

export function ChairmanPage({
  siteData,
  lang,
  onOpenQuote,
}: {
  siteData: SiteData;
  lang: LangCode;
  onOpenQuote: () => void;
}) {
  const labels = UI_LABELS[lang];

  return (
    <>
      <section className="border-b border-[#182B52]/10 bg-gradient-to-br from-[#F4F7FC] via-white to-[#EAEFF8] py-16 text-[#182B52] lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <RevealBlock>
            <div className="flex items-center gap-3">
              <span className="h-[2px] w-8 bg-[#C6A449]" aria-hidden="true" />
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#B08F36]">
                {t(siteData.chairman.designation, lang)} · {t(siteData.company.name, lang)}
              </p>
            </div>
            <BubbleHeading
              as="h1"
              className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#182B52] sm:text-5xl"
            >
              {labels.navChairman}{' '}
              <span className="font-serif italic font-semibold text-[#B08F36]">
                {lang === 'bn' ? 'প্রোফাইল' : 'Profile'}
              </span>
            </BubbleHeading>
          </RevealBlock>
        </div>
      </section>

      <ChairmanSection siteData={siteData} lang={lang} />
      <ManagingDirectorsSection siteData={siteData} lang={lang} />
      <WhyChooseSection siteData={siteData} lang={lang} />
      <ContactCtaSection siteData={siteData} lang={lang} onOpenQuote={onOpenQuote} />
    </>
  );
}
