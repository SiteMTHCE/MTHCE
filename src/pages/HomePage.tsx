import {useState} from 'react';
import {ArrowRight, Target, Compass} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import type {LangCode, ProjectEntry, ServiceEntry, SiteData} from '../types/site';
import {t, UI_LABELS} from '../lib/i18n';
import {HeroSection} from '../components/HeroSection';
import {ServicesSection} from '../components/ServicesSection';
import {ProjectsSection} from '../components/ProjectsSection';
import {ClientReviewsSection} from '../components/ClientReviewsSection';
import {
  WhyChooseSection,
  ChairmanSection,
  ManagingDirectorsSection,
  WorkProcessSection,
  ContactCtaSection,
} from '../components/ChairmanAndValuesSection';
import {BubbleHeading, RevealBlock, ParallaxImage} from '../components/MotionPrimitives';

interface HomePageProps {
  siteData: SiteData;
  lang: LangCode;
  onNavigate: (path: string) => void;
  onSelectService: (service: ServiceEntry) => void;
  onSelectProject: (project: ProjectEntry) => void;
  onOpenQuote: () => void;
}

export function HomePage({
  siteData,
  lang,
  onNavigate,
  onSelectService,
  onSelectProject,
  onOpenQuote,
}: HomePageProps) {
  const {homepage, company, settings} = siteData;
  const labels = UI_LABELS[lang];
  const vis = homepage.sectionVisibility;
  const [aboutTab, setAboutTab] = useState<'mission' | 'vision'>('mission');

  return (
    <>
      <HeroSection siteData={siteData} lang={lang} onNavigate={onNavigate} />

      {/* D. Company Introduction with Asymmetric Reveal, Parallax Image & Interactive Mission/Vision Tabs */}
      {vis.about && (
        <section className="border-b border-[#182B52]/10 bg-white py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <RevealBlock direction="left" className="lg:col-span-6">
                <div className="flex items-center gap-3">
                  <span className="h-[2px] w-8 bg-[#C6A449]" aria-hidden="true" />
                  <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#B08F36]">
                    {lang === 'bn' ? 'আমাদের পরিচিতি' : 'About Our Company'}
                    {company.establishmentYear.trim() !== '' &&
                      ` · ${labels.establishedPrefix} ${company.establishmentYear}`}
                  </p>
                </div>

                <BubbleHeading
                  as="h2"
                  className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#182B52] sm:text-4xl text-balance"
                >
                  {t(company.aboutTitle, lang)}{' '}
                  <span className="font-serif italic font-semibold text-[#B08F36]">
                    {lang === 'bn' ? '— প্রকৌশলী প্রতিশ্রুতি' : '— Engineering Trust'}
                  </span>
                </BubbleHeading>

                <p className="mt-5 text-base leading-relaxed text-[#222831]">
                  {t(company.aboutDescription, lang)}
                </p>

                <p className="mt-4 text-sm leading-relaxed text-[#525B68]">
                  {t(company.companyHistory, lang)}
                </p>

                {/* Interactive Mission / Vision Tab Switcher */}
                <div className="mt-8 border border-[#182B52]/12 bg-[#F6F8FB] p-5">
                  <div className="flex items-center gap-3 border-b border-[#182B52]/12 pb-3">
                    <button
                      type="button"
                      onClick={() => setAboutTab('mission')}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${
                        aboutTab === 'mission'
                          ? 'bg-[#182B52] text-[#C6A449]'
                          : 'bg-white text-[#525B68] hover:text-[#182B52]'
                      }`}
                    >
                      <Target className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{lang === 'bn' ? 'আমাদের লক্ষ্য' : 'Our Mission'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setAboutTab('vision')}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${
                        aboutTab === 'vision'
                          ? 'bg-[#182B52] text-[#C6A449]'
                          : 'bg-white text-[#525B68] hover:text-[#182B52]'
                      }`}
                    >
                      <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{lang === 'bn' ? 'আমাদের উদ্দেশ্য' : 'Our Vision'}</span>
                    </button>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.p
                      key={aboutTab}
                      initial={{opacity: 0, y: 8}}
                      animate={{opacity: 1, y: 0}}
                      exit={{opacity: 0, y: -6}}
                      transition={{duration: 0.25, ease: [0.16, 1, 0.3, 1]}}
                      className="mt-4 text-sm leading-relaxed text-[#222831]"
                    >
                      {aboutTab === 'mission'
                        ? t(company.mission, lang)
                        : t(company.vision, lang)}
                    </motion.p>
                  </AnimatePresence>
                </div>

                <div className="mt-8">
                  <button
                    type="button"
                    onClick={() => onNavigate('/about')}
                    className="group inline-flex items-center gap-2 bg-[#182B52] px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition-all duration-200 hover:bg-[#C6A449] hover:text-[#182B52]"
                  >
                    <span>{labels.navAbout}</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </RevealBlock>

              {/* Light-Framed Architectural Parallax Image + Floating MTH Crest */}
              <RevealBlock direction="right" className="lg:col-span-6">
                <div className="relative">
                  <div className="relative overflow-hidden border border-[#182B52]/15 bg-white p-2.5 shadow-xl">
                    <span className="pointer-events-none absolute top-0 left-0 z-10 h-6 w-6 border-t-2 border-l-2 border-[#C6A449]" />
                    <span className="pointer-events-none absolute right-0 bottom-0 z-10 h-6 w-6 border-r-2 border-b-2 border-[#C6A449]" />
                    <ParallaxImage
                      src={homepage.aboutImage || '/images/hero/about-engineering.jpg'}
                      alt={t(company.aboutTitle, lang)}
                      className="aspect-[16/11] w-full"
                    />
                  </div>

                  {/* Overlapping Official Crest Anchor */}
                  <div className="mt-4 flex items-center gap-4 border border-[#C6A449]/50 bg-white p-4 shadow-lg sm:absolute sm:-bottom-6 sm:left-6 sm:mt-0 sm:max-w-xs">
                    <img
                      src={settings.logoUrl || '/assets/aistudio/MTH_Logo_005f69c5.jpg'}
                      alt={t(company.name, lang)}
                      className="h-18 w-18 shrink-0 border border-[#182B52]/10 bg-white p-1 object-contain"
                    />
                    <div>
                      <p className="font-display text-sm font-extrabold text-[#182B52]">
                        {t(company.name, lang)}
                      </p>
                      <p className="mt-0.5 font-serif text-xs italic font-semibold text-[#B08F36]">
                        {lang === 'bn' ? 'আনোয়ারা, চট্টগ্রাম' : 'Anowara, Chattogram'}
                      </p>
                    </div>
                  </div>
                </div>
              </RevealBlock>
            </div>
          </div>
        </section>
      )}

      {/* E. Our Services (Interactive Carousel on Home) */}
      {vis.services && (
        <ServicesSection
          siteData={siteData}
          lang={lang}
          showAll={false}
          onSelectService={onSelectService}
          onViewAll={() => onNavigate('/services')}
        />
      )}

      {/* F. Project Showcase (Completed + Running & Ongoing) */}
      {vis.projects && (
        <ProjectsSection
          siteData={siteData}
          lang={lang}
          onSelectProject={onSelectProject}
          onViewAll={() => onNavigate('/projects')}
        />
      )}

      {/* F2. Our Reputed Client Reviews */}
      {vis.clientReviews !== false && (
        <ClientReviewsSection siteData={siteData} lang={lang} />
      )}

      {/* G. Why Choose MTH */}
      {vis.whyChoose && <WhyChooseSection siteData={siteData} lang={lang} />}

      {/* H. Chairman Profile & Managing Directors */}
      {vis.chairman && (
        <>
          <ChairmanSection siteData={siteData} lang={lang} onNavigate={onNavigate} />
          <ManagingDirectorsSection siteData={siteData} lang={lang} />
        </>
      )}

      {/* I. Work Process */}
      {vis.process && <WorkProcessSection siteData={siteData} lang={lang} />}

      {/* J. Contact CTA */}
      {vis.contactCta && (
        <ContactCtaSection siteData={siteData} lang={lang} onOpenQuote={onOpenQuote} />
      )}
    </>
  );
}
