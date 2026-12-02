import {useState} from 'react';
import {ArrowLeft, ArrowRight, ArrowUpRight} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import type {LangCode, ServiceEntry, SiteData} from '../types/site';
import {t, UI_LABELS} from '../lib/i18n';
import {SpotlightCard} from './SpotlightCard';
import {BubbleHeading, RevealBlock, StaggerGrid, StaggerItem} from './MotionPrimitives';

interface ServicesSectionProps {
  siteData: SiteData;
  lang: LangCode;
  onSelectService: (service: ServiceEntry) => void;
  showAll?: boolean;
  onViewAll?: () => void;
}

export function ServicesSection({
  siteData,
  lang,
  onSelectService,
  showAll = true,
  onViewAll,
}: ServicesSectionProps) {
  const labels = UI_LABELS[lang];
  const published = [...siteData.services]
    .filter((s) => s.published)
    .sort((a, b) => a.order - b.order);

  const [pageIndex, setPageIndex] = useState(0);
  const [expandedGrid, setExpandedGrid] = useState(showAll);
  const pageSize = 4;
  const totalPages = Math.max(1, Math.ceil(published.length / pageSize));
  const safePageIndex = pageIndex % totalPages;

  const displayedServices = expandedGrid
    ? published
    : published.slice(safePageIndex * pageSize, safePageIndex * pageSize + pageSize);

  const handlePrev = () => {
    setPageIndex((prev) => (prev - 1 + totalPages) % totalPages);
  };

  const handleNext = () => {
    setPageIndex((prev) => (prev + 1) % totalPages);
  };

  return (
    <section id="services" className="border-b border-[#182B52]/10 bg-[#F6F8FB] py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <RevealBlock className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="h-[2px] w-8 bg-[#C6A449]" aria-hidden="true" />
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#B08F36]">
                {labels.navServices}
              </p>
            </div>
            <BubbleHeading
              as="h2"
              className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#182B52] sm:text-4xl text-balance"
            >
              {t(siteData.homepage.servicesSectionTitle, lang)}{' '}
              <span className="font-serif italic font-semibold text-[#B08F36]">
                {lang === 'bn' ? '— নির্ভুল মানদণ্ডে' : '— Engineered to Last'}
              </span>
            </BubbleHeading>
            <p className="mt-3 text-base leading-relaxed text-[#525B68]">
              {t(siteData.homepage.servicesSectionSubtitle, lang)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!showAll && totalPages > 1 && !expandedGrid && (
              <div className="flex items-center gap-2">
                <span className="mr-1 font-mono text-xs font-semibold tabular-nums text-[#525B68]">
                  0{safePageIndex + 1} / 0{totalPages}
                </span>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous services"
                  className="inline-flex h-10 w-10 items-center justify-center border border-[#182B52]/20 bg-white text-[#182B52] transition-colors hover:border-[#182B52] hover:bg-[#182B52] hover:text-white"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next services"
                  className="inline-flex h-10 w-10 items-center justify-center border border-[#182B52]/20 bg-white text-[#182B52] transition-colors hover:border-[#182B52] hover:bg-[#182B52] hover:text-white"
                >
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}

            {!showAll && published.length > pageSize && (
              <button
                type="button"
                onClick={() => setExpandedGrid((prev) => !prev)}
                className="border border-[#182B52]/20 bg-white px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#182B52] transition-colors hover:border-[#C6A449] hover:text-[#B08F36]"
              >
                {expandedGrid
                  ? lang === 'bn'
                    ? 'স্লাইডার ভিউ'
                    : 'Carousel View'
                  : lang === 'bn'
                    ? `সব ${published.length}টি সেবা দেখুন`
                    : `Show All (${published.length})`}
              </button>
            )}
          </div>
        </RevealBlock>

        <AnimatePresence mode="wait">
          <motion.div
            key={`${expandedGrid ? 'all' : safePageIndex}`}
            initial={{opacity: 0, y: 18}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: -12}}
            transition={{duration: 0.38, ease: [0.16, 1, 0.3, 1]}}
          >
            <StaggerGrid
              className={`mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 ${
                expandedGrid ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
              }`}
            >
              {displayedServices.map((service) => {
                const indexNumber =
                  published.findIndex((item) => item.id === service.id) + 1;
                const formattedIdx = String(indexNumber).padStart(2, '0');

                return (
                  <StaggerItem key={service.id} className="flex">
                    <SpotlightCard className="group relative flex w-full flex-col border border-[#182B52]/10 bg-white">
                      <span
                        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[3px] origin-left scale-x-0 bg-[#C6A449] transition-transform duration-300 group-hover:scale-x-100"
                        aria-hidden="true"
                      />

                      <div className="flex h-full flex-col justify-between">
                        <div>
                          <button
                            type="button"
                            onClick={() => onSelectService(service)}
                            className="relative block aspect-[16/10] w-full overflow-hidden bg-[#EEF2F8] text-left focus:outline-none"
                          >
                            <img
                              src={service.image}
                              alt={t(service.title, lang)}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                            />
                            <div
                              className="absolute inset-0 bg-gradient-to-t from-[#182B52]/40 via-transparent to-transparent opacity-40 transition-opacity duration-300 group-hover:opacity-70"
                              aria-hidden="true"
                            />
                            <span className="absolute top-3 left-3 border border-[#C6A449]/60 bg-white/95 px-2.5 py-1 font-mono text-xs font-bold tabular-nums text-[#182B52] shadow-xs">
                              {formattedIdx}
                            </span>
                          </button>

                          <div className="p-6">
                            <BubbleHeading
                              as="h3"
                              className="font-display text-lg font-bold leading-snug tracking-tight text-[#182B52] transition-colors group-hover:text-[#B08F36]"
                            >
                              <button
                                type="button"
                                onClick={() => onSelectService(service)}
                                className="text-left focus:outline-none"
                              >
                                {t(service.title, lang)}
                              </button>
                            </BubbleHeading>
                            <p className="mt-2.5 text-sm leading-relaxed text-[#525B68]">
                              {t(service.shortDescription, lang)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-auto border-t border-[#182B52]/8 px-6 py-4">
                          <button
                            type="button"
                            onClick={() => onSelectService(service)}
                            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#182B52] transition-colors group-hover:text-[#B08F36]"
                          >
                            <span>{labels.learnMore}</span>
                            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </button>
                        </div>
                      </div>
                    </SpotlightCard>
                  </StaggerItem>
                );
              })}
            </StaggerGrid>
          </motion.div>
        </AnimatePresence>

        {onViewAll && (
          <RevealBlock className="mt-12 flex justify-center">
            <button
              type="button"
              onClick={onViewAll}
              className="group inline-flex items-center gap-2 border border-[#182B52] bg-white px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-[#182B52] transition-all duration-200 hover:bg-[#182B52] hover:text-white"
            >
              <span>{labels.viewAllServices}</span>
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </button>
          </RevealBlock>
        )}
      </div>
    </section>
  );
}
