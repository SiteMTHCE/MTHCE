import type {PagesFunction} from '../../lib/types';
import {
  jsonResponse,
  requireAdminSession,
  verifyCsrfRequest,
  sanitizeSiteUrls,
} from '../../lib/security';
import {getGitHubConfig, commitMultipleTextFiles} from '../../lib/github';

export const onRequestPost: PagesFunction = async (context) => {
  if (!verifyCsrfRequest(context.request)) {
    return jsonResponse({error: 'Invalid request origin or missing security header.'}, 403);
  }

  const authenticated = await requireAdminSession(context.request, context.env);
  if (!authenticated) {
    return jsonResponse({error: 'Authentication required. Please log in again.'}, 401);
  }

  const ghConfig = getGitHubConfig(context.env);
  if (!ghConfig) {
    return jsonResponse(
      {
        error:
          'GitHub repository configuration (GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO) is incomplete in Cloudflare Pages variables.',
      },
      503,
    );
  }

  let body: {data?: Record<string, unknown>; commitMessage?: string};
  try {
    body = (await context.request.json()) as {
      data?: Record<string, unknown>;
      commitMessage?: string;
    };
  } catch {
    return jsonResponse({error: 'Invalid JSON request body.'}, 400);
  }

  const siteData = body.data;
  if (!siteData || typeof siteData !== 'object') {
    return jsonResponse({error: 'Missing site configuration payload.'}, 400);
  }

  // Validate required top-level structure before saving to repository
  const requiredSections = ['company', 'chairman', 'contact', 'homepage', 'services', 'projects', 'seo', 'settings'];
  for (const key of requiredSections) {
    if (!(key in siteData)) {
      return jsonResponse({error: `Missing required section: ${key}`}, 400);
    }
  }

  if (!sanitizeSiteUrls(siteData)) {
    return jsonResponse(
      {error: 'Rejected unsafe URL scheme inside content fields.'},
      400,
    );
  }

  const updatedPayload = {
    ...siteData,
    updatedAt: new Date().toISOString(),
  };

  const formattedJson = JSON.stringify(updatedPayload, null, 2) + '\n';
  const safeSummary =
    typeof body.commitMessage === 'string' && body.commitMessage.trim()
      ? body.commitMessage.trim().slice(0, 100)
      : 'chore(cms): update site-data.json via MTH Admin Panel';

  try {
    const commit = await commitMultipleTextFiles(
      ghConfig,
      [
        {path: 'content/site-data.json', content: formattedJson},
        {path: 'public/content/site-data.json', content: formattedJson},
      ],
      safeSummary,
    );

    return jsonResponse({
      ok: true,
      commitSha: commit.commitSha,
      commitUrl: commit.commitUrl,
      updatedAt: updatedPayload.updatedAt,
      deploymentNotice:
        'Changes committed to GitHub. Cloudflare Pages automatic deployment may take 30–90 seconds to propagate globally.',
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'GitHub commit failed.';
    return jsonResponse({error: message}, 502);
  }
};
