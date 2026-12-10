import type {SiteData} from '../types/site';
import defaultSiteData from '../../content/site-data.json';

const RAW_DEFAULT_SITE_DATA = defaultSiteData as SiteData;

export function normalizeSiteData(raw: SiteData): SiteData {
  const fallback = RAW_DEFAULT_SITE_DATA;
  return {
    ...fallback,
    ...raw,
    homepage: {
      ...fallback.homepage,
      ...raw.homepage,
      heroBackgroundImages: Array.isArray(raw.homepage?.heroBackgroundImages)
        ? raw.homepage.heroBackgroundImages.filter((url): url is string => typeof url === 'string')
        : fallback.homepage.heroBackgroundImages || [],
      ongoingProjectsSectionTitle:
        raw.homepage?.ongoingProjectsSectionTitle ||
        fallback.homepage.ongoingProjectsSectionTitle || {
          en: 'Running & Ongoing Projects',
          bn: 'চলমান ও অনগোয়িং প্রকল্পসমূহ',
        },
      ongoingProjectsSectionSubtitle:
        raw.homepage?.ongoingProjectsSectionSubtitle ||
        fallback.homepage.ongoingProjectsSectionSubtitle || {
          en: 'Active civil, structural steel, mechanical, and infrastructure contracts currently under site execution.',
          bn: 'বর্তমানে মাঠে চলমান সিভিল, স্টিল স্ট্রাকচার, মেকানিক্যাল এবং অবকাঠামো প্রকল্পসমূহ।',
        },
      clientReviewsTitle:
        raw.homepage?.clientReviewsTitle ||
        fallback.homepage.clientReviewsTitle || {
          en: 'Our Reputed Client Reviews',
          bn: 'আমাদের সম্মানিত ক্লায়েন্টদের মতামত',
        },
      clientReviewsSubtitle:
        raw.homepage?.clientReviewsSubtitle ||
        fallback.homepage.clientReviewsSubtitle || {
          en: 'Endorsements and feedback from industrial leaders, power plant operators, and infrastructure partners across Bangladesh.',
          bn: 'দেশের শীর্ষস্থানীয় শিল্প প্রতিষ্ঠান, বিদ্যুৎকেন্দ্র ও অবকাঠামো অংশীদারদের মূল্যবান মতামত।',
        },
      sectionVisibility: {
        ...fallback.homepage.sectionVisibility,
        ...(raw.homepage?.sectionVisibility || {}),
        clientReviews: raw.homepage?.sectionVisibility?.clientReviews ?? true,
      },
    },
    managingDirectors:
      Array.isArray(raw.managingDirectors) && raw.managingDirectors.length > 0
        ? raw.managingDirectors
        : fallback.managingDirectors || [],
    clientReviews: Array.isArray(raw.clientReviews)
      ? raw.clientReviews
      : fallback.clientReviews || [],
    projects: Array.isArray(raw.projects)
      ? raw.projects.map((p) => ({
          ...p,
          status: p.status === 'ongoing' ? 'ongoing' : 'completed',
        }))
      : fallback.projects,
  };
}

export const DEFAULT_SITE_DATA = normalizeSiteData(RAW_DEFAULT_SITE_DATA);

export interface ContentFetchResult {
  data: SiteData;
  source: 'github' | 'bundled' | 'fallback';
}

export async function fetchSiteContent(): Promise<ContentFetchResult> {
  try {
    const res = await fetch('/api/content', {cache: 'no-store'});
    if (res.ok) {
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const json = (await res.json()) as {source?: 'github' | 'bundled'; data?: SiteData};
        if (json.data) {
          return {
            data: normalizeSiteData(json.data),
            source: json.source || 'github',
          };
        }
      }
    }
  } catch {
    // Continue to static JSON fallback below
  }

  try {
    const staticRes = await fetch('/content/site-data.json', {cache: 'no-store'});
    if (staticRes.ok) {
      const staticType = staticRes.headers.get('content-type') || '';
      if (staticType.includes('application/json')) {
        const parsed = (await staticRes.json()) as SiteData;
        return {data: normalizeSiteData(parsed), source: 'bundled'};
      }
    }
  } catch {
    // Fallback to embedded initial schema
  }

  return {data: normalizeSiteData(DEFAULT_SITE_DATA), source: 'fallback'};
}

