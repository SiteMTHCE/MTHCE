import {useMemo} from 'react';
import {Building2, Quote} from 'lucide-react';
import type {LangCode, SiteData} from '../types/site';
import {t, UI_LABELS} from '../lib/i18n';
import {SpotlightCard} from './SpotlightCard';
import {BubbleHeading, RevealBlock, StaggerGrid, StaggerItem} from './MotionPrimitives';

interface ClientReviewsSectionProps {
  siteData: SiteData;
  lang: LangCode;
}

export function ClientReviewsSection({siteData, lang}: ClientReviewsSectionProps) {
  const labels = UI_LABELS[lang];
  const reviews = useMemo(
    () =>
      [...(siteData.clientReviews || [])]
        .filter((r) => r.published)
        .sort((a, b) => a.order - b.order),
    [siteData.clientReviews],
  );

  const sectionTitle = siteData.homepage.clientReviewsTitle
    ? t(siteData.homepage.clientReviewsTitle, lang)
    : labels.clientReviewsLabel;

  const sectionSubtitle = siteData.homepage.clientReviewsSubtitle
    ? t(siteData.homepage.clientReviewsSubtitle, lang)
    : lang === 'bn'
      ? 'দেশের শীর্ষস্থানীয় শিল্প প্রতিষ্ঠান, বিদ্যুৎকেন্দ্র ও অবকাঠামো অংশীদারদের মূল্যবান মতামত।'
      : 'Endorsements and feedback from industrial leaders, power plant operators, and infrastructure partners across Bangladesh.';

  return (
    <section
      id="client-reviews"
      className="border-b border-[#182B52]/10 bg-[#F6F8FB] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <RevealBlock className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <div className="flex items-center gap-3">
              <span className="h-[2px] w-8 bg-[#C6A449]" aria-hidden="true" />
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#B08F36]">
                {lang === 'bn' ? 'ক্লায়েন্ট মতামত' : 'Client Endorsements'}
              </p>
            </div>
            <BubbleHeading
              as="h2"
              className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#182B52] sm:text-4xl text-balance"
            >
              {sectionTitle}{' '}
              <span className="font-serif italic font-semibold text-[#B08F36]">
                {lang === 'bn' ? '— আস্থার প্রতিফলন' : '— Proven Trust'}
              </span>
            </BubbleHeading>
          </div>
          <div className="lg:col-span-6">
            <p className="text-base leading-relaxed text-[#525B68]">
              {sectionSubtitle}
            </p>
          </div>
        </RevealBlock>

        {reviews.length > 0 ? (
          <StaggerGrid className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((rev) => {
              const companyName = t(rev.companyName, lang);
              const comment = t(rev.comment, lang);
              const reviewerName = t(rev.reviewerName, lang);
              const reviewerRole = t(rev.reviewerRole, lang);
              const projectName = t(rev.projectName, lang);

              return (
                <StaggerItem key={rev.id} className="flex">
                  <SpotlightCard className="group relative flex w-full flex-col justify-between border border-[#182B52]/12 bg-white p-7">
                    <span
                      className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[3px] origin-left scale-x-0 bg-[#C6A449] transition-transform duration-300 group-hover:scale-x-100"
                      aria-hidden="true"
                    />

                    <div>
                      {/* Client Company Logo & Name */}
                      <div className="flex items-center gap-4 border-b border-[#182B52]/10 pb-5">
                        <div className="flex h-14 w-20 shrink-0 items-center justify-center border border-[#C6A449]/40 bg-[#F6F8FB] p-1.5">
                          {rev.companyLogo ? (
                            <img
                              src={rev.companyLogo}
                              alt={`${companyName} logo`}
                              referrerPolicy="no-referrer"
                              loading="lazy"
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <Building2 className="h-6 w-6 text-[#182B52]/60" aria-hidden="true" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-display text-base font-extrabold leading-snug text-[#182B52]">
                            {companyName}
                          </h3>
                          {projectName && (
                            <p className="mt-0.5 font-mono text-[11px] font-medium text-[#B08F36]">
                              {projectName}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Review Quote */}
                      <div className="mt-5">
                        <Quote className="h-5 w-5 text-[#C6A449]" aria-hidden="true" />
                        <p className="mt-2.5 text-sm leading-relaxed text-[#222831] sm:text-[15px]">
                          “{comment}”
                        </p>
                      </div>
                    </div>

                    {(reviewerName || reviewerRole) && (
                      <div className="mt-6 border-t border-[#182B52]/10 pt-4 text-xs">
                        {reviewerName && (
                          <span className="font-bold text-[#182B52]">{reviewerName}</span>
                        )}
                        {reviewerName && reviewerRole && (
                          <span className="mx-1.5 text-[#525B68]" aria-hidden="true">
                            ·
                          </span>
                        )}
                        {reviewerRole && (
                          <span className="text-[#525B68]">{reviewerRole}</span>
                        )}
                      </div>
                    )}
                  </SpotlightCard>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        ) : (
          <RevealBlock className="mt-10 border border-[#182B52]/12 bg-white p-8 text-center">
            <Quote className="mx-auto h-7 w-7 text-[#C6A449]" aria-hidden="true" />
            <p className="mt-3 font-display text-base font-bold text-[#182B52]">
              {lang === 'bn'
                ? 'সম্মানিত ক্লায়েন্ট রিভিউ সেকশন'
                : 'Client Endorsements & Partner Reviews'}
            </p>
            <p className="mx-auto mt-1.5 max-w-xl text-sm text-[#525B68]">
              {lang === 'bn'
                ? 'অ্যাডমিন প্যানেলের "Client Reviews" থেকে ক্লায়েন্ট কোম্পানির লোগো এবং মন্তব্য যুক্ত করলে তা এখানে প্রদর্শিত হবে।'
                : 'Add reputed client company logos and feedback comments from the Admin Panel to showcase verified partner endorsements here.'}
            </p>
          </RevealBlock>
        )}
      </div>
    </section>
  );
}
