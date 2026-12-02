import {useState} from 'react';
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  ExternalLink,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import type {LangCode, SiteData} from '../types/site';
import {t, UI_LABELS} from '../lib/i18n';
import {buildWhatsAppUrl} from '../lib/whatsapp';
import {SpotlightCard} from '../components/SpotlightCard';
import {BubbleHeading} from '../components/MotionPrimitives';

export function ContactPage({siteData, lang}: {siteData: SiteData; lang: LangCode}) {
  const labels = UI_LABELS[lang];
  const {contact, company, services} = siteData;

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [service, setService] = useState(t(services[0]?.title, lang));
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [preparedBrief, setPreparedBrief] = useState<string | null>(null);

  const whatsappDefaultHref = buildWhatsAppUrl(
    contact.whatsappNumber,
    contact.whatsappDefaultMessage,
    lang,
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) {
      setError(
        lang === 'bn'
          ? 'অনুগ্রহ করে নাম, মোবাইল নম্বর এবং প্রকল্পের বিবরণ লিখুন।'
          : 'Please enter your name, phone number, and message.',
      );
      return;
    }
    setError('');
    setPreparedBrief(
      [
        `MTH Construction & Erection — Website Contact Inquiry`,
        `Name: ${name.trim()}`,
        `Phone: ${phone.trim()}`,
        email.trim() ? `Email: ${email.trim()}` : '',
        `Service: ${service}`,
        `Message: ${message.trim()}`,
      ]
        .filter(Boolean)
        .join('\n'),
    );
  };

  return (
    <>
      <section className="border-b border-[#182B52]/10 bg-gradient-to-br from-[#F4F7FC] via-white to-[#EAEFF8] py-16 text-[#182B52] lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="flex items-center gap-3">
            <span className="h-[2px] w-8 bg-[#C6A449]" aria-hidden="true" />
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#B08F36]">
              {t(company.name, lang)}
            </p>
          </div>
          <BubbleHeading
            as="h1"
            className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#182B52] sm:text-5xl"
          >
            {labels.navContact}{' '}
            <span className="font-serif italic font-semibold text-[#B08F36]">
              {lang === 'bn' ? 'করুন' : 'Us'}
            </span>
          </BubbleHeading>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#525B68]">
            {t(siteData.homepage.contactCtaSubtitle, lang)}
          </p>
        </div>
      </section>

      <section className="bg-[#F5F6F8] py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Left Office Details */}
            <div className="space-y-6 lg:col-span-5">
              <SpotlightCard className="border border-[#101D3B]/12 bg-white p-7">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#C6A449]">
                  Headquarters
                </p>
                <BubbleHeading as="h2" className="mt-2 font-display text-2xl font-bold text-[#182B52]">
                  {t(company.name, lang)}
                </BubbleHeading>

                <ul className="mt-6 space-y-5 text-sm text-[#222831]">
                  <li className="flex items-start gap-3">
                    <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#C6A449]" aria-hidden="true" />
                    <div>
                      <div className="font-semibold text-[#101D3B]">Office Address</div>
                      <p className="mt-1 leading-relaxed text-[#525B68]">
                        {t(contact.address, lang)}
                      </p>
                      {contact.googleMapsUrl.trim() !== '' && (
                        <a
                          href={contact.googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#101D3B] underline decoration-[#C6A449] underline-offset-4 hover:text-[#C6A449]"
                        >
                          <span>Open in Google Maps</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <Phone className="mt-1 h-4 w-4 shrink-0 text-[#C6A449]" aria-hidden="true" />
                    <div>
                      <div className="font-semibold text-[#101D3B]">Direct Telephone</div>
                      <div className="mt-1 space-y-1 text-[#525B68]">
                        <div>
                          {labels.chairmanPhoneLabel}:{' '}
                          <a
                            href={`tel:${contact.chairmanPhone.replace(/[^+\d]/g, '')}`}
                            className="font-semibold tabular-nums text-[#101D3B] hover:text-[#C6A449]"
                          >
                            {contact.chairmanPhone}
                          </a>
                        </div>
                        <div>
                          {labels.officePhoneLabel}:{' '}
                          <a
                            href={`tel:${contact.officePhone.replace(/[^+\d]/g, '')}`}
                            className="font-semibold tabular-nums text-[#101D3B] hover:text-[#C6A449]"
                          >
                            {contact.officePhone}
                          </a>
                        </div>
                      </div>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <Mail className="mt-1 h-4 w-4 shrink-0 text-[#C6A449]" aria-hidden="true" />
                    <div>
                      <div className="font-semibold text-[#101D3B]">Email Address</div>
                      <a
                        href={`mailto:${contact.email}`}
                        className="mt-1 block font-semibold text-[#101D3B] hover:text-[#C6A449]"
                      >
                        {contact.email}
                      </a>
                    </div>
                  </li>
                </ul>

                {contact.whatsappNumber.trim() !== '' && (
                  <div className="mt-7 border-t border-[#101D3B]/10 pt-6">
                    <a
                      href={whatsappDefaultHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 bg-[#25D366] px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#1EB958]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>{labels.whatsappUs}</span>
                    </a>
                  </div>
                )}
              </SpotlightCard>
            </div>

            {/* Right Interactive Inquiry Form */}
            <div className="lg:col-span-7">
              <div className="border border-[#101D3B]/12 bg-white p-7 sm:p-10">
                <BubbleHeading as="h2" className="font-display text-2xl font-bold text-[#182B52]">
                  Send a Project Message
                </BubbleHeading>
                <p className="mt-2 text-sm text-[#525B68]">
                  Prepare your construction inquiry below and transmit directly via WhatsApp or Email.
                </p>

                {preparedBrief ? (
                  <div className="mt-6 space-y-5">
                    <div className="flex items-start gap-3 border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                      <div>
                        <div className="font-bold">Inquiry Ready to Send</div>
                        <p className="mt-1 text-xs">
                          Choose WhatsApp or your Email client below to deliver your inquiry directly to MTH Construction &amp; Erection.
                        </p>
                      </div>
                    </div>

                    <pre className="whitespace-pre-wrap border border-[#101D3B]/12 bg-[#F5F6F8] p-4 font-mono text-xs text-[#222831]">
                      {preparedBrief}
                    </pre>

                    <div className="flex flex-wrap gap-3">
                      {contact.whatsappNumber.trim() !== '' && (
                        <a
                          href={buildWhatsAppUrl(
                            contact.whatsappNumber,
                            contact.whatsappDefaultMessage,
                            lang,
                            preparedBrief,
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 bg-[#25D366] px-6 py-3 text-sm font-bold text-white hover:bg-[#1EB958]"
                        >
                          <MessageCircle className="h-4 w-4" />
                          <span>Send on WhatsApp</span>
                        </a>
                      )}
                      <a
                        href={`mailto:${contact.email}?subject=${encodeURIComponent(
                          `Inquiry: ${service}`,
                        )}&body=${encodeURIComponent(preparedBrief)}`}
                        className="inline-flex items-center gap-2 bg-[#101D3B] px-6 py-3 text-sm font-semibold text-white hover:bg-[#C6A449] hover:text-[#101D3B]"
                      >
                        <Mail className="h-4 w-4" />
                        <span>Send via Email</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => setPreparedBrief(null)}
                        className="border border-[#101D3B]/20 px-4 py-3 text-sm font-semibold text-[#525B68] hover:text-[#101D3B]"
                      >
                        Edit Message
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                    {error && (
                      <div className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
                        {error}
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="c-name" className="block text-xs font-bold uppercase tracking-wider text-[#101D3B]">
                          Your Name *
                        </label>
                        <input
                          id="c-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Full Name"
                          className="mt-1.5 w-full border border-[#101D3B]/20 bg-[#F5F6F8] px-3.5 py-2.5 text-sm focus:border-[#C6A449] focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="c-phone" className="block text-xs font-bold uppercase tracking-wider text-[#101D3B]">
                          Phone Number *
                        </label>
                        <input
                          id="c-phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+8801XXXXXXXXX"
                          className="mt-1.5 w-full border border-[#101D3B]/20 bg-[#F5F6F8] px-3.5 py-2.5 text-sm focus:border-[#C6A449] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="c-email" className="block text-xs font-bold uppercase tracking-wider text-[#101D3B]">
                          Email (Optional)
                        </label>
                        <input
                          id="c-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@company.com"
                          className="mt-1.5 w-full border border-[#101D3B]/20 bg-[#F5F6F8] px-3.5 py-2.5 text-sm focus:border-[#C6A449] focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="c-service" className="block text-xs font-bold uppercase tracking-wider text-[#101D3B]">
                          Service Needed
                        </label>
                        <select
                          id="c-service"
                          value={service}
                          onChange={(e) => setService(e.target.value)}
                          className="mt-1.5 w-full border border-[#101D3B]/20 bg-[#F5F6F8] px-3 py-2.5 text-sm focus:border-[#C6A449] focus:bg-white focus:outline-none"
                        >
                          {services
                            .filter((s) => s.published)
                            .map((s) => (
                              <option key={s.id} value={t(s.title, lang)}>
                                {t(s.title, lang)}
                              </option>
                            ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="c-msg" className="block text-xs font-bold uppercase tracking-wider text-[#101D3B]">
                        Project Details *
                      </label>
                      <textarea
                        id="c-msg"
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Describe your site location, structural requirements, and expected start timeframe..."
                        className="mt-1.5 w-full border border-[#101D3B]/20 bg-[#F5F6F8] px-3.5 py-2.5 text-sm focus:border-[#C6A449] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 bg-[#101D3B] px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#C6A449] hover:text-[#101D3B]"
                    >
                      <span>Continue &amp; Send Inquiry</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
