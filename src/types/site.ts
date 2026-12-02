export type LangCode = 'en' | 'bn';

export interface LocalizedText {
  en: string;
  bn: string;
}

export interface ServiceEntry {
  id: string;
  order: number;
  published: boolean;
  image: string;
  title: LocalizedText;
  shortDescription: LocalizedText;
  fullDescription: LocalizedText;
  highlights: {
    en: string[];
    bn: string[];
  };
}

export interface ProjectEntry {
  id: string;
  order: number;
  published: boolean;
  featured: boolean;
  isIllustrative: boolean;
  category: LocalizedText;
  title: LocalizedText;
  shortDescription: LocalizedText;
  fullDescription: LocalizedText;
  location: LocalizedText;
  dateLabel: LocalizedText;
  images: string[];
  scopeTags: {
    en: string[];
    bn: string[];
  };
}

export interface ValuePillar {
  id: string;
  icon: 'shield' | 'handshake' | 'trending' | 'award' | 'check' | 'users';
  title: LocalizedText;
  description: LocalizedText;
}

export interface ProcessStep {
  id: string;
  stepNumber: string;
  title: LocalizedText;
  description: LocalizedText;
}

export interface SocialLinkItem {
  id: string;
  platform: 'facebook' | 'linkedin' | 'youtube';
  label: string;
  url: string;
  enabled: boolean;
}

export interface SiteData {
  company: {
    name: LocalizedText;
    tagline: LocalizedText;
    establishmentYear: string; // Intentionally blank until admin configures it; hidden on public site if empty
    aboutTitle: LocalizedText;
    aboutDescription: LocalizedText;
    companyHistory: LocalizedText;
    mission: LocalizedText;
    vision: LocalizedText;
    coreValuesLabel: LocalizedText;
  };
  chairman: {
    name: LocalizedText;
    designation: LocalizedText;
    qualification: LocalizedText;
    biography: LocalizedText;
    image: string;
    phone: string;
  };
  contact: {
    chairmanPhone: string;
    officePhone: string;
    email: string;
    address: LocalizedText;
    whatsappNumber: string;
    whatsappDefaultMessage: LocalizedText;
    googleMapsUrl: string;
    socialLinks: SocialLinkItem[];
  };
  homepage: {
    heroHeadline: LocalizedText;
    heroSubheadline: LocalizedText;
    heroBackgroundImage: string;
    heroPrimaryCtaText: LocalizedText;
    heroPrimaryCtaLink: string;
    heroSecondaryCtaText: LocalizedText;
    heroSecondaryCtaLink: string;
    aboutImage: string;
    servicesSectionTitle: LocalizedText;
    servicesSectionSubtitle: LocalizedText;
    projectsSectionTitle: LocalizedText;
    projectsSectionSubtitle: LocalizedText;
    projectsIllustrativeNotice: LocalizedText;
    whyChooseTitle: LocalizedText;
    whyChooseSubtitle: LocalizedText;
    processTitle: LocalizedText;
    processSubtitle: LocalizedText;
    contactCtaTitle: LocalizedText;
    contactCtaSubtitle: LocalizedText;
    sectionVisibility: {
      topBar: boolean;
      about: boolean;
      services: boolean;
      projects: boolean;
      whyChoose: boolean;
      chairman: boolean;
      process: boolean;
      contactCta: boolean;
    };
  };
  services: ServiceEntry[];
  projects: ProjectEntry[];
  whyChoosePillars: ValuePillar[];
  workProcess: ProcessStep[];
  seo: {
    siteTitle: LocalizedText;
    metaDescription: LocalizedText;
    ogImage: string;
    pageTitles: {
      home: LocalizedText;
      about: LocalizedText;
      services: LocalizedText;
      projects: LocalizedText;
      chairman: LocalizedText;
      contact: LocalizedText;
    };
    pageDescriptions: {
      home: LocalizedText;
      about: LocalizedText;
      services: LocalizedText;
      projects: LocalizedText;
      chairman: LocalizedText;
      contact: LocalizedText;
    };
  };
  settings: {
    logoUrl: string;
    faviconUrl: string;
    primaryColor: string;
    secondaryColor: string;
    languageFeatureEnabled: boolean;
    defaultLanguage: LangCode;
    showSocialLinks: boolean;
    footerDescription: LocalizedText;
    copyrightText: LocalizedText;
  };
  updatedAt: string;
}
