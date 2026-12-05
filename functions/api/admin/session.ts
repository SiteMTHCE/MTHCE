import type {PagesFunction} from '../../lib/types';
import {jsonResponse, requireAdminSession} from '../../lib/security';
import {getGitHubConfig} from '../../lib/github';

export const onRequestGet: PagesFunction = async (context) => {
  const authSecretsConfigured = Boolean(
    context.env.ADMIN_PASSWORD?.trim() && context.env.SESSION_SECRET?.trim(),
  );
  const missingGithubVars: string[] = [];
  if (!context.env.GITHUB_TOKEN?.trim()) missingGithubVars.push('GITHUB_TOKEN');
  if (!context.env.GITHUB_OWNER?.trim()) missingGithubVars.push('GITHUB_OWNER');
  if (!context.env.GITHUB_REPO?.trim()) missingGithubVars.push('GITHUB_REPO');

  const githubOwnerHasSpace = Boolean(
    context.env.GITHUB_OWNER?.trim() && /\s/.test(context.env.GITHUB_OWNER.trim()),
  );

  const githubConfig = getGitHubConfig(context.env);
  const authenticated = await requireAdminSession(context.request, context.env);

  return jsonResponse({
    authenticated,
    authSecretsConfigured,
    githubConfigured: Boolean(githubConfig) && !githubOwnerHasSpace,
    githubRepo: githubConfig ? `${githubConfig.owner}/${githubConfig.repo}` : null,
    githubBranch: githubConfig ? githubConfig.branch : null,
    missingGithubVars,
    githubOwnerHasSpace,
  });
};
