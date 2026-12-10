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
  const {homepage, company, contact, services, projects} = siteData;
  const labels = UI_LABELS[lang];
  const [activeSlide, setActiveSlide] = useState(0);
  const [activeHeadlineIdx, setActiveHeadlineIdx] = useState(0);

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

  // Full-bleed background reel: use Admin-curated list if non-empty, otherwise pull all site photos automatically
  const backgroundImages = useMemo(() => {
    const customList = (homepage.heroBackgroundImages || [])
      .map((u) => u.trim())
      .filter(Boolean);
    if (customList.length > 0) {
      return Array.from(new Set(customList));
    }

    const collected: string[] = [];
    const pushUrl = (u?: string) => {
      const clean = (u || '').trim();
      if (clean && !collected.includes(clean)) {
        collected.push(clean);
      }
    };

    pushUrl(homepage.heroBackgroundImage);
    pushUrl(homepage.aboutImage);
    projects
      .filter((p) => p.published)
      .forEach((p) => {
        (p.images || []).forEach(pushUrl);
      });
    services
      .filter((s) => s.published)
      .forEach((s) => pushUrl(s.image));

    if (collected.length === 0) {
      collected.push('/images/hero/hero-construction.jpg');
    }
    return collected;
  }, [homepage.heroBackgroundImages, homepage.heroBackgroundImage, homepage.aboutImage, projects, services]);

  // Continuous slow-motion background reel cycle
  useEffect(() => {
    if (backgroundImages.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % backgroundImages.length);
    }, 5800);
    return () => window.clearInterval(timer);
  }, [backgroundImages.length]);

  const safeSlideIdx = activeSlide % backgroundImages.length;
  const currentBgUrl = backgroundImages[safeSlideIdx] || backgroundImages[0];

  // Subtle alternating slow-motion pan directions for a video-like feel
  const panDirection = safeSlideIdx % 2 === 0 ? {x: '-1.5%', y: '-1%'} : {x: '1.5%', y: '-1%'};

  const handleNav = (e: React.MouseEvent, link: string) => {
    if (link.startsWith('/')) {
      e.preventDefault();
      onNavigate(link);
    }
  };

  const goPrev = () => {
    setActiveSlide((prev) => (prev - 1 + backgroundImages.length) % backgroundImages.length);
  };

  const goNext = () => {
    setActiveSlide((prev) => (prev + 1) % backgroundImages.length);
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
      {/* Full-Bleed Slow-Motion Video-Style Background Hero */}
      <section className="relative overflow-hidden border-b border-[#182B52]/15 bg-[#0F1B35] text-white">
        {/* Continuous Slow-Motion Background Photography Reel */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <AnimatePresence mode="sync">
            <motion.img
              key={`${safeSlideIdx}-${currentBgUrl}`}
              src={currentBgUrl}
              alt=""
              initial={{opacity: 0, scale: 1.0, x: 0, y: 0}}
              animate={{
                opacity: 1,
                scale: 1.11,
                x: panDirection.x,
                y: panDirection.y,
              }}
              exit={{opacity: 0}}
              transition={{
                opacity: {duration: 1.6, ease: 'easeInOut'},
                scale: {duration: 8.5, ease: 'linear'},
                x: {duration: 8.5, ease: 'linear'},
                y: {duration: 8.5, ease: 'linear'},
              }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </AnimatePresence>

          {/* Architectural Dark-Navy Contrast Scrim */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B152C]/92 via-[#122244]/80 to-[#182B52]/58" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B152C]/75 via-transparent to-[#0B152C]/35" />

          {/* Ultra-Subtle Architectural Grid Overlay */}
          <div
            className="absolute inset-0 opacity-[0.16]"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
              backgroundSize: '64px 64px',
            }}
          />
        </div>

        <div className="relative mx-auto max-w-7xl px-6 pt-6 pb-10 sm:pt-8 sm:pb-12 lg:px-10 lg:pt-10 lg:pb-14">
          <div className="max-w-3xl">
            <motion.div
              initial={{opacity: 0, y: 14}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.6, ease: HERO_EASE}}
            >
              {/* Kicker Line: Compact top spacing; company name & Est. year hidden on mobile */}
              <div className="inline-flex items-center gap-3 border-b border-[#C6A449]/70 pb-2">
                <span className="font-mono text-xs font-bold tabular-nums text-[#E2C26B]">
                  {String(safeHeadlineIdx + 1).padStart(2, '0')}
                </span>
                <span className="h-[2px] w-5 bg-[#C6A449]/75 sm:hidden" aria-hidden="true" />
                <span className="hidden h-3 w-px bg-white/25 sm:inline-block" aria-hidden="true" />
                <span className="hidden font-mono text-xs font-semibold uppercase tracking-[0.18em] text-white/90 sm:inline">
                  {t(company.name, lang)}
                </span>
                {company.establishmentYear.trim() !== '' && (
                  <span className="hidden font-mono text-xs text-white/75 sm:inline">
                    · {labels.establishedPrefix} {company.establishmentYear}
                  </span>
                )}
              </div>

              {/* Rotating Hero Vision Headline (changes every 5 seconds with gentle motion) */}
              <div className="mt-4 flex min-h-[108px] items-center sm:mt-5 sm:min-h-[130px] lg:min-h-[144px]">
                <AnimatePresence mode="wait">
                  <motion.h1
                    key={`${lang}-${safeHeadlineIdx}-${currentHeadline.prefix}`}
                    initial={{opacity: 0, y: 14}}
                    animate={{opacity: 1, y: 0}}
                    exit={{opacity: 0, y: -12}}
                    transition={{duration: 0.52, ease: HERO_EASE}}
                    className="font-display text-[clamp(1.85rem,3.6vw,3.15rem)] font-extrabold leading-[1.14] tracking-[-0.02em] text-white text-balance drop-shadow-sm"
                  >
                    <span>{currentHeadline.prefix} </span>
                    {currentHeadline.italic && (
                      <span className="block font-serif text-[1.12em] font-semibold italic tracking-normal text-[#E5C66E]">
                        {currentHeadline.italic}
                      </span>
                    )}
                  </motion.h1>
                </AnimatePresence>
              </div>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
                {t(homepage.heroSubheadline, lang)}
              </p>
            </motion.div>

            {/* Hero Actions */}
            <motion.div
              initial={{opacity: 0, y: 16}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.6, delay: 0.12, ease: HERO_EASE}}
              className="mt-7 flex flex-wrap items-center gap-3.5"
            >
              <a
                href={homepage.heroPrimaryCtaLink}
                onClick={(e) => handleNav(e, homepage.heroPrimaryCtaLink)}
                className="group inline-flex items-center gap-2.5 bg-[#C6A449] px-7 py-4 text-xs font-extrabold uppercase tracking-wider text-[#101D3B] shadow-md transition-all duration-200 hover:bg-[#E2C26B] hover:-translate-y-0.5"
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
                className="inline-flex items-center gap-2 border border-white/35 bg-white/10 px-6 py-4 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-xs transition-all duration-200 hover:border-[#C6A449] hover:bg-white/20"
              >
                <span>{t(homepage.heroSecondaryCtaText, lang)}</span>
              </a>

              {contact.whatsappNumber.trim() !== '' && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-[#25D366]/70 bg-[#25D366]/15 px-5 py-4 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-xs transition-all duration-200 hover:bg-[#25D366] hover:text-white hover:-translate-y-0.5"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>{labels.whatsappUs}</span>
                </a>
              )}
            </motion.div>

            {/* Direct Verified Quick Strip */}
            <div className="mt-8 grid grid-cols-1 gap-4 border-t border-white/15 pt-5 sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A449]" aria-hidden="true" />
                <div className="text-xs leading-relaxed text-white/80">
                  <span className="block font-semibold text-white">
                    Anowara, Chattogram
                  </span>
                  <span>China Economic Zone, Tunnel Road, Boirag-4376</span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A449]" aria-hidden="true" />
                <div className="text-xs leading-relaxed text-white/80">
                  <span className="block font-semibold text-white">
                    {labels.officePhoneLabel} &amp; {labels.chairmanPhoneLabel}
                  </span>
                  <span className="tabular-nums">
                    {contact.officePhone} · {contact.chairmanPhone}
                  </span>
                </div>
              </div>
            </div>

            {/* Subtle Background Reel Progress Indicators & Controls */}
            {backgroundImages.length > 1 && (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  {backgroundImages.map((_, idx) => {
                    const isCurrent = idx === safeSlideIdx;
                    return (
                      <button
                        key={`bg-reel-${idx}`}
                        type="button"
                        onClick={() => setActiveSlide(idx)}
                        aria-label={`View background photo ${idx + 1}`}
                        className="py-1 focus:outline-none"
                      >
                        <span
                          className={`block h-[3px] transition-all duration-300 ${
                            isCurrent
                              ? 'w-9 bg-[#C6A449]'
                              : 'w-4 bg-white/30 hover:bg-white/60'
                          }`}
                        />
                      </button>
                    );
                  })}
                  <span className="ml-2 font-mono text-[11px] font-semibold tabular-nums text-white/75">
                    {String(safeSlideIdx + 1).padStart(2, '0')} / {String(backgroundImages.length).padStart(2, '0')}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous background photo"
                    className="inline-flex h-8 w-8 items-center justify-center border border-white/25 bg-white/10 text-white transition-colors hover:border-[#C6A449] hover:bg-[#C6A449] hover:text-[#101D3B]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next background photo"
                    className="inline-flex h-8 w-8 items-center justify-center border border-white/25 bg-white/10 text-white transition-colors hover:border-[#C6A449] hover:bg-[#C6A449] hover:text-[#101D3B]"
                  >
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Calm, Slow-Gliding Architectural Marquee Band (No Slogan) */}
      <ArchitecturalMarquee items={marqueeTopics} tone="light" />
    </>
  );
}
