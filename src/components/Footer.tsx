import {MapPin, Phone, Mail, MessageCircle, Lock} from 'lucide-react';
import type {LangCode, SiteData} from '../types/site';
import {t, UI_LABELS} from '../lib/i18n';
import {buildWhatsAppUrl} from '../lib/whatsapp';

interface FooterProps {
  siteData: SiteData;
  lang: LangCode;
  onNavigate: (path: string) => void;
}

export function Footer({siteData, lang, onNavigate}: FooterProps) {
  const labels = UI_LABELS[lang];
  const {company, contact, settings, services} = siteData;
  const whatsappUrl = buildWhatsAppUrl(
    contact.whatsappNumber,
    contact.whatsappDefaultMessage,
    lang,
  );
  const topServices = [...services]
    .filter((s) => s.published)
    .sort((a, b) => a.order - b.order)
    .slice(0, 5);

  const enabledSocials = settings.showSocialLinks
    ? contact.socialLinks.filter((s) => s.enabled && s.url.trim())
    : [];

  const handleNav = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <footer className="bg-[#16294D] text-white">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Column 1: Prominent Framed Logo & Company Summary (No tagline repetition) */}
          <div className="lg:col-span-4">
            <a
              href="/"
              onClick={(e) => handleNav(e, '/')}
              className="group inline-flex items-center gap-4 focus:outline-none"
            >
              <span className="flex h-24 w-24 shrink-0 items-center justify-center border-2 border-[#C6A449]/60 bg-white p-2 shadow-xl transition-transform duration-300 group-hover:scale-[1.03]">
                <img
                  src={settings.logoUrl || '/assets/aistudio/MTH_Logo_005f69c5.jpg'}
                  alt={`${t(company.name, lang)} logo`}
                  className="h-full w-full object-contain"
                />
              </span>
              <div>
                <span className="block font-display text-lg font-extrabold tracking-tight text-white">
                  {t(company.name, lang)}
                </span>
                <span className="mt-1 block font-serif text-sm italic font-medium text-[#C6A449]">
                  {lang === 'bn' ? 'প্রকৌশল ও নির্মাণ প্রতিষ্ঠান' : 'Engineering & Construction'}
                </span>
              </div>
            </a>

            <p className="mt-6 max-w-sm text-sm leading-relaxed text-white/80">
              {t(settings.footerDescription, lang)}
            </p>

            {company.establishmentYear.trim() !== '' && (
              <p className="mt-4 font-mono text-xs uppercase tracking-[0.16em] text-[#C6A449]">
                {labels.establishedPrefix} {company.establishmentYear}
              </p>
            )}

            {enabledSocials.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-3">
                {enabledSocials.map((soc) => (
                  <a
                    key={soc.id}
                    href={soc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="border border-white/25 px-3 py-1.5 text-xs font-semibold text-white/85 transition-colors hover:border-[#C6A449] hover:text-[#C6A449]"
                  >
                    {soc.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Column 2: Quick Links (Matching Navbar: Home, About, Services, Projects, Contact) */}
          <div className="lg:col-span-2">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#C6A449]">
              {labels.quickLinks}
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-white/80">
              {[
                {label: labels.navHome, path: '/'},
                {label: labels.navAbout, path: '/about'},
                {label: labels.navServices, path: '/services'},
                {label: labels.navProjects, path: '/projects'},
                {label: labels.navContact, path: '/contact'},
              ].map((link) => (
                <li key={link.path}>
                  <a
                    href={link.path}
                    onClick={(e) => handleNav(e, link.path)}
                    className="transition-colors hover:text-[#C6A449]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Services */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#C6A449]">
              {labels.servicesLinks}
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-white/80">
              {topServices.map((srv) => (
                <li key={srv.id}>
                  <a
                    href="/services"
                    onClick={(e) => handleNav(e, '/services')}
                    className="transition-colors hover:text-[#C6A449]"
                  >
                    {t(srv.title, lang)}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Verified Contact Info + WhatsApp */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#C6A449]">
              {labels.contactHeading}
            </h3>

            <ul className="mt-5 space-y-3.5 text-sm text-white/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#C6A449]" aria-hidden="true" />
                <span className="leading-relaxed">{t(contact.address, lang)}</span>
              </li>
              <li>
                <a
                  href={`tel:${contact.chairmanPhone.replace(/[^+\d]/g, '')}`}
                  className="inline-flex items-center gap-2.5 tabular-nums transition-colors hover:text-[#C6A449]"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[#C6A449]" aria-hidden="true" />
                  <span>
                    {labels.chairmanPhoneLabel}: {contact.chairmanPhone}
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:${contact.officePhone.replace(/[^+\d]/g, '')}`}
                  className="inline-flex items-center gap-2.5 tabular-nums transition-colors hover:text-[#C6A449]"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[#C6A449]" aria-hidden="true" />
                  <span>
                    {labels.officePhoneLabel}: {contact.officePhone}
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${contact.email}`}
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-[#C6A449]"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#C6A449]" aria-hidden="true" />
                  <span>{contact.email}</span>
                </a>
              </li>
            </ul>

            {contact.whatsappNumber.trim() !== '' && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2 bg-[#25D366] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#1EB958]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>{labels.whatsappUs}</span>
              </a>
            )}
          </div>
        </div>

        {/* Bottom Copyright & Admin Link */}
        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-8 text-xs text-white/65">
          <p>{t(settings.copyrightText, lang)}</p>
          <a
            href="/admin"
            onClick={(e) => handleNav(e, '/admin')}
            className="inline-flex items-center gap-1.5 font-mono text-xs text-white/65 transition-colors hover:text-[#C6A449]"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{labels.adminPortalLink}</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
