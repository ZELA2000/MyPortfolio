import itData from './site.it.json';
import enData from './site.en.json';

export type Locale = 'it' | 'en';
export type PageKey = keyof typeof itData.pages;
export type NavigationKey = keyof typeof itData.navigation;
export type RouteKey = PageKey | 'home';

export interface ProfileRecord {
  title?: string;
  role?: string;
  name?: string;
  organization?: string;
  period?: string;
  issuer?: string;
  date?: string;
  description?: string;
  url?: string;
}

export interface SitePage {
  slug: string;
  title: string;
  description: string;
  eyebrow: string;
  heading: string;
  intro: string;
  sections?: { title: string; body: string }[];
  treeTitle?: string;
  tree?: { path: string; description: string }[];
}

type SiteProfile = Omit<typeof itData.profile, 'experience' | 'education' | 'certifications'> & {
  experience: ProfileRecord[];
  education: ProfileRecord[];
  certifications: ProfileRecord[];
};

export type SiteCopy = Omit<typeof itData, 'profile' | 'pages'> & {
  profile: SiteProfile;
  pages: Record<PageKey, SitePage>;
};

export interface LocalizedPaths {
  it: string;
  en: string;
}

export const content: Record<Locale, SiteCopy> = {
  it: itData as unknown as SiteCopy,
  en: enData as unknown as SiteCopy
};

export function routeFor(locale: Locale, pageKey: RouteKey): string {
  const prefix = locale === 'en' ? '/en' : '';
  if (pageKey === 'home') return `${prefix}/`;
  return `${prefix}/${content[locale].pages[pageKey].slug}/`;
}

export function alternateRoutes(pageKey: RouteKey): LocalizedPaths {
  return {
    it: routeFor('it', pageKey),
    en: routeFor('en', pageKey)
  };
}