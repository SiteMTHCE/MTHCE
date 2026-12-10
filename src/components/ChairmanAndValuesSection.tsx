import {useState} from 'react';
import {
  ShieldCheck,
  Handshake,
  TrendingUp,
  Award,
  CheckCircle2,
  Users,
  Phone,
  GraduationCap,
  MessageCircle,
  Mail,
  ArrowRight,
  ChevronRight,
  UserCheck,
} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import type {LangCode, SiteData} from '../types/site';
import {t, UI_LABELS} from '../lib/i18n';
import {buildWhatsAppUrl} from '../lib/whatsapp';
import {SpotlightCard} from './SpotlightCard';
import {BubbleHeading, RevealBlock, StaggerGrid, StaggerItem} from './MotionPrimitives';

const PILLAR_ICONS = {
  shield: ShieldCheck,
  handshake: Handshake,
  trending: TrendingUp,
  award: Award,
  check: CheckCircle2,
  users: Users,
};

interface WhyChooseSectionProps {
  siteData: SiteData;
  lang: LangCode;
}

export function WhyChooseSection({siteData, lang}: WhyChooseSectionProps) {
  const pillars = siteData.whyChoosePillars;
  const [activeIndex, setActiveIndex] = useState(0);
  const activePillar = pillars[activeIndex] || pillars[0];
  const ActiveIcon = activePillar ? PILLAR_ICONS[activePillar.icon] || ShieldCheck : ShieldCheck;

  return (
    <section className="border-b border-[#182B52]/10 bg-[#F6F8FB] py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <RevealBlock className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3">
              <span className="h-[2px] w-8 bg-[#C6A449]" aria-hidden="true" />
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#B08F36]">
                {lang === 'bn' ? 'প্রকৌশল ও গুণগত মান' : 'Core Values & Standards'}
              </p>
            </div>
            <BubbleHeading
              as="h2"
              className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#182B52] sm:text-4xl text-balance"
            >
              {t(siteData.homepage.whyChooseTitle, lang)}{' '}
              <span className="font-serif italic font-semibold text-[#B08F36]">
                {lang === 'bn' ? '— আমাদের অঙ্গীকার' : '— Driven by Integrity'}
              </span>
            </BubbleHeading>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base leading-relaxed text-[#525B68]">
              {t(siteData.homepage.whyChooseSubtitle, lang)}
            </p>
          </div>
        </RevealBlock>

        {/* Bright Light-Themed Interactive Split Pillars Showcase */}
        {pillars.length > 0 && activePillar && (
          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
            {/* Left Interactive Selector Grid */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:col-span-7">
              {pillars.map((pillar, idx) => {
                const Icon = PILLAR_ICONS[pillar.icon] || ShieldCheck;
                const isSelected = idx === activeIndex;
                return (
                  <motion.button
                    key={pillar.id}
                    type="button"
                    whileHover={{y: -2}}
                    whileTap={{scale: 0.99}}
                    onClick={() => setActiveIndex(idx)}
                    className={`group relative flex flex-col justify-between border p-5 text-left transition-all duration-200 ${
                      isSelected
                        ? 'border-[#C6A449] bg-[#EEF3FA] text-[#182B52] shadow-md'
                        : 'border-[#182B52]/10 bg-white text-[#182B52] hover:border-[#C6A449]/60'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="mth-pillar-bar"
                        className="absolute inset-x-0 top-0 h-[3px] bg-[#C6A449]"
                        aria-hidden="true"
                      />
                    )}
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center transition-colors ${
                          isSelected
                            ? 'bg-[#182B52] text-[#C6A449]'
                            : 'bg-[#F4F6FA] text-[#182B52] group-hover:bg-[#182B52] group-hover:text-[#C6A449]'
                        }`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span
                        className={`font-mono text-xs font-bold tabular-nums ${
                          isSelected ? 'text-[#B08F36]' : 'text-[#525B68]/60'
                        }`}
                      >
                        0{idx + 1}
                      </span>
                    </div>

                    <div className="mt-4">
                      <BubbleHeading as="h3" className="font-display text-base font-bold text-[#182B52]">
                        {t(pillar.title, lang)}
                      </BubbleHeading>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#525B68]">
                        {t(pillar.description, lang)}
                      </p>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Right Bright Porcelain Active Pillar Spotlight Card */}
            <div className="lg:col-span-5">
              <SpotlightCard
                className="flex h-full flex-col justify-between border border-[#C6A449]/45 bg-white p-7 text-[#182B52] shadow-lg sm:p-8"
                glowColor="rgba(198, 164, 73, 0.14)"
                borderGlowColor="rgba(198, 164, 73, 0.85)"
              >
                <div>
                  <div className="relative aspect-[16/9] w-full overflow-hidden border border-[#182B52]/10 bg-[#F4F6FA]">
                    <img
                      src={siteData.homepage.aboutImage || '/images/hero/about-engineering.jpg'}
                      alt={t(activePillar.title, lang)}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-2 border border-[#C6A449]/60 bg-white/95 px-3 py-1 font-mono text-xs font-extrabold uppercase tracking-wider text-[#182B52] shadow-xs">
                      <span className="text-[#B08F36]">0{activeIndex + 1}</span>
                      <span>·</span>
                      <span>{t(siteData.company.name, lang)}</span>
                    </span>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activePillar.id}
                      initial={{opacity: 0, y: 12}}
                      animate={{opacity: 1, y: 0}}
                      exit={{opacity: 0, y: -10}}
                      transition={{duration: 0.28, ease: [0.16, 1, 0.3, 1]}}
                      className="mt-7"
                    >
                      <div className="inline-flex h-12 w-12 items-center justify-center border border-[#C6A449]/45 bg-[#F6F8FB] text-[#B08F36]">
                        <ActiveIcon className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <h3 className="mt-4 font-display text-2xl font-extrabold text-[#182B52]">
                        {t(activePillar.title, lang)}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-[#4A5568] sm:text-base">
                        {t(activePillar.description, lang)}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-[#182B52]/10 pt-5">
                  <div className="flex items-center gap-3">
                    <img
                      src={siteData.settings.logoUrl || '/assets/aistudio/MTH_Logo_005f69c5.jpg'}
                      alt={t(siteData.company.name, lang)}
                      className="h-12 w-12 border border-[#C6A449]/40 bg-white p-1 object-contain"
                    />
                    <span className="font-serif text-sm italic font-semibold text-[#182B52]">
                      {t(siteData.company.name, lang)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((prev) => (prev + 1) % pillars.length)}
                    className="inline-flex items-center gap-1 font-mono text-xs font-bold uppercase tracking-wider text-[#182B52] hover:text-[#B08F36]"
                  >
                    <span>{lang === 'bn' ? 'পরবর্তী' : 'Next'}</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </SpotlightCard>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

interface ChairmanSectionProps {
  siteData: SiteData;
  lang: LangCode;
  onNavigate?: (path: string) => void;
}

export function ChairmanSection({siteData, lang, onNavigate}: ChairmanSectionProps) {
  const {chairman, contact, settings, company} = siteData;
  const labels = UI_LABELS[lang];
  const whatsappUrl = buildWhatsAppUrl(
    contact.whatsappNumber,
    contact.whatsappDefaultMessage,
    lang,
  );

  return (
    <section id="chairman" className="border-b border-[#182B52]/10 bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <SpotlightCard
          className="border border-[#182B52]/12 bg-[#F6F8FB] p-6 sm:p-10 lg:p-14"
          glowColor="rgba(24, 43, 82, 0.05)"
          borderGlowColor="rgba(198, 164, 73, 0.75)"
        >
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Supplied Chairman Portrait */}
            <RevealBlock direction="left" className="lg:col-span-4">
              <div className="group relative overflow-hidden border border-[#182B52]/15 bg-white p-2.5 shadow-md">
                <span className="pointer-events-none absolute top-0 left-0 z-10 h-5 w-5 border-t-2 border-l-2 border-[#C6A449]" />
                <span className="pointer-events-none absolute right-0 bottom-0 z-10 h-5 w-5 border-r-2 border-b-2 border-[#C6A449]" />
                <img
                  src={chairman.image || '/assets/aistudio/Chairman_Image__44fa498b.png'}
                  alt={`${t(chairman.name, lang)} — ${t(chairman.designation, lang)}`}
                  loading="lazy"
                  className="aspect-[4/5] w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </RevealBlock>

            {/* Verified Chairman Credentials */}
            <RevealBlock direction="right" className="lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="h-[2px] w-7 bg-[#C6A449]" aria-hidden="true" />
                    <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#B08F36]">
                      {t(chairman.designation, lang)}
                    </p>
                  </div>
                  <BubbleHeading
                    as="h2"
                    className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#182B52] sm:text-4xl"
                  >
                    {t(chairman.name, lang)}
                  </BubbleHeading>
                </div>

                {/* Clear MTH Emblem alongside Executive Profile */}
                <div className="hidden h-18 w-18 items-center justify-center border border-[#C6A449]/45 bg-white p-1.5 shadow-xs sm:flex">
                  <img
                    src={settings.logoUrl || '/assets/aistudio/MTH_Logo_005f69c5.jpg'}
                    alt={t(company.name, lang)}
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>

              <div className="mt-4 inline-flex items-center gap-2 border border-[#182B52]/15 bg-white px-4 py-2 text-sm font-bold text-[#182B52]">
                <GraduationCap className="h-4 w-4 text-[#C6A449]" aria-hidden="true" />
                <span>{t(chairman.qualification, lang)}</span>
              </div>

              <p className="mt-6 font-serif text-lg italic leading-relaxed text-[#222831] sm:text-xl">
                “{t(chairman.biography, lang)}”
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-[#182B52]/10 pt-6">
                <a
                  href={`tel:${chairman.phone.replace(/[^+\d]/g, '')}`}
                  className="inline-flex items-center gap-2 bg-[#182B52] px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#C6A449] hover:text-[#182B52]"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span className="tabular-nums">{chairman.phone}</span>
                </a>

                {contact.whatsappNumber.trim() !== '' && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 border border-[#182B52]/20 bg-white px-5 py-3 text-sm font-semibold text-[#182B52] transition-colors hover:border-[#25D366] hover:text-[#1EB958]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>{labels.whatsappUs}</span>
                  </a>
                )}

                {onNavigate && (
                  <button
                    type="button"
                    onClick={() => onNavigate('/about')}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#182B52] underline decoration-[#C6A449] underline-offset-8 hover:text-[#B08F36]"
                  >
                    <span>{labels.navAbout}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </RevealBlock>
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
}

export function WorkProcessSection({siteData, lang}: {siteData: SiteData; lang: LangCode}) {
  const [selectedStep, setSelectedStep] = useState(0);
  const steps = siteData.workProcess;

  return (
    <section className="border-b border-[#182B52]/10 bg-[#F6F8FB] py-20 text-[#182B52] lg:py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <RevealBlock className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="h-[2px] w-8 bg-[#C6A449]" aria-hidden="true" />
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#B08F36]">
                {lang === 'bn' ? '৬-ধাপের কর্মপদ্ধতি' : '6-Stage Methodology'}
              </p>
            </div>
            <BubbleHeading
              as="h2"
              className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#182B52] sm:text-4xl text-balance"
            >
              {t(siteData.homepage.processTitle, lang)}{' '}
              <span className="font-serif italic font-semibold text-[#B08F36]">
                {lang === 'bn' ? '— ধাপে ধাপে' : '— Step by Step'}
              </span>
            </BubbleHeading>
          </div>
          <p className="max-w-md text-base leading-relaxed text-[#525B68]">
            {t(siteData.homepage.processSubtitle, lang)}
          </p>
        </RevealBlock>

        <StaggerGrid className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {steps.map((step, idx) => {
            const isHighlighted = idx === selectedStep;
            return (
              <StaggerItem key={step.id}>
                <SpotlightCard
                  className={`h-full cursor-pointer border p-7 transition-all duration-200 ${
                    isHighlighted
                      ? 'border-[#C6A449] bg-white shadow-lg'
                      : 'border-[#182B52]/10 bg-white/80 hover:bg-white'
                  }`}
                  glowColor="rgba(198, 164, 73, 0.16)"
                  borderGlowColor="rgba(198, 164, 73, 0.9)"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedStep(idx)}
                    onMouseEnter={() => setSelectedStep(idx)}
                    className="block w-full text-left focus:outline-none"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex h-11 w-11 items-center justify-center font-mono text-sm font-extrabold tabular-nums transition-colors ${
                          isHighlighted
                            ? 'bg-[#182B52] text-[#C6A449]'
                            : 'border border-[#C6A449]/50 bg-[#F6F8FB] text-[#182B52]'
                        }`}
                      >
                        {step.stepNumber}
                      </span>
                      <span
                        className={`mx-4 h-px flex-1 transition-colors ${
                          isHighlighted ? 'bg-[#C6A449]' : 'bg-[#182B52]/12'
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                    <BubbleHeading as="h3" className="mt-5 font-display text-xl font-bold text-[#182B52]">
                      {t(step.title, lang)}
                    </BubbleHeading>
                    <p className="mt-3 text-sm leading-relaxed text-[#525B68]">
                      {t(step.description, lang)}
                    </p>
                  </button>
                </SpotlightCard>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </div>
    </section>
  );
}

interface ContactCtaSectionProps {
  siteData: SiteData;
  lang: LangCode;
  onOpenQuote: () => void;
}

export function ContactCtaSection({siteData, lang, onOpenQuote}: ContactCtaSectionProps) {
  const {contact, homepage, settings, company} = siteData;
  const labels = UI_LABELS[lang];
  const whatsappUrl = buildWhatsAppUrl(
    contact.whatsappNumber,
    contact.whatsappDefaultMessage,
    lang,
  );

  return (
    <section className="border-b border-[#182B52]/10 bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <RevealBlock>
          <SpotlightCard
            className="relative overflow-hidden border border-[#C6A449]/40 bg-gradient-to-br from-[#F4F7FC] via-white to-[#EAEFF8] p-8 text-[#182B52] shadow-lg sm:p-12 lg:p-16"
            glowColor="rgba(198, 164, 73, 0.14)"
            borderGlowColor="rgba(198, 164, 73, 0.9)"
          >
            <span className="pointer-events-none absolute top-0 left-0 h-6 w-6 border-t-2 border-l-2 border-[#C6A449]" />
            <span className="pointer-events-none absolute right-0 bottom-0 h-6 w-6 border-r-2 border-b-2 border-[#C6A449]" />

            <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="flex items-center gap-4">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center border border-[#C6A449]/50 bg-white p-1.5 shadow-sm">
                    <img
                      src={settings.logoUrl || '/assets/aistudio/MTH_Logo_005f69c5.jpg'}
                      alt={t(company.name, lang)}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div>
                    <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#B08F36]">
                      {labels.contactUs}
                    </p>
                    <p className="mt-1 font-serif text-sm italic font-semibold text-[#182B52]">
                      {t(company.name, lang)}
                    </p>
                  </div>
                </div>

                <BubbleHeading
                  as="h2"
                  className="mt-6 font-display text-3xl font-extrabold tracking-tight text-[#182B52] sm:text-4xl text-balance"
                >
                  {t(homepage.contactCtaTitle, lang)}{' '}
                  <span className="font-serif italic font-semibold text-[#B08F36]">
                    {lang === 'bn' ? '— আজই কথা বলুন' : '— Let’s Build'}
                  </span>
                </BubbleHeading>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#525B68]">
                  {t(homepage.contactCtaSubtitle, lang)}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:col-span-5">
                <a
                  href={`tel:${contact.officePhone.replace(/[^+\d]/g, '')}`}
                  className="inline-flex items-center justify-center gap-2 border border-[#182B52]/20 bg-white px-5 py-4 text-sm font-semibold text-[#182B52] transition-all duration-200 hover:border-[#182B52] hover:bg-[#182B52] hover:text-white"
                >
                  <Phone className="h-4 w-4 text-[#C6A449]" aria-hidden="true" />
                  <span>{labels.callNow}</span>
                </a>

                <a
                  href={`mailto:${contact.email}`}
                  className="inline-flex items-center justify-center gap-2 border border-[#182B52]/20 bg-white px-5 py-4 text-sm font-semibold text-[#182B52] transition-all duration-200 hover:border-[#182B52] hover:bg-[#182B52] hover:text-white"
                >
                  <Mail className="h-4 w-4 text-[#C6A449]" aria-hidden="true" />
                  <span>{labels.emailUs}</span>
                </a>

                {contact.whatsappNumber.trim() !== '' && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 bg-[#25D366] px-5 py-4 text-sm font-bold text-white transition-all duration-200 hover:bg-[#1EB958] hover:-translate-y-0.5"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>{labels.whatsappUs}</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={onOpenQuote}
                  className="inline-flex items-center justify-center gap-2 bg-[#182B52] px-5 py-4 text-sm font-extrabold uppercase tracking-wider text-white transition-all duration-200 hover:bg-[#C6A449] hover:text-[#182B52] hover:-translate-y-0.5"
                >
                  <span>{labels.getQuote}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </SpotlightCard>
        </RevealBlock>
      </div>
    </section>
  );
}

export function ManagingDirectorsGrid({
  siteData,
  lang,
}: {
  siteData: SiteData;
  lang: LangCode;
}) {
  const directors = [...(siteData.managingDirectors || [])].sort(
    (a, b) => a.order - b.order,
  );
  if (directors.length === 0) return null;

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
      {directors.map((md, idx) => {
        const roles =
          md.roles?.[lang] && md.roles[lang].length > 0
            ? md.roles[lang]
            : md.roles?.en || [];
        const hasEmail = Boolean(md.email && md.email.trim() !== '');
        const hasPhone = Boolean(md.phone && md.phone.trim() !== '');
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

            {(t(md.qualification, lang) || t(md.biography, lang) || hasPhone || hasEmail) && (
              <div className="mt-4 space-y-2.5 border-b border-[#182B52]/10 pb-4">
                {t(md.qualification, lang) && (
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#182B52]">
                    <GraduationCap
                      className="h-3.5 w-3.5 shrink-0 text-[#C6A449]"
                      aria-hidden="true"
                    />
                    <span>{t(md.qualification, lang)}</span>
                  </div>
                )}
                {t(md.biography, lang) && (
                  <p className="whitespace-pre-line text-xs leading-relaxed text-[#525B68]">
                    {t(md.biography, lang)}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                  {hasPhone && (
                    <a
                      href={`tel:${md.phone.replace(/[^+\d]/g, '')}`}
                      className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold tabular-nums text-[#182B52] hover:text-[#B08F36]"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#C6A449]" aria-hidden="true" />
                      <span>{md.phone}</span>
                    </a>
                  )}
                  {hasEmail && (
                    <a
                      href={`mailto:${md.email!.trim()}`}
                      className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#182B52] hover:text-[#B08F36]"
                    >
                      <Mail className="h-3.5 w-3.5 text-[#C6A449]" aria-hidden="true" />
                      <span>{md.email}</span>
                    </a>
                  )}
                </div>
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
  );
}

export function ManagingDirectorsSection({
  siteData,
  lang,
}: {
  siteData: SiteData;
  lang: LangCode;
}) {
  if (!siteData.managingDirectors || siteData.managingDirectors.length === 0) {
    return null;
  }

  return (
    <section
      id="managing-directors"
      className="border-b border-[#182B52]/10 bg-white py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <RevealBlock className="mb-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-[2px] w-8 bg-[#C6A449]" aria-hidden="true" />
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#B08F36]">
                {lang === 'bn' ? 'বিভাগীয় নেতৃত্ব' : 'Board of Managing Directors'}
              </p>
            </div>
            <BubbleHeading
              as="h2"
              className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#182B52] sm:text-3xl"
            >
              {lang === 'bn' ? 'ম্যানেজিং ডিরেক্টরবৃন্দ ও' : 'Managing Directors &'}{' '}
              <span className="font-serif italic font-semibold text-[#B08F36]">
                {lang === 'bn' ? 'প্রকৌশল বিভাগ' : 'Engineering Leadership'}
              </span>
            </BubbleHeading>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#525B68]">
            {lang === 'bn'
              ? 'সিভিল, মেকানিক্যাল এবং ইলেকট্রিক্যাল বিভাগের পরিচালন ও সাইট বাস্তবায়নের দায়িত্বপ্রাপ্ত নেতৃত্ব।'
              : 'Division heads directing civil, mechanical, and electrical operations and field engineering execution.'}
          </p>
        </RevealBlock>

        <ManagingDirectorsGrid siteData={siteData} lang={lang} />
      </div>
    </section>
  );
}
