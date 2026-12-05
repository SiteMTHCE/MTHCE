import {useEffect, useMemo, useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Phone,
  MessageCircle,
  MapPin,
} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import type {LangCode, SiteData} from '../types/site';
import {t, UI_LABELS} from '../lib/i18n';
import {buildWhatsAppUrl} from '../lib/whatsapp';
import {ArchitecturalMarquee} from './MotionPrimitives';

interface HeroSectionProps {
  siteData: SiteData;
  lang: LangCode;
  onNavigate: (path: string) => void;
}

const HERO_EASE = [0.16, 1, 0.3, 1] as const;

const VISION_HEADLINES = {
  en: [
    {
      prefix: 'We Deliver excellence through',
      italic: 'quality construction.',
    },
    {
      prefix: 'We Ensure safety, reliability, and',
      italic: 'professional execution.',
    },
    {
      prefix: 'We Adopt modern engineering',
      italic: 'solutions and technology.',
    },
    {
      prefix: 'We Build long-term relationships with',
      italic: 'clients and partners.',
    },
    {
      prefix: 'We Contribute to sustainable',
      italic: 'industrial development.',
    },
  ],
  bn: [
    {
      prefix: 'আমরা মানসম্মত নির্মাণের মাধ্যমে',
      italic: 'উৎকর্ষতা প্রদান করি।',
    },
    {
      prefix: 'আমরা নিরাপত্তা, নির্ভরযোগ্যতা ও',
      italic: 'পেশাদার বাস্তবায়ন নিশ্চিত করি।',
    },
    {
      prefix: 'আমরা আধুনিক প্রকৌশল সমাধান ও',
      italic: 'প্রযুক্তি গ্রহণ করি।',
    },
    {
      prefix: 'আমরা ক্লায়েন্ট ও অংশীদারদের সাথে',
      italic: 'দীর্ঘমেয়াদি সম্পর্ক গড়ে তুলি।',
    },
    {
      prefix: 'আমরা টেকসই শিল্প উন্নয়নে',
      italic: 'গুরুত্বপূর্ণ অবদান রাখি।',
    },
  ],
} as const;

function splitHeadlineLine(line: string): {prefix: string; italic: string} {
  const clean = line.replace(/^[✓•\-\s]+/, '').trim();
  const ampIdx = clean.indexOf('&');
  if (ampIdx !== -1 && ampIdx < clean.length - 2) {
    return {
      prefix: clean.slice(0, ampIdx + 1).trim(),
      italic: clean.slice(ampIdx + 1).trim(),
    };
  }
  const words = clean.split(/\s+/);
  if (words.length >= 4) {
    return {
      prefix: words.slice(0, -2).join(' '),
      italic: words.slice(-2).join(' '),
    };
  }
  return {prefix: clean, italic: ''};
}

