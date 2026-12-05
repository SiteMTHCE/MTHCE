import {useState, useEffect, type ReactNode} from 'react';
import {
  X,
  CheckCircle2,
  ArrowRight,
  MessageCircle,
  Mail,
  MapPin,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type {LangCode, ProjectEntry, ServiceEntry, SiteData} from '../types/site';
import {t, UI_LABELS} from '../lib/i18n';
import {buildWhatsAppUrl} from '../lib/whatsapp';

function ModalFrame({
  title,
  subtitle,
  onClose,
  maxWidth = 'max-w-2xl',
  children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  maxWidth?: string;
  children: ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A142B]/80 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={`relative max-h-[90vh] w-full ${maxWidth} overflow-y-auto border border-[#101D3B]/15 bg-white shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[#101D3B]/10 bg-white px-6 py-5 sm:px-8">
          <div>
            {subtitle && (
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#C6A449]">
                {subtitle}
              </p>
            )}
            <h3 className="mt-1 font-display text-xl font-bold text-[#101D3B] sm:text-2xl">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#101D3B]/15 text-[#101D3B] hover:border-[#C6A449] hover:text-[#C6A449]"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-6 sm:p-8">{children}</div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Service Detail Modal                                                       */
/* -------------------------------------------------------------------------- */

export function ServiceDetailModal({
  service,
  lang,
  onClose,
  onRequestQuote,
}: {
  service: ServiceEntry;
  lang: LangCode;
  onClose: () => void;
  onRequestQuote: (serviceTitle: string) => void;
}) {
  const labels = UI_LABELS[lang];
  const title = t(service.title, lang);
  const highlights =
    (service.highlights[lang] && service.highlights[lang].length > 0
      ? service.highlights[lang]
      : service.highlights.en) || [];

  return (
    <ModalFrame title={title} subtitle={labels.navServices} onClose={onClose}>
      <div className="overflow-hidden border border-[#101D3B]/10 bg-[#101D3B]">
        <img
          src={service.image}
          alt={title}
          className="aspect-[16/9] w-full object-cover"
        />
      </div>

      <p className="mt-6 text-base leading-relaxed text-[#222831]">
        {t(service.fullDescription, lang)}
      </p>

      {highlights.length > 0 && (
        <div className="mt-6 border border-[#101D3B]/10 bg-[#F5F6F8] p-5">
          <ul className="space-y-2.5">
            {highlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm font-medium text-[#101D3B]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A449]" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-7 flex justify-end border-t border-[#101D3B]/10 pt-5">
        <button
          type="button"
          onClick={() => onRequestQuote(title)}
          className="inline-flex items-center gap-2 bg-[#101D3B] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#C6A449] hover:text-[#101D3B]"
        >
          <span>{labels.getQuote}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </ModalFrame>
  );
}

/* -------------------------------------------------------------------------- */
/* Project Detail Modal (Supports Multi-Image Carousel)                       */
/* -------------------------------------------------------------------------- */

export function ProjectDetailModal({
  project,
  lang,
  onClose,
  onRequestQuote,
}: {
  project: ProjectEntry;
  lang: LangCode;
  onClose: () => void;
  onRequestQuote: (topic: string) => void;
}) {
  const labels = UI_LABELS[lang];
  const [imgIndex, setImgIndex] = useState(0);
  const images =
    project.images.length > 0
      ? project.images
      : ['/images/projects/illustrative-steel-erection.jpg'];
  const currentImg = images[imgIndex % images.length];
  const scopeTags =
    (project.scopeTags[lang] && project.scopeTags[lang].length > 0
      ? project.scopeTags[lang]
      : project.scopeTags.en) || [];

  return (
    <ModalFrame
      title={t(project.title, lang)}
      subtitle={t(project.category, lang)}
      maxWidth="max-w-3xl"
      onClose={onClose}
    >
      <div className="relative overflow-hidden border border-[#101D3B]/12 bg-[#101D3B]">
        <img
          src={currentImg}
          alt={t(project.title, lang)}
          className="aspect-[16/9] w-full object-cover"
        />
        {images.length > 1 && (
          <div className="absolute inset-x-0 bottom-3 flex items-center justify-between px-4">
            <button
              type="button"
              onClick={() => setImgIndex((prev) => (prev - 1 + images.length) % images.length)}
              className="flex h-9 w-9 items-center justify-center bg-[#101D3B]/85 text-white hover:bg-[#C6A449] hover:text-[#101D3B]"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="bg-[#101D3B]/85 px-3 py-1 font-mono text-xs text-white">
              {imgIndex + 1} / {images.length}
            </span>
            <button
              type="button"
              onClick={() => setImgIndex((prev) => (prev + 1) % images.length)}
              className="flex h-9 w-9 items-center justify-center bg-[#101D3B]/85 text-white hover:bg-[#C6A449] hover:text-[#101D3B]"
              aria-label="Next image"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-mono font-semibold uppercase tracking-wider text-[#C6A449]">
          {project.isIllustrative
            ? labels.illustrativeBadge
            : project.status === 'ongoing'
              ? labels.ongoingProjectBadge
              : labels.completedProjectBadge}
        </span>
        <span className="inline-flex items-center gap-1.5 text-[#525B68]">
          <MapPin className="h-3.5 w-3.5 text-[#C6A449]" aria-hidden="true" />
          <span>
            {t(project.location, lang)} · {t(project.dateLabel, lang)}
          </span>
        </span>
      </div>

      <p className="mt-5 text-base leading-relaxed text-[#222831]">
        {t(project.fullDescription, lang)}
      </p>

      {scopeTags.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2 border-t border-[#101D3B]/10 pt-5">
          {scopeTags.map((tag) => (
            <span
              key={tag}
              className="border border-[#101D3B]/15 bg-[#F5F6F8] px-3 py-1 font-mono text-xs font-medium text-[#101D3B]"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="mt-7 flex justify-end border-t border-[#101D3B]/10 pt-5">
        <button
          type="button"
          onClick={() => onRequestQuote(t(project.title, lang))}
          className="inline-flex items-center gap-2 bg-[#101D3B] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#C6A449] hover:text-[#101D3B]"
        >
          <span>{labels.getQuote}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </ModalFrame>
  );
}

/* -------------------------------------------------------------------------- */
/* Get a Quote Modal (Validated Brief + WhatsApp / Email Handoff)             */
/* -------------------------------------------------------------------------- */

export function QuoteModal({
  siteData,
  lang,
  initialTopic,
  onClose,
}: {
  siteData: SiteData;
  lang: LangCode;
  initialTopic?: string;
  onClose: () => void;
}) {
  const labels = UI_LABELS[lang];
  const {contact, services} = siteData;
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceChoice, setServiceChoice] = useState(
    initialTopic || t(services[0]?.title, lang),
  );
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [readyMessage, setReadyMessage] = useState<string | null>(null);

  const handlePrepare = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setError(
        lang === 'bn'
          ? 'অনুগ্রহ করে আপনার নাম ও মোবাইল নম্বর দিন।'
          : 'Please enter your name and phone number.',
      );
      return;
    }
    setError('');
    const compiled = [
      `Project Inquiry — MTH Construction & Erection`,
      `Name: ${name.trim()}`,
      `Phone: ${phone.trim()}`,
      `Service/Topic: ${serviceChoice}`,
      location.trim() ? `Site Location: ${location.trim()}` : '',
      notes.trim() ? `Details: ${notes.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    setReadyMessage(compiled);
  };

  return (
    <ModalFrame
      title={labels.getQuote}
      subtitle={t(siteData.company.name, lang)}
      onClose={onClose}
    >
      {readyMessage ? (
        <div className="space-y-5">
          <div className="flex items-start gap-3 border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
            <div>
              <div className="font-bold">
                {lang === 'bn' ? 'আপনার তথ্য প্রস্তুত হয়েছে' : 'Inquiry Brief Prepared'}
              </div>
              <p className="mt-1 text-xs leading-relaxed">
                {lang === 'bn'
                  ? 'সরাসরি হোয়াটসঅ্যাপ বা ইমেইলের মাধ্যমে আমাদের প্রকৌশল অফিসে পাঠান।'
                  : 'Send this prepared brief directly to our Anowara engineering desk via WhatsApp or Email.'}
              </p>
            </div>
          </div>

          <pre className="whitespace-pre-wrap border border-[#101D3B]/15 bg-[#F5F6F8] p-4 font-mono text-xs text-[#222831]">
            {readyMessage}
          </pre>

          <div className="flex flex-wrap items-center gap-3">
            {contact.whatsappNumber.trim() !== '' && (
              <a
                href={buildWhatsAppUrl(
                  contact.whatsappNumber,
                  contact.whatsappDefaultMessage,
                  lang,
                  readyMessage,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#25D366] px-6 py-3 text-sm font-bold text-white hover:bg-[#1EB958]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Send via WhatsApp</span>
              </a>
            )}

            <a
              href={`mailto:${contact.email}?subject=${encodeURIComponent(
                `Project Quote Inquiry: ${serviceChoice}`,
              )}&body=${encodeURIComponent(readyMessage)}`}
              className="inline-flex items-center gap-2 bg-[#101D3B] px-6 py-3 text-sm font-semibold text-white hover:bg-[#C6A449] hover:text-[#101D3B]"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>Send via Email</span>
            </a>
          </div>
        </div>
      ) : (
        <form onSubmit={handlePrepare} noValidate className="space-y-4">
          {error && (
            <div className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="mth-q-name" className="block text-xs font-bold uppercase tracking-wider text-[#101D3B]">
                {lang === 'bn' ? 'আপনার নাম *' : 'Your Name *'}
              </label>
              <input
                id="mth-q-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Tariqul Islam"
                className="mt-1.5 w-full border border-[#101D3B]/20 bg-[#F5F6F8] px-3.5 py-2.5 text-sm text-[#222831] focus:border-[#C6A449] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="mth-q-phone" className="block text-xs font-bold uppercase tracking-wider text-[#101D3B]">
                {lang === 'bn' ? 'মোবাইল নম্বর *' : 'Phone / WhatsApp *'}
              </label>
              <input
                id="mth-q-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+8801XXXXXXXXX"
                className="mt-1.5 w-full border border-[#101D3B]/20 bg-[#F5F6F8] px-3.5 py-2.5 text-sm text-[#222831] focus:border-[#C6A449] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="mth-q-service" className="block text-xs font-bold uppercase tracking-wider text-[#101D3B]">
                {lang === 'bn' ? 'সেবার ধরন' : 'Service Category'}
              </label>
              <select
                id="mth-q-service"
                value={serviceChoice}
                onChange={(e) => setServiceChoice(e.target.value)}
                className="mt-1.5 w-full border border-[#101D3B]/20 bg-[#F5F6F8] px-3 py-2.5 text-sm text-[#222831] focus:border-[#C6A449] focus:bg-white focus:outline-none"
              >
                {services
                  .filter((s) => s.published)
                  .map((srv) => {
                    const label = t(srv.title, lang);
                    return (
                      <option key={srv.id} value={label}>
                        {label}
                      </option>
                    );
                  })}
              </select>
            </div>

            <div>
              <label htmlFor="mth-q-location" className="block text-xs font-bold uppercase tracking-wider text-[#101D3B]">
                {lang === 'bn' ? 'সাইটের অবস্থান' : 'Project Location'}
              </label>
              <input
                id="mth-q-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Anowara, Chattogram"
                className="mt-1.5 w-full border border-[#101D3B]/20 bg-[#F5F6F8] px-3.5 py-2.5 text-sm text-[#222831] focus:border-[#C6A449] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="mth-q-notes" className="block text-xs font-bold uppercase tracking-wider text-[#101D3B]">
              {lang === 'bn' ? 'প্রকল্পের বিবরণ' : 'Project Scope Details'}
            </label>
            <textarea
              id="mth-q-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                lang === 'bn'
                  ? 'আয়তন, কাঠামোর ধরন বা সময়সীমা উল্লেখ করুন...'
                  : 'Briefly describe structural requirements, approximate area, or timeline...'
              }
              className="mt-1.5 w-full border border-[#101D3B]/20 bg-[#F5F6F8] px-3.5 py-2.5 text-sm text-[#222831] focus:border-[#C6A449] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-[#101D3B]/10 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-semibold text-[#525B68] hover:text-[#101D3B]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 bg-[#101D3B] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#C6A449] hover:text-[#101D3B]"
            >
              <span>Prepare &amp; Send Inquiry</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </form>
      )}
    </ModalFrame>
  );
}
