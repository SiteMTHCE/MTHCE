import {useState} from 'react';
import {ChevronDown, GraduationCap, Phone, UserCheck} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import type {LangCode, SiteData} from '../types/site';
import {t, UI_LABELS} from '../lib/i18n';
import {
  ChairmanSection,
  WhyChooseSection,
  WorkProcessSection,
} from '../components/ChairmanAndValuesSection';
import {SpotlightCard} from '../components/SpotlightCard';
import {BubbleHeading, ParallaxImage, RevealBlock} from '../components/MotionPrimitives';

export function AboutPage({siteData, lang}: {siteData: SiteData; lang: LangCode}) {
  const {company, homepage} = siteData;
  const labels = UI_LABELS[lang];
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const standards =
    lang === 'bn'
      ? [
          {
            title: 'কাঠামোগত নিরাপত্তা ও কোড অনুসরণ',
            body: 'প্রতিটি সিভিল নির্মাণ ও স্টিল ইরেকশন কাজে নির্ধারিত প্রকৌশল নকশা, লোড বিশ্লেষণ এবং সাইট সেফটি নীতিমালা কঠোরভাবে অনুসরণ করা হয়।',
          },
          {
            title: 'মানসম্মত উপকরণ ও পরীক্ষা',
            body: 'কাজের প্রতিটি পর্যায়ে স্টিল, কংক্রিট ও অন্যান্য নির্মাণ সামগ্রীর মান যাচাই নিশ্চিত করে দীর্ঘস্থায়ী কাঠামো গড়ে তোলা হয়।',
          },
          {
            title: 'স্বচ্ছ সমন্বয় ও সময়মতো হস্তান্তর',
            body: 'ক্লায়েন্ট ও প্রকৌশল টিমের নিয়মিত অগ্রগতি রিপোর্টিং ও সমন্বয়ের মাধ্যমে প্রকল্প সময়মতো সম্পন্ন করার ওপর গুরুত্ব দেওয়া হয়।',
          },
        ]
      : [
          {
            title: 'Structural Safety & Engineering Code Discipline',
            body: 'Every building frame and steel erection workflow follows approved engineering specifications, strict load verification, and proactive site safety protocols.',
          },
          {
            title: 'Material Verification & Site Inspection',
            body: 'Concrete mixes, structural steel sections, bolting tolerances, and finishing stages undergo disciplined field supervision before sign-off.',
          },
          {
            title: 'Transparent Coordination & Schedule Reliability',
            body: 'Dedicated project reporting keeps clients informed on milestones, material procurement, and execution timelines from foundation to handover.',
          },
        ];

  return (
    <>
      <section className="border-b border-[#182B52]/10 bg-gradient-to-br from-[#F4F7FC] via-white to-[#EAEFF8] py-16 text-[#182B52] lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <RevealBlock>
            <div className="flex items-center gap-3">
              <span className="h-[2px] w-8 bg-[#C6A449]" aria-hidden="true" />
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#B08F36]">
                {t(company.name, lang)}
                {company.establishmentYear.trim() !== '' &&
                  ` · ${labels.establishedPrefix} ${company.establishmentYear}`}
              </p>
            </div>
            <BubbleHeading
              as="h1"
              className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#182B52] sm:text-5xl"
            >
              {labels.navAbout}{' '}
              <span className="font-serif italic font-semibold text-[#B08F36]">
                {lang === 'bn' ? 'ও নেতৃত্ব' : '& Leadership'}
              </span>
            </BubbleHeading>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#525B68]">
              {t(company.aboutDescription, lang)}
            </p>
          </RevealBlock>
        </div>
      </section>

      <section className="border-b border-[#182B52]/10 bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <RevealBlock direction="left" className="lg:col-span-6">
              <BubbleHeading as="h2" className="font-display text-3xl font-bold tracking-tight text-[#182B52]">
                {t(company.aboutTitle, lang)}
              </BubbleHeading>
              <p className="mt-5 text-base leading-relaxed text-[#222831]">
                {t(company.companyHistory, lang)}
              </p>

              <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <SpotlightCard className="border border-[#182B52]/12 bg-[#F6F8FB] p-6">
                  <div className="font-mono text-xs font-semibold uppercase tracking-wider text-[#B08F36]">
                    {lang === 'bn' ? 'আমাদের লক্ষ্য' : 'Our Mission'}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#222831]">
                    {t(company.mission, lang)}
                  </p>
                </SpotlightCard>

                <SpotlightCard className="border border-[#182B52]/12 bg-[#F6F8FB] p-6">
                  <div className="font-mono text-xs font-semibold uppercase tracking-wider text-[#B08F36]">
                    {lang === 'bn' ? 'আমাদের উদ্দেশ্য' : 'Our Vision'}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#222831]">
                    {t(company.vision, lang)}
                  </p>
                </SpotlightCard>
              </div>

              {/* Interactive Accordion inspired by Vastcon */}
              <div className="mt-8 space-y-2.5 border-t border-[#182B52]/10 pt-6">
                {standards.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={item.title}
                      className="border border-[#182B52]/12 bg-[#F6F8FB]"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left text-sm font-bold text-[#182B52] transition-colors hover:text-[#B08F36]"
                      >
                        <span>{item.title}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[#C6A449] transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{height: 0, opacity: 0}}
                            animate={{height: 'auto', opacity: 1}}
                            exit={{height: 0, opacity: 0}}
                            transition={{duration: 0.24, ease: [0.16, 1, 0.3, 1]}}
                            className="overflow-hidden"
                          >
                            <p className="border-t border-[#182B52]/8 bg-white px-5 py-4 text-xs leading-relaxed text-[#525B68] sm:text-sm">
                              {item.body}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </RevealBlock>

            <RevealBlock direction="right" className="lg:col-span-6">
              <div className="border border-[#182B52]/12 bg-white p-2.5 shadow-xl">
                <ParallaxImage
                  src={homepage.aboutImage || '/images/hero/about-engineering.jpg'}
                  alt={t(company.name, lang)}
                  className="aspect-[16/11] w-full"
                />
              </div>
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* Embedded Chairman Profile inside About Us */}
      <ChairmanSection siteData={siteData} lang={lang} />

      {/* Company Organogram (From Official Company Profile) */}
      <section className="border-b border-[#182B52]/10 bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <RevealBlock className="text-center">
            <div className="inline-flex items-center gap-3">
              <span className="h-[2px] w-8 bg-[#C6A449]" aria-hidden="true" />
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#B08F36]">
                {lang === 'bn' ? 'প্রাতিষ্ঠানিক কাঠামো' : 'Organization Structure'}
              </p>
              <span className="h-[2px] w-8 bg-[#C6A449]" aria-hidden="true" />
            </div>
            <BubbleHeading
              as="h2"
              className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#182B52] sm:text-4xl"
            >
              {lang === 'bn' ? 'কোম্পানি অর্গানোগ্রাম ও' : 'Company Organogram &'}{' '}
              <span className="font-serif italic font-semibold text-[#B08F36]">
                {lang === 'bn' ? 'প্রকৌশল দল' : 'Engineering Teams'}
              </span>
            </BubbleHeading>
          </RevealBlock>

          {/* Chairman Apex Node */}
          <div className="mt-10 flex justify-center">
            <div className="flex items-center gap-4 border-2 border-[#C6A449] bg-[#182B52] px-6 py-4 text-left text-white shadow-md">
              <div className="h-14 w-12 shrink-0 overflow-hidden border border-[#C6A449]/70 bg-white">
                <img
                  src={siteData.chairman.image || '/assets/aistudio/Chairman_Image__44fa498b.png'}
                  alt={t(siteData.chairman.name, lang)}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#C6A449]">
                  {t(siteData.chairman.designation, lang)}
                </p>
                <p className="mt-0.5 font-display text-lg font-extrabold">
                  {t(siteData.chairman.name, lang)}
                </p>
                <p className="text-xs text-white/75">{t(siteData.chairman.qualification, lang)}</p>
              </div>
            </div>
          </div>

          <div className="mx-auto h-6 w-px bg-[#C6A449]" aria-hidden="true" />

          {/* Managing Directors & Engineering Divisions */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[...(siteData.managingDirectors || [])]
              .sort((a, b) => a.order - b.order)
              .map((md, idx) => {
                const roles =
                  md.roles?.[lang] && md.roles[lang].length > 0
                    ? md.roles[lang]
                    : md.roles?.en || [];
                return (
                  <SpotlightCard
                    key={md.id}
                    className="flex flex-col border border-[#182B52]/15 bg-[#F6F8FB] p-6"
                  >
                    <div className="flex items-start gap-4 border-b border-[#C6A449]/40 pb-4">
                      {/* Compact MD Portrait (smaller than Chairman portrait) */}
                      <div className="relative h-24 w-20 shrink-0 overflow-hidden border border-[#182B52]/15 bg-white p-1 shadow-xs">
                        <span className="pointer-events-none absolute top-0 left-0 z-10 h-3 w-3 border-t-2 border-l-2 border-[#C6A449]" />
                        <span className="pointer-events-none absolute right-0 bottom-0 z-10 h-3 w-3 border-r-2 border-b-2 border-[#C6A449]" />
                        {md.image ? (
                          <img
                            src={md.image}
                            alt={`${t(md.name, lang)} — ${t(md.designation, lang)}`}
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            className="h-full w-full object-cover object-top"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center bg-[#EEF2F8] text-[#182B52]/55">
                            <UserCheck className="h-6 w-6 text-[#C6A449]" aria-hidden="true" />
                            <span className="mt-1 font-mono text-[9px] font-bold">
                              0{idx + 1}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#B08F36]">
                          0{idx + 1} · {t(md.division, lang)}
                        </span>
                        <h3 className="mt-1 font-display text-lg font-extrabold leading-snug text-[#182B52]">
                          {t(md.name, lang)}
                        </h3>
                        <p className="mt-0.5 text-xs font-semibold text-[#525B68]">
                          {t(md.designation, lang)}
                        </p>
                      </div>
                    </div>

                    {(t(md.qualification, lang) || t(md.biography, lang) || md.phone) && (
                      <div className="mt-4 space-y-2.5 border-b border-[#182B52]/10 pb-4">
                        {t(md.qualification, lang) && (
                          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#182B52]">
                            <GraduationCap className="h-3.5 w-3.5 shrink-0 text-[#C6A449]" aria-hidden="true" />
                            <span>{t(md.qualification, lang)}</span>
                          </div>
                        )}
                        {t(md.biography, lang) && (
                          <p className="text-xs leading-relaxed text-[#525B68]">
                            {t(md.biography, lang)}
                          </p>
                        )}
                        {md.phone && md.phone.trim() !== '' && (
                          <a
                            href={`tel:${md.phone.replace(/[^+\d]/g, '')}`}
                            className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold tabular-nums text-[#182B52] hover:text-[#B08F36]"
                          >
                            <Phone className="h-3.5 w-3.5 text-[#C6A449]" aria-hidden="true" />
                            <span>{md.phone}</span>
                          </a>
                        )}
                      </div>
                    )}

                    {roles.length > 0 && (
                      <ul className="mt-4 space-y-2">
                        {roles.map((role) => (
                          <li
                            key={role}
                            className="flex items-center gap-2.5 border border-[#182B52]/10 bg-white px-4 py-2 text-xs font-semibold text-[#222831] sm:text-sm"
                          >
                            <span className="h-2 w-2 shrink-0 bg-[#C6A449]" aria-hidden="true" />
                            <span>{role}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </SpotlightCard>
                );
              })}
          </div>
        </div>
      </section>

      <WhyChooseSection siteData={siteData} lang={lang} />
      <WorkProcessSection siteData={siteData} lang={lang} />
    </>
  );
}
