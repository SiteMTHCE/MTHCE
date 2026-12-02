import {buildWhatsAppUrl} from '../lib/whatsapp';
import type {LangCode, SiteData} from '../types/site';

interface WhatsAppFloatProps {
  contact: SiteData['contact'];
  lang: LangCode;
}

export function WhatsAppFloat({contact, lang}: WhatsAppFloatProps) {
  if (!contact.whatsappNumber.trim()) return null;

  const href = buildWhatsAppUrl(
    contact.whatsappNumber,
    contact.whatsappDefaultMessage,
    lang,
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with MTH Construction & Erection on WhatsApp"
      title="Chat on WhatsApp"
      className="group fixed right-5 bottom-5 z-40 inline-flex h-14 items-center gap-2.5 rounded-full bg-[#25D366] px-4 text-white shadow-lg ring-2 ring-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1EB958] hover:shadow-xl focus:outline-none focus-visible:ring-4 focus-visible:ring-[#25D366]/50 sm:right-7 sm:bottom-7"
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className="shrink-0"
      >
        <path d="M12.03 2C6.51 2 2.02 6.48 2.02 12c0 1.97.57 3.88 1.64 5.52L2 22l4.64-1.58A9.96 9.96 0 0 0 12.03 22c5.52 0 10-4.48 10-10s-4.48-10-10-10zm5.82 14.13c-.24.68-1.42 1.3-1.97 1.38-.51.07-1.15.1-1.85-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.79-.37h.57c.18 0 .43-.07.67.51.24.59.83 2.03.9 2.18.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.05 1.13 1.01 2.09 1.32 2.39 1.47.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.72.81 2.01.96.3.15.5.22.57.35.07.12.07.72-.17 1.4z" />
      </svg>
      <span className="hidden text-sm font-semibold tracking-wide sm:inline">
        {lang === 'bn' ? 'হোয়াটসঅ্যাপ' : 'WhatsApp'}
      </span>
    </a>
  );
}
