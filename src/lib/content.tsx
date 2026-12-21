import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  about,
  certificates,
  education,
  experience,
  fallbackRepos,
  publications,
  projects,
  recognition,
  site,
  skills,
  stats,
  type Certificate,
  type ExperienceItem,
  type Project,
} from '@/data/profile';

export type SiteProfile = typeof site & { aboutText: string };

export type PortfolioContent = {
  site: SiteProfile;
  stats: typeof stats;
  aboutFacts: [string, string][];
  projects: Project[];
  experience: ExperienceItem[];
  education: typeof education;
  skills: typeof skills;
  certificates: Certificate[];
  recognition: typeof recognition;
  publications: typeof publications;
  fallbackRepos: typeof fallbackRepos;
};

export const DATA_FILE = 'public/data/portfolio.json';
export const LOCAL_PREVIEW_KEY = 'dz-portfolio-local-preview';

export const DEFAULT_PORTFOLIO: PortfolioContent = {
  site: {
    ...site,
    aboutText:
      'Halo, saya Daud. Saat ini menempuh S1 Teknik Informatika di Universitas Binaniaga Indonesia, Bogor. Saya suka membangun perangkat lunak yang langsung dipakai orang — mulai dari sistem bank sampah untuk ratusan nasabah, toko online untuk kelompok tani, sampai website lepas untuk klien. Karena kode yang baik berawal dari layar yang mudah dipahami, saya juga merancang antarmukanya.',
  },
  stats,
  aboutFacts: about.facts as [string, string][],
  projects,
  experience,
  education,
  skills,
  certificates,
  recognition,
  publications,
  fallbackRepos,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function normalizePortfolio(value: unknown): PortfolioContent {
  if (!isRecord(value)) return DEFAULT_PORTFOLIO;
  const incomingSite = isRecord(value.site) ? value.site : {};
  const incomingSkills = isRecord(value.skills) ? value.skills : {};
  const incomingRecognition = isRecord(value.recognition) ? value.recognition : {};

  return {
    ...DEFAULT_PORTFOLIO,
    ...value,
    site: { ...DEFAULT_PORTFOLIO.site, ...incomingSite } as SiteProfile,
    stats: Array.isArray(value.stats) ? value.stats as PortfolioContent['stats'] : stats,
    aboutFacts: Array.isArray(value.aboutFacts)
      ? value.aboutFacts as [string, string][]
      : about.facts as [string, string][],
    projects: Array.isArray(value.projects) ? value.projects as Project[] : projects,
    experience: Array.isArray(value.experience) ? value.experience as ExperienceItem[] : experience,
    education: Array.isArray(value.education) ? value.education as typeof education : education,
    skills: { ...skills, ...incomingSkills } as typeof skills,
    certificates: Array.isArray(value.certificates) ? value.certificates as Certificate[] : certificates,
    recognition: { ...recognition, ...incomingRecognition } as typeof recognition,
    publications: Array.isArray(value.publications) ? value.publications as typeof publications : publications,
    fallbackRepos: Array.isArray(value.fallbackRepos)
      ? value.fallbackRepos as typeof fallbackRepos
      : fallbackRepos,
  };
}

type PortfolioContextValue = {
  content: PortfolioContent;
  loading: boolean;
  replaceContent: (next: PortfolioContent) => void;
};

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

function getContentUrl(): string {
  const url = new URL('data/portfolio.json', document.baseURI);
  url.searchParams.set('v', String(Date.now()));
  return url.toString();
}

export function resolvePublicUrl(path?: string | null): string | null {
  if (!path) return null;
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  return new URL(path.replace(/^\/+/, ''), document.baseURI).toString();
}

export function readLocalPreview(): PortfolioContent | null {
  try {
    const raw = localStorage.getItem(LOCAL_PREVIEW_KEY);
    if (!raw) return null;
    return normalizePortfolio(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function saveLocalPreview(content: PortfolioContent): boolean {
  try {
    localStorage.setItem(LOCAL_PREVIEW_KEY, JSON.stringify(content));
    return true;
  } catch {
    return false;
  }
}

export function clearLocalPreview(): void {
  try {
    localStorage.removeItem(LOCAL_PREVIEW_KEY);
  } catch {
    // Ignore storage errors in private browsing.
  }
}

export function isLocalPreviewActive(): boolean {
  return new URLSearchParams(window.location.search).get('preview') === 'local';
}

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState(DEFAULT_PORTFOLIO);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    if (isLocalPreviewActive()) {
      const preview = readLocalPreview();
      if (preview) {
        setContent(preview);
        setLoading(false);
        return () => {
          active = false;
        };
      }
    }

    fetch(getContentUrl(), { cache: 'no-store' })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: unknown) => {
        if (active && data) setContent(normalizePortfolio(data));
      })
      .catch(() => {
        // The shipped TypeScript profile remains available if the JSON is offline.
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    document.title = `${content.site.name} — ${content.site.role}`;
    const description = content.site.lead;
    const setMeta = (selector: string, value: string) => {
      const element = document.querySelector<HTMLMetaElement>(selector);
      if (element) element.content = value;
    };
    setMeta('meta[name="author"]', content.site.name);
    setMeta('meta[name="description"]', description);
    setMeta('meta[property="og:title"]', document.title);
    setMeta('meta[property="og:description"]', description);
    setMeta('meta[name="twitter:title"]', document.title);
    setMeta('meta[name="twitter:description"]', description);
  }, [content.site]);

  const value = useMemo(
    () => ({ content, loading, replaceContent: (next: PortfolioContent) => setContent(normalizePortfolio(next)) }),
    [content, loading],
  );

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio(): PortfolioContextValue {
  const context = useContext(PortfolioContext);
  if (!context) throw new Error('usePortfolio harus dipakai di dalam <PortfolioProvider>');
  return context;
}