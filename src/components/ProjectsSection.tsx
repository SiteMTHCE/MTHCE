import {useState, useMemo} from 'react';
import {ArrowUpRight, CheckCircle2, HardHat, Info, MapPin} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import type {LangCode, ProjectEntry, SiteData} from '../types/site';
import {t, UI_LABELS} from '../lib/i18n';
import {SpotlightCard} from './SpotlightCard';
import {BubbleHeading, RevealBlock} from './MotionPrimitives';

interface ProjectsSectionProps {
  siteData: SiteData;
  lang: LangCode;
  onSelectProject: (project: ProjectEntry) => void;
  onViewAll?: () => void;
}

export function ProjectsSection({
  siteData,
  lang,
  onSelectProject,
  onViewAll,
}: ProjectsSectionProps) {
  const labels = UI_LABELS[lang];
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const publishedProjects = useMemo(
    () =>
      [...siteData.projects]
        .filter((p) => p.published)
        .sort((a, b) => a.order - b.order),
    [siteData.projects],
  );

  const completedProjects = useMemo(
    () => publishedProjects.filter((p) => p.status !== 'ongoing'),
    [publishedProjects],
  );

  const ongoingProjects = useMemo(
    () => publishedProjects.filter((p) => p.status === 'ongoing'),
    [publishedProjects],
  );

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    for (const proj of completedProjects) {
      map.set(proj.category.en, t(proj.category, lang));
    }
    return Array.from(map.entries());
  }, [completedProjects, lang]);

  const filteredCompletedProjects = useMemo(() => {
    if (selectedCategory === 'ALL') return completedProjects;
    return completedProjects.filter((p) => p.category.en === selectedCategory);
  }, [completedProjects, selectedCategory]);

  const ongoingTitle = siteData.homepage.ongoingProjectsSectionTitle
    ? t(siteData.homepage.ongoingProjectsSectionTitle, lang)
    : labels.ongoingProjectsLabel;

  const ongoingSubtitle = siteData.homepage.ongoingProjectsSectionSubtitle
    ? t(siteData.homepage.ongoingProjectsSectionSubtitle, lang)
    : lang === 'bn'
      ? 'বর্তমানে মাঠে চলমান সিভিল, স্টিল স্ট্রাকচার, মেকানিক্যাল এবং অবকাঠামো প্রকল্পসমূহ।'
      : 'Active civil, structural steel, mechanical, and infrastructure contracts currently under site execution.';

  const renderProjectCard = (project: ProjectEntry, idx: number, isOngoing: boolean) => (
    <motion.div
      key={project.id}
      layout
      initial={{opacity: 0, y: 22}}
      animate={{opacity: 1, y: 0}}
      exit={{opacity: 0, scale: 0.96}}
      transition={{duration: 0.42, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1]}}
    >
      <SpotlightCard className="group relative flex h-full flex-col border border-[#182B52]/12 bg-[#F6F8FB]/70">
        <span
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[3px] origin-left scale-x-0 bg-[#C6A449] transition-transform duration-300 group-hover:scale-x-100"
          aria-hidden="true"
        />

        <div className="flex h-full flex-col justify-between bg-white">
          <div>
            <button
              type="button"
              onClick={() => onSelectProject(project)}
              className="relative block aspect-[16/10] w-full overflow-hidden bg-[#EEF2F8] text-left focus:outline-none"
              aria-label={`View details for ${t(project.title, lang)}`}
            >
              <img
                src={project.images[0] || '/images/projects/umpl-1.jpg'}
                alt={t(project.title, lang)}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#182B52]/55 via-transparent to-transparent opacity-55 transition-opacity duration-300 group-hover:opacity-75"
                aria-hidden="true"
              />
              <span
                className={`absolute bottom-3 left-3 inline-flex items-center gap-1.5 border px-3 py-1 font-mono text-[11px] font-semibold shadow-xs ${
                  isOngoing
                    ? 'border-[#C6A449] bg-[#182B52] text-[#C6A449]'
                    : 'border-[#C6A449]/50 bg-white/95 text-[#182B52]'
                }`}
              >
                {isOngoing ? (
                  <HardHat className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#B08F36]" aria-hidden="true" />
                )}
                <span>
                  {project.isIllustrative
                    ? labels.illustrativeBadge
                    : isOngoing
                      ? labels.ongoingProjectBadge
                      : labels.completedProjectBadge}
                </span>
              </span>
              <span className="absolute top-3 right-3 inline-flex h-10 w-10 items-center justify-center bg-[#C6A449] text-[#182B52] opacity-0 transition-all duration-300 group-hover:opacity-100">
                <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
              </span>
            </button>

            <div className="p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#B08F36]">
                  {t(project.category, lang)}
                </p>
                {t(project.dateLabel, lang) && (
                  <span className="font-mono text-[11px] font-medium tabular-nums text-[#525B68]">
                    {t(project.dateLabel, lang)}
                  </span>
                )}
              </div>

              <BubbleHeading
                as="h3"
                className="mt-2 font-display text-xl font-bold tracking-tight text-[#182B52] sm:text-2xl"
              >
                <button
                  type="button"
                  onClick={() => onSelectProject(project)}
                  className="text-left transition-colors hover:text-[#B08F36]"
                >
                  {t(project.title, lang)}
                </button>
              </BubbleHeading>

              <p className="mt-3 text-sm leading-relaxed text-[#525B68]">
                {t(project.shortDescription, lang)}
              </p>
            </div>
          </div>

          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[#182B52]/10 px-7 py-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525B68]">
              <MapPin className="h-3.5 w-3.5 text-[#C6A449]" aria-hidden="true" />
              <span>{t(project.location, lang)}</span>
            </span>

            <button
              type="button"
              onClick={() => onSelectProject(project)}
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#182B52] transition-colors group-hover:text-[#B08F36]"
            >
              <span>{labels.learnMore}</span>
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </SpotlightCard>
    </motion.div>
  );

  return (
    <section id="projects" className="border-b border-[#182B52]/10 bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Part 1: Completed Projects Header */}
        <RevealBlock className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <div className="flex items-center gap-3">
              <span className="h-[2px] w-8 bg-[#C6A449]" aria-hidden="true" />
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#B08F36]">
                {labels.completedProjectBadge}
              </p>
            </div>
            <BubbleHeading
              as="h2"
              className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#182B52] sm:text-4xl text-balance"
            >
              {t(siteData.homepage.projectsSectionTitle, lang)}{' '}
              <span className="font-serif italic font-semibold text-[#B08F36]">
                {lang === 'bn' ? '— প্রকৌশল উৎকর্ষ' : '— Visual Showcase'}
              </span>
            </BubbleHeading>
          </div>
          <div className="lg:col-span-6">
            <p className="text-base leading-relaxed text-[#525B68]">
              {t(siteData.homepage.projectsSectionSubtitle, lang)}
            </p>
          </div>
        </RevealBlock>

        {/* Transparent Notice when any published project uses stock illustrative imagery */}
        {publishedProjects.some((p) => p.isIllustrative) && (
          <RevealBlock delay={0.08} className="mt-7 flex items-start gap-3 border border-[#C6A449]/40 bg-[#F6F8FB] px-5 py-3.5 text-xs leading-relaxed text-[#222831] sm:text-sm">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A449]" aria-hidden="true" />
            <p>{t(siteData.homepage.projectsIllustrativeNotice, lang)}</p>
          </RevealBlock>
        )}

        {/* Interactive Category Filter Tabs for Completed Projects */}
        {completedProjects.length > 0 && (
          <div
            role="tablist"
            aria-label="Filter completed projects by category"
            className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-b border-[#182B52]/12"
          >
            <button
              role="tab"
              type="button"
              aria-selected={selectedCategory === 'ALL'}
              onClick={() => setSelectedCategory('ALL')}
              className={`relative pb-3.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                selectedCategory === 'ALL'
                  ? 'text-[#182B52]'
                  : 'text-[#525B68] hover:text-[#182B52]'
              }`}
            >
              {labels.allCategories}
              {selectedCategory === 'ALL' && (
                <motion.span
                  layoutId="mth-project-tab-bar"
                  transition={{type: 'spring', stiffness: 420, damping: 32}}
                  className="absolute inset-x-0 -bottom-px h-[2.5px] bg-[#C6A449]"
                  aria-hidden="true"
                />
              )}
            </button>

            {categories.map(([key, display]) => {
              const active = selectedCategory === key;
              return (
                <button
                  key={key}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(key)}
                  className={`relative pb-3.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                    active ? 'text-[#182B52]' : 'text-[#525B68] hover:text-[#182B52]'
                  }`}
                >
                  {display}
                  {active && (
                    <motion.span
                      layoutId="mth-project-tab-bar"
                      transition={{type: 'spring', stiffness: 420, damping: 32}}
                      className="absolute inset-x-0 -bottom-px h-[2.5px] bg-[#C6A449]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Completed Projects Grid */}
        <motion.div layout className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filteredCompletedProjects.map((project, idx) =>
              renderProjectCard(project, idx, false),
            )}
          </AnimatePresence>
        </motion.div>

        {/* Part 2: Running & Ongoing Projects Portion (Same Card Architecture) */}
        <div
          id="ongoing-projects"
          className="mt-20 border-t border-[#182B52]/12 pt-16"
        >
          <RevealBlock className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-6">
              <div className="flex items-center gap-3">
                <span className="h-[2px] w-8 bg-[#C6A449]" aria-hidden="true" />
                <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#B08F36]">
                  <HardHat className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{labels.ongoingProjectBadge}</span>
                </p>
              </div>
              <BubbleHeading
                as="h2"
                className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#182B52] sm:text-4xl text-balance"
              >
                {ongoingTitle}{' '}
                <span className="font-serif italic font-semibold text-[#B08F36]">
                  {lang === 'bn' ? '— সক্রিয় মাঠ পর্যায়ে' : '— Active Execution'}
                </span>
              </BubbleHeading>
            </div>
            <div className="lg:col-span-6">
              <p className="text-base leading-relaxed text-[#525B68]">
                {ongoingSubtitle}
              </p>
            </div>
          </RevealBlock>

          {ongoingProjects.length > 0 ? (
            <motion.div layout className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {ongoingProjects.map((project, idx) =>
                  renderProjectCard(project, idx, true),
                )}
              </AnimatePresence>
            </motion.div>
          ) : (
            <RevealBlock className="mt-8 border border-[#182B52]/12 bg-[#F6F8FB] p-8 text-center">
              <HardHat className="mx-auto h-7 w-7 text-[#C6A449]" aria-hidden="true" />
              <p className="mt-3 font-display text-base font-bold text-[#182B52]">
                {lang === 'bn'
                  ? 'চলমান প্রকল্পের তালিকা শিগগিরই আপডেট করা হবে'
                  : 'Running & Ongoing Project Records'}
              </p>
              <p className="mx-auto mt-1.5 max-w-xl text-sm text-[#525B68]">
                {lang === 'bn'
                  ? 'অ্যাডমিন প্যানেল থেকে কোনো প্রকল্প "Running & Ongoing" হিসেবে যুক্ত করলে তা এখানে সম্পন্ন প্রকল্পের মতোই কার্ড আকারে প্রদর্শিত হবে।'
                  : 'Projects added or marked as "Running & Ongoing" in the Admin Panel appear here automatically with full site details and gallery view.'}
              </p>
            </RevealBlock>
          )}
        </div>

        {onViewAll && (
          <RevealBlock className="mt-12 flex justify-center">
            <button
              type="button"
              onClick={onViewAll}
              className="group inline-flex items-center gap-2 border border-[#182B52] bg-white px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-[#182B52] transition-all duration-200 hover:bg-[#182B52] hover:text-white"
            >
              <span>{labels.viewAllProjects}</span>
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </button>
          </RevealBlock>
        )}
      </div>
    </section>
  );
}
