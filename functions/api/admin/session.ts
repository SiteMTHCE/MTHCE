import type {PagesFunction} from '../../lib/types';
import {jsonResponse, requireAdminSession} from '../../lib/security';
import {getGitHubConfig} from '../../lib/github';

export const onRequestGet: PagesFunction = async (context) => {
  const authSecretsConfigured = Boolean(
    context.env.ADMIN_PASSWORD?.trim() && context.env.SESSION_SECRET?.trim(),
  );
  const missingGithubVars: string[] = [];
  if (!context.env.GITHUB_TOKEN?.trim()) missingGithubVars.push('GITHUB_TOKEN');

  const githubConfig = getGitHubConfig(context.env);
  const authenticated = await requireAdminSession(context.request, context.env);

  return jsonResponse({
    authenticated,
    authSecretsConfigured,
    githubConfigured: Boolean(githubConfig),
    githubRepo: githubConfig ? `${githubConfig.owner}/${githubConfig.repo}` : null,
    githubBranch: githubConfig ? githubConfig.branch : null,
    missingGithubVars,
    githubOwnerHasSpace: false,
  });
};
