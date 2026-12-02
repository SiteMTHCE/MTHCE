import {useState, useEffect, useCallback} from 'react';
import {AnimatePresence, MotionConfig, motion} from 'motion/react';
import type {LangCode, ProjectEntry, ServiceEntry, SiteData} from './types/site';
import {DEFAULT_SITE_DATA, fetchSiteContent} from './lib/contentApi';
import {t} from './lib/i18n';
import {Navbar} from './components/Navbar';
import {Footer} from './components/Footer';
import {WhatsAppFloat} from './components/WhatsAppFloat';
import {ScrollProgressBar} from './components/MotionPrimitives';
import {
  ServiceDetailModal,
  ProjectDetailModal,
  QuoteModal,
} from './components/PublicModals';
import {HomePage} from './pages/HomePage';
import {AboutPage} from './pages/AboutPage';
import {ServicesPage} from './pages/ServicesPage';
import {ProjectsPage} from './pages/ProjectsPage';
import {ChairmanPage} from './pages/ChairmanPage';
import {ContactPage} from './pages/ContactPage';
import {AdminPage} from './pages/AdminPage';

function normalizePath(pathname: string): string {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const validRoutes = new Set([
    '/',
    '/about',
    '/services',
    '/projects',
    '/chairman',
    '/contact',
    '/admin',
  ]);
  return validRoutes.has(clean) ? clean : '/';
}

export default function App() {
  const [siteData, setSiteData] = useState<SiteData>(DEFAULT_SITE_DATA);
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizePath(window.location.pathname),
  );
  const [lang, setLang] = useState<LangCode>(DEFAULT_SITE_DATA.settings.defaultLanguage || 'en');

  const [selectedService, setSelectedService] = useState<ServiceEntry | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectEntry | null>(null);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteTopic, setQuoteTopic] = useState<string | undefined>(undefined);

  useEffect(() => {
    fetchSiteContent().then((res) => {
      setSiteData(res.data);
      if (!res.data.settings.languageFeatureEnabled) {
        setLang(res.data.settings.defaultLanguage || 'en');
      }
    });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Dynamically sync SEO titles, meta description, favicon, and theme tokens
  useEffect(() => {
    const pageKeyMap: Record<string, keyof SiteData['seo']['pageTitles']> = {
      '/': 'home',
      '/about': 'about',
      '/services': 'services',
      '/projects': 'projects',
      '/chairman': 'chairman',
      '/contact': 'contact',
    };
    const key = pageKeyMap[currentPath];
    if (currentPath === '/admin') {
      document.title = 'Admin CMS | MTH Construction & Erection';
    } else if (key) {
      document.title =
        t(siteData.seo.pageTitles[key], lang) || t(siteData.seo.siteTitle, lang);
      const desc =
        t(siteData.seo.pageDescriptions[key], lang) ||
        t(siteData.seo.metaDescription, lang);
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc && desc) metaDesc.setAttribute('content', desc);
    }

    const iconLink = document.querySelector('link[rel="icon"]');
    if (iconLink && siteData.settings.faviconUrl) {
      iconLink.setAttribute('href', siteData.settings.faviconUrl);
    }

    if (siteData.settings.primaryColor) {
      document.documentElement.style.setProperty('--color-mth-navy', siteData.settings.primaryColor);
    }
    if (siteData.settings.secondaryColor) {
      document.documentElement.style.setProperty('--color-mth-gold', siteData.settings.secondaryColor);
    }
  }, [currentPath, lang, siteData]);

  const navigate = useCallback((targetPath: string) => {
    const normalized = normalizePath(targetPath);
    if (normalized !== window.location.pathname) {
      window.history.pushState({}, '', normalized);
    }
    setCurrentPath(normalized);
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  const openQuoteWithTopic = (topic?: string) => {
    setQuoteTopic(topic);
    setQuoteOpen(true);
  };

  if (currentPath === '/admin') {
    return (
      <MotionConfig reducedMotion="user">
        <AdminPage
          siteData={siteData}
          onSiteDataChange={(updated) => setSiteData(updated)}
          onNavigate={navigate}
        />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-white text-[#222831]">
        <ScrollProgressBar />
        <Navbar
          siteData={siteData}
          currentPath={currentPath}
          onNavigate={navigate}
          lang={lang}
          onToggleLang={(next) => setLang(next)}
          onOpenQuote={() => openQuoteWithTopic()}
        />

        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPath}
              initial={{opacity: 0, y: 8}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -8}}
              transition={{duration: 0.28, ease: [0.16, 1, 0.3, 1]}}
            >
              {currentPath === '/' && (
                <HomePage
                  siteData={siteData}
                  lang={lang}
                  onNavigate={navigate}
                  onSelectService={setSelectedService}
                  onSelectProject={setSelectedProject}
                  onOpenQuote={() => openQuoteWithTopic()}
                />
              )}

              {currentPath === '/about' && <AboutPage siteData={siteData} lang={lang} />}

              {currentPath === '/services' && (
                <ServicesPage
                  siteData={siteData}
                  lang={lang}
                  onSelectService={setSelectedService}
                  onOpenQuote={() => openQuoteWithTopic()}
                />
              )}

              {currentPath === '/projects' && (
                <ProjectsPage
                  siteData={siteData}
                  lang={lang}
                  onSelectProject={setSelectedProject}
                  onOpenQuote={() => openQuoteWithTopic()}
                />
              )}

              {currentPath === '/chairman' && (
                <ChairmanPage
                  siteData={siteData}
                  lang={lang}
                  onOpenQuote={() => openQuoteWithTopic()}
                />
              )}

              {currentPath === '/contact' && <ContactPage siteData={siteData} lang={lang} />}
            </motion.div>
          </AnimatePresence>
        </main>

        <Footer siteData={siteData} lang={lang} onNavigate={navigate} />

        <WhatsAppFloat contact={siteData.contact} lang={lang} />

      {selectedService && (
        <ServiceDetailModal
          service={selectedService}
          lang={lang}
          onClose={() => setSelectedService(null)}
          onRequestQuote={(title) => {
            setSelectedService(null);
            openQuoteWithTopic(title);
          }}
        />
      )}

      {selectedProject && (
        <ProjectDetailModal
          project={selectedProject}
          lang={lang}
          onClose={() => setSelectedProject(null)}
          onRequestQuote={(topic) => {
            setSelectedProject(null);
            openQuoteWithTopic(topic);
          }}
        />
      )}

        {quoteOpen && (
          <QuoteModal
            siteData={siteData}
            lang={lang}
            initialTopic={quoteTopic}
            onClose={() => setQuoteOpen(false)}
          />
        )}
      </div>
    </MotionConfig>
  );
}
