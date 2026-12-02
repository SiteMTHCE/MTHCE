import type {SiteData} from '../types/site';
import defaultSiteData from '../../content/site-data.json';

export const DEFAULT_SITE_DATA = defaultSiteData as SiteData;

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
            data: json.data,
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
        return {data: parsed, source: 'bundled'};
      }
    }
  } catch {
    // Fallback to embedded initial schema
  }

  return {data: DEFAULT_SITE_DATA, source: 'fallback'};
}

export interface AdminSessionStatus {
  authenticated: boolean;
  authSecretsConfigured: boolean;
  githubConfigured: boolean;
  githubRepo: string | null;
  githubBranch: string | null;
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
