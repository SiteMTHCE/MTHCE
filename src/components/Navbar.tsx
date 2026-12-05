import {useState} from 'react';
import {
  Menu,
  X,
  Phone,
  Mail,
  ArrowUpRight,
  Globe,
} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import type {LangCode, SiteData} from '../types/site';
import {UI_LABELS, t} from '../lib/i18n';

interface NavbarProps {
  siteData: SiteData;
  currentPath: string;
  onNavigate: (path: string) => void;
  lang: LangCode;
  onToggleLang: (lang: LangCode) => void;
  onOpenQuote: () => void;
}

export function Navbar({
  siteData,
  currentPath,
  onNavigate,
  lang,
  onToggleLang,
  onOpenQuote,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const labels = UI_LABELS[lang];
  const {contact, settings, company} = siteData;

  const navLinks = [
    {label: labels.navHome, path: '/'},
    {label: labels.navAbout, path: '/about'},
    {label: labels.navServices, path: '/services'},
    {label: labels.navProjects, path: '/projects'},
    {label: labels.navContact, path: '/contact'},
  ];

  const handleLinkClick = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 shadow-xs">
      {/* Main Navigation Header */}
      <div className="border-b border-[#182B52]/10 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-2.5 px-3.5 sm:h-[90px] sm:gap-4 sm:px-6 lg:px-10">
          {/* Prominent Brand Logo Lockup */}
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className="group flex min-w-0 items-center gap-2.5 focus:outline-none sm:shrink-0 sm:gap-3.5"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center border border-[#C6A449]/45 bg-white p-1 shadow-xs transition-transform duration-300 group-hover:scale-[1.03] sm:h-[70px] sm:w-[70px]">
              <img
                src={settings.logoUrl || '/assets/aistudio/MTH_Logo_005f69c5.jpg'}
                alt={`${t(company.name, lang)} logo`}
                className="h-full w-full object-contain"
              />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="font-display text-[12px] font-extrabold leading-tight tracking-tight text-[#182B52] sm:text-sm md:text-base sm:whitespace-nowrap">
                {t(company.name, lang)}
              </span>
              <span className="mt-0.5 hidden font-serif text-xs italic font-semibold tracking-wide text-[#C6A449] whitespace-nowrap sm:block">
                {lang === 'bn' ? 'প্রকৌশল ও নির্মাণ প্রতিষ্ঠান' : 'Construction & Engineering'}
              </span>
            </span>
          </a>

          {/* Desktop Navigation Links: Home, About, Services, Projects, Contact */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 lg:flex xl:gap-8"
          >
            {navLinks.map((link) => {
              const isActive =
                currentPath === link.path ||
                (link.path === '/about' && currentPath === '/chairman');
              return (
                <a
                  key={link.path}
                  href={link.path}
                  onClick={(e) => handleLinkClick(e, link.path)}
                  className={`relative shrink-0 whitespace-nowrap py-2 text-[13px] font-bold uppercase tracking-wider transition-colors ${
                    isActive
                      ? 'text-[#182B52]'
                      : 'text-[#525B68] hover:text-[#182B52]'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="mth-nav-underline"
                      transition={{type: 'spring', stiffness: 420, damping: 34}}
                      className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[#C6A449]"
                      aria-hidden="true"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Actions: Language Switcher + Primary CTA + Mobile Toggle */}
          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            {settings.languageFeatureEnabled && (
              <div
                className="inline-flex items-center border border-[#182B52]/15 bg-[#F4F6FA] p-0.5 text-xs font-semibold"
                role="group"
                aria-label="Language switcher"
              >
                <Globe className="mx-1.5 hidden h-3.5 w-3.5 text-[#182B52]/60 xl:block" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => onToggleLang('en')}
                  className={`px-2 py-1 transition-colors ${
                    lang === 'en'
                      ? 'bg-[#182B52] text-white'
                      : 'text-[#525B68] hover:text-[#182B52]'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => onToggleLang('bn')}
                  className={`px-2 py-1 transition-colors ${
                    lang === 'bn'
                      ? 'bg-[#182B52] text-white'
                      : 'text-[#525B68] hover:text-[#182B52]'
                  }`}
                >
                  বাংলা
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onOpenQuote}
              className="hidden sm:inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 bg-[#182B52] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-all duration-200 hover:bg-[#C6A449] hover:text-[#182B52]"
            >
              <span>{labels.getQuote}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-11 w-11 items-center justify-center border border-[#182B52]/15 text-[#182B52] lg:hidden"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Animated Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{opacity: 0, y: -12}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: -12}}
            transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
            className="border-b border-[#182B52]/15 bg-white px-5 py-5 shadow-lg lg:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
              {navLinks.map((link) => {
                const isActive =
                  currentPath === link.path ||
                  (link.path === '/about' && currentPath === '/chairman');
                return (
                  <a
                    key={link.path}
                    href={link.path}
                    onClick={(e) => handleLinkClick(e, link.path)}
                    className={`border-b border-[#182B52]/6 py-2.5 text-base font-semibold transition-colors ${
                      isActive ? 'text-[#C6A449]' : 'text-[#182B52]'
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}

              <div className="mt-3 space-y-2 border-t border-[#182B52]/10 pt-3 text-xs text-[#525B68]">
                <a
                  href={`tel:${contact.officePhone.replace(/[^+\d]/g, '')}`}
                  className="flex items-center gap-2 font-medium text-[#182B52]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#C6A449]" aria-hidden="true" />
                  <span>{contact.officePhone}</span>
                </a>
                <a
                  href={`mailto:${contact.email}`}
                  className="flex items-center gap-2 font-medium text-[#182B52]"
                >
                  <Mail className="h-3.5 w-3.5 text-[#C6A449]" aria-hidden="true" />
                  <span>{contact.email}</span>
                </a>
              </div>

              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenQuote();
                }}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 bg-[#182B52] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#C6A449] hover:text-[#182B52]"
              >
                <span>{labels.getQuote}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