export function HeroSection({siteData, lang, onNavigate}: HeroSectionProps) {
  const {homepage, company, contact, settings, services} = siteData;
  const labels = UI_LABELS[lang];
  const [activeSlide, setActiveSlide] = useState(0);
  const [activeHeadlineIdx, setActiveHeadlineIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const whatsappUrl = buildWhatsAppUrl(
    contact.whatsappNumber,
    contact.whatsappDefaultMessage,
    lang,
  );

  const headlineItems = useMemo(() => {
    const raw = t(homepage.heroHeadline, lang).trim();
    if (raw.includes('\n')) {
      const customLines = raw
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      if (customLines.length > 0) {
        return customLines.map(splitHeadlineLine);
      }
    }

    const isDefaultOrLegacy =
      !raw ||
      raw.toLowerCase().includes('engineered steel frames') ||
      raw.toLowerCase().includes('deliver excellence through quality construction') ||
      raw.includes('নিরাপদ প্রকৌশল ও নির্ভুল স্টীল স্ট্রাকচার') ||
      raw.includes('মানসম্মত নির্মাণের মাধ্যমে');

    if (isDefaultOrLegacy) {
      return [...VISION_HEADLINES[lang]];
    }

    return [splitHeadlineLine(raw)];
  }, [homepage.heroHeadline, lang]);

  // Rotate Vision headline statements smoothly every 5 seconds
  useEffect(() => {
    if (headlineItems.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveHeadlineIdx((prev) => (prev + 1) % headlineItems.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [headlineItems.length]);

  const safeHeadlineIdx = activeHeadlineIdx % headlineItems.length;
  const currentHeadline = headlineItems[safeHeadlineIdx] || headlineItems[0];

  const slides = useMemo(() => {
    const steelService = services.find((s) => s.id === 'steel-structure-work');
    const infraService = services.find((s) => s.id === 'civil-work');

    return [
      {
        id: 'slide-primary',
        indexLabel: '01',
        kicker: t(company.name, lang),
        subheadline: t(homepage.heroSubheadline, lang),
        image: homepage.heroBackgroundImage || '/images/hero/hero-construction.jpg',
      },
      {
        id: 'slide-steel',
        indexLabel: '02',
        kicker:
          lang === 'bn'
            ? 'ইস্পাত কাঠামো ও ইন্ডাস্ট্রিয়াল ইরেকশন'
            : 'Structural Steel & Power Facilities',
        subheadline: steelService
          ? t(steelService.shortDescription, lang)
          : t(homepage.heroSubheadline, lang),
        image: '/images/projects/umpl-1.jpg',
      },
      {
        id: 'slide-civil',
        indexLabel: '03',
        kicker:
          lang === 'bn'
            ? 'পাইলিং, আরসিসি ও মেগা অবকাঠামো'
            : 'Heavy Piling, RCC & Mega Infrastructure',
        subheadline: infraService
          ? t(infraService.shortDescription, lang)
          : t(homepage.heroSubheadline, lang),
        image:
          homepage.aboutImage ||
          infraService?.image ||
          '/images/projects/uanpl-site-work.jpg',
      },
    ];
  }, [company.name, homepage, lang, services]);

  // Cycle the right-side showcase photography gently when not hovered
  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 6800);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const primaryHeadingSlide = slides[0];
  const currentSlide = slides[activeSlide] || slides[0];

  const handleNav = (e: React.MouseEvent, link: string) => {
    if (link.startsWith('/')) {
      e.preventDefault();
      onNavigate(link);
    }
  };

  const goPrev = () => {
    setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setActiveSlide((prev) => (prev + 1) % slides.length);
  };

  const marqueeTopics =
    lang === 'bn'
      ? [
          'সিভিল ওয়ার্ক ও পাইলিং',
          'স্টিল স্ট্রাকচার ইরেকশন',
          'এক্সটেরিয়র ও ইন্টেরিয়র',
          'পাইপলাইন ও প্লাম্বিং',
          'পাম্প ইনস্টলেশন',
          'ইলেকট্রিক্যাল ও HVAC',
          'সড়ক ও কালভার্ট নির্মাণ',
          'আনোয়ারা, চট্টগ্রাম',
        ]
      : [
          'Civil Work & Piling',
          'Steel Structure Work',
          'Exterior & Interior Work',
          'Pipe Line & Plumbing',
          'Pump Installation',
          'Electrical & HVAC System',
          'Road & Culvert Construction',
          'Anowara, Chattogram',
        ];

  return (
    <>
      {/* Bright, Airy Architectural Hero inspired by Vastcon Home 5 in Lightened MTH Palette */}
      <section
        className="relative overflow-hidden border-b border-[#182B52]/10 bg-gradient-to-br from-[#F7F9FC] via-white to-[#EEF2F8] text-[#182B52]"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {/* Subtle Architectural Blueprint Grid */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.45]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(24,43,82,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(24,43,82,0.035) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
          }}
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-7xl px-6 py-14 sm:py-16 lg:px-10 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Crisp Editorial Content Column (5-second rotating Vision Statements) */}
            <div className="lg:col-span-6">
              <motion.div
                initial={{opacity: 0, y: 18}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.65, ease: HERO_EASE}}
              >
                <div className="inline-flex items-center gap-3 border-b border-[#C6A449]/70 pb-2">
                  <span className="font-mono text-xs font-bold tabular-nums text-[#C6A449]">
                    {String(safeHeadlineIdx + 1).padStart(2, '0')}
                  </span>
                  <span className="h-3 w-px bg-[#182B52]/20" aria-hidden="true" />
                  <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#182B52]/80">
                    {primaryHeadingSlide.kicker}
                  </span>
                  {company.establishmentYear.trim() !== '' && (
                    <span className="hidden font-mono text-xs text-[#525B68] sm:inline">
                      · {labels.establishedPrefix} {company.establishmentYear}
                    </span>
                  )}
                </div>

                {/* Rotating Hero Vision Headline (changes every 5 seconds with gentle motion) */}
                <div className="mt-5 flex min-h-[120px] items-center sm:min-h-[136px] lg:min-h-[152px]">
                  <AnimatePresence mode="wait">
                    <motion.h1
                      key={`${lang}-${safeHeadlineIdx}-${currentHeadline.prefix}`}
                      initial={{opacity: 0, y: 14}}
                      animate={{opacity: 1, y: 0}}
                      exit={{opacity: 0, y: -12}}
                      transition={{duration: 0.52, ease: HERO_EASE}}
                      className="font-display text-[clamp(1.85rem,3.35vw,2.95rem)] font-extrabold leading-[1.14] tracking-[-0.02em] text-[#182B52] text-balance"
                    >
                      <span>{currentHeadline.prefix} </span>
                      {currentHeadline.italic && (
                        <span className="block font-serif text-[1.12em] font-semibold italic tracking-normal text-[#B08F36]">
                          {currentHeadline.italic}
                        </span>
                      )}
                    </motion.h1>
                  </AnimatePresence>
                </div>

                <p className="mt-4 max-w-xl text-base leading-relaxed text-[#4A5568] sm:text-lg">
                  {primaryHeadingSlide.subheadline}
                </p>
              </motion.div>

              {/* Hero Actions */}
              <motion.div
                initial={{opacity: 0, y: 16}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.6, delay: 0.14, ease: HERO_EASE}}
                className="mt-8 flex flex-wrap items-center gap-3.5"
              >
                <a
                  href={homepage.heroPrimaryCtaLink}
                  onClick={(e) => handleNav(e, homepage.heroPrimaryCtaLink)}
                  className="group inline-flex items-center gap-2.5 bg-[#182B52] px-7 py-4 text-xs font-extrabold uppercase tracking-wider text-white shadow-md transition-all duration-200 hover:bg-[#C6A449] hover:text-[#182B52] hover:-translate-y-0.5"
                >
                  <span>{t(homepage.heroPrimaryCtaText, lang)}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </a>

                <a
                  href={homepage.heroSecondaryCtaLink}
                  onClick={(e) => handleNav(e, homepage.heroSecondaryCtaLink)}
                  className="inline-flex items-center gap-2 border border-[#182B52]/25 bg-white px-6 py-4 text-xs font-bold uppercase tracking-wider text-[#182B52] transition-all duration-200 hover:border-[#C6A449] hover:bg-[#F7F9FC]"
                >
                  <span>{t(homepage.heroSecondaryCtaText, lang)}</span>
                </a>

                {contact.whatsappNumber.trim() !== '' && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 border border-[#25D366]/50 bg-[#25D366]/10 px-5 py-4 text-xs font-bold uppercase tracking-wider text-[#167A3D] transition-all duration-200 hover:bg-[#25D366] hover:text-white hover:-translate-y-0.5"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>{labels.whatsappUs}</span>
                  </a>
                )}
              </motion.div>

              {/* Direct Verified Quick Strip */}
              <div className="mt-9 grid grid-cols-1 gap-4 border-t border-[#182B52]/10 pt-6 sm:grid-cols-2">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A449]" aria-hidden="true" />
                  <div className="text-xs leading-relaxed text-[#4A5568]">
                    <span className="block font-semibold text-[#182B52]">
                      Anowara, Chattogram
                    </span>
                    <span>China Economic Zone, Tunnel Road, Boirag-4376</span>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A449]" aria-hidden="true" />
                  <div className="text-xs leading-relaxed text-[#4A5568]">
                    <span className="block font-semibold text-[#182B52]">
                      {labels.officePhoneLabel} &amp; {labels.chairmanPhoneLabel}
                    </span>
                    <span className="tabular-nums">
                      {contact.officePhone} · {contact.chairmanPhone}
                    </span>
                  </div>
                </div>
              </div>

              {/* Slide Progress Indicator & Controls */}
              <div className="mt-7 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  {slides.map((slide, idx) => {
                    const isCurrent = idx === activeSlide;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() => setActiveSlide(idx)}
                        aria-label={`View slide ${idx + 1}`}
                        className="group flex items-center gap-2 py-1 focus:outline-none"
                      >
                        <span
                          className={`font-mono text-xs font-bold tabular-nums transition-colors ${
                            isCurrent ? 'text-[#182B52]' : 'text-[#525B68]/60 group-hover:text-[#182B52]'
                          }`}
                        >
                          {slide.indexLabel}
                        </span>
                        <span
                          className={`h-[2.5px] transition-all duration-300 ${
                            isCurrent ? 'w-11 bg-[#C6A449]' : 'w-5 bg-[#182B52]/20 group-hover:bg-[#182B52]/45'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous hero slide"
                    className="inline-flex h-10 w-10 items-center justify-center border border-[#182B52]/20 bg-white text-[#182B52] transition-colors hover:border-[#182B52] hover:bg-[#182B52] hover:text-white"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next hero slide"
                    className="inline-flex h-10 w-10 items-center justify-center border border-[#182B52]/20 bg-white text-[#182B52] transition-colors hover:border-[#182B52] hover:bg-[#182B52] hover:text-white"
                  >
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right Dynamic Photography Stage + Prominent Floating MTH Logo Crest */}
            <motion.div
              initial={{opacity: 0, scale: 0.97}}
              animate={{opacity: 1, scale: 1}}
              transition={{duration: 0.75, delay: 0.15, ease: HERO_EASE}}
              className="relative lg:col-span-6"
            >
              {/* Rotating Outer Geometric Gold Frame Seal */}
              <div className="relative border border-[#C6A449]/45 bg-white p-2.5 shadow-2xl">
                <span className="pointer-events-none absolute -top-1.5 -left-1.5 z-20 h-6 w-6 border-t-2 border-l-2 border-[#C6A449]" />
                <span className="pointer-events-none absolute -right-1.5 -bottom-1.5 z-20 h-6 w-6 border-r-2 border-b-2 border-[#C6A449]" />

                <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#EEF2F8] sm:aspect-[16/11] lg:h-[490px] lg:aspect-auto">
                  <AnimatePresence mode="sync">
                    <motion.img
                      key={currentSlide.id}
                      src={currentSlide.image}
                      alt={currentSlide.kicker || t(company.name, lang)}
                      initial={{opacity: 0}}
                      animate={{opacity: 1}}
                      exit={{opacity: 0}}
                      transition={{duration: 0.85, ease: 'easeInOut'}}
                      className="animate-mth-kenburns absolute inset-0 h-full w-full object-cover"
                    />
                  </AnimatePresence>
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#182B52]/40 via-transparent to-transparent"
                    aria-hidden="true"
                  />
                </div>

                {/* Floating Prominent MTH Logo Crest Badge */}
                <div className="animate-mth-float mt-4 flex items-center gap-4 border border-[#C6A449]/50 bg-white/95 p-3.5 shadow-xl backdrop-blur-md sm:absolute sm:-bottom-7 sm:left-6 sm:z-20 sm:mt-0">
                  <div className="relative flex h-20 w-20 shrink-0 items-center justify-center border border-[#C6A449]/40 bg-white p-1">
                    <img
                      src={settings.logoUrl || '/assets/aistudio/MTH_Logo_005f69c5.jpg'}
                      alt={`${t(company.name, lang)} official crest`}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="pr-2">
                    <p className="font-display text-sm font-extrabold text-[#182B52]">
                      {t(company.name, lang)}
                    </p>
                    <p className="mt-0.5 font-serif text-xs italic font-semibold text-[#B08F36]">
                      {t(siteData.chairman.name, lang)} · {t(siteData.chairman.designation, lang)}
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate('/about')}
                      className="mt-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#182B52] underline decoration-[#C6A449] underline-offset-4 hover:text-[#C6A449]"
                    >
                      {labels.navAbout} →
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Calm, Slow-Gliding Architectural Marquee Band (No Slogan) */}
      <ArchitecturalMarquee items={marqueeTopics} tone="light" />
    </>
  );
}