export interface AdminSessionStatus {
  authenticated: boolean;
  authSecretsConfigured: boolean;
  githubConfigured: boolean;
  githubRepo: string | null;
  githubBranch: string | null;
  missingGithubVars?: string[];
  githubOwnerHasSpace?: boolean;
  functionsAvailable: boolean;
}

export async function fetchAdminSession(): Promise<AdminSessionStatus> {
  try {
    const res = await fetch('/api/admin/session', {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
    });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return {
        authenticated: false,
        authSecretsConfigured: false,
        githubConfigured: false,
        githubRepo: null,
        githubBranch: null,
        missingGithubVars: [],
        githubOwnerHasSpace: false,
        functionsAvailable: false,
      };
    }
    const json = (await res.json()) as Omit<AdminSessionStatus, 'functionsAvailable'>;
    return {
      ...json,
      functionsAvailable: true,
    };
  } catch {
    return {
      authenticated: false,
      authSecretsConfigured: false,
      githubConfigured: false,
      githubRepo: null,
      githubBranch: null,
      missingGithubVars: [],
      githubOwnerHasSpace: false,
      functionsAvailable: false,
    };
  }
}

export async function adminLogin(password: string): Promise<{ok: boolean; error?: string}> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'MTH-Admin',
    },
    body: JSON.stringify({password}),
  });
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    return {
      ok: false,
      error:
        'Cloudflare Pages Functions are not active in this local static preview. Deploy to Cloudflare Pages or run "npx wrangler pages dev dist" to test live GitHub persistence.',
    };
  }
  const data = (await res.json()) as {authenticated?: boolean; error?: string};
  if (!res.ok || !data.authenticated) {
    return {ok: false, error: data.error || 'Login failed.'};
  }
  return {ok: true};
}

export async function adminLogout(): Promise<void> {
  await fetch('/api/admin/logout', {
    method: 'POST',
    credentials: 'include',
    headers: {
      'X-Requested-With': 'MTH-Admin',
    },
  }).catch(() => undefined);
}

export interface SaveContentResult {
  ok: boolean;
  commitSha?: string;
  commitUrl?: string;
  updatedAt?: string;
  deploymentNotice?: string;
  error?: string;
}

export async function saveSiteContentToGitHub(
  data: SiteData,
  commitMessage?: string,
): Promise<SaveContentResult> {
  const res = await fetch('/api/admin/save', {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'MTH-Admin',
    },
    body: JSON.stringify({data, commitMessage}),
  });

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    return {
      ok: false,
      error:
        'Cloudflare Pages Functions are inactive in static Vite preview. Save requires Cloudflare Pages runtime with GITHUB_TOKEN configured.',
    };
  }

  const payload = (await res.json()) as SaveContentResult;
  if (!res.ok || !payload.ok) {
    return {
      ok: false,
      error: payload.error || 'GitHub save failed. No changes were confirmed.',
    };
  }
  return payload;
}

export interface UploadImageResult {
  ok: boolean;
  url?: string;
  filename?: string;
  commitSha?: string;
  commitUrl?: string;
  deploymentNotice?: string;
  error?: string;
}

export async function uploadOptimizedImageToGitHub(
  file: File,
  label: string,
): Promise<UploadImageResult> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('label', label);

  const res = await fetch('/api/admin/upload', {
    method: 'POST',
    credentials: 'include',
    headers: {
      'X-Requested-With': 'MTH-Admin',
    },
    body: formData,
  });

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    return {
      ok: false,
      error:
        'Cloudflare Pages Functions are inactive in static preview. Image uploads commit directly to GitHub via /api/admin/upload when hosted on Cloudflare Pages.',
    };
  }

  const payload = (await res.json()) as UploadImageResult;
  if (!res.ok || !payload.ok) {
    return {
      ok: false,
      error: payload.error || 'Image upload to GitHub failed.',
    };
  }
  return payload;
}
