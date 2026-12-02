import type {PagesFunction} from '../lib/types';
import {getGitHubConfig, fetchGitHubFileContent} from '../lib/github';
import {jsonResponse} from '../lib/security';

export const onRequestGet: PagesFunction = async (context) => {
  const ghConfig = getGitHubConfig(context.env);

  if (ghConfig) {
    try {
      const ghFile = await fetchGitHubFileContent(ghConfig, 'content/site-data.json');
      if (ghFile?.content) {
        const parsed = JSON.parse(ghFile.content);
        return jsonResponse(
          {
            source: 'github',
            data: parsed,
          },
          200,
        );
      }
    } catch {
      // Fallback gracefully to bundled static asset below if GitHub read transiently fails
    }
  }

  // Fallback to bundled static /content/site-data.json served via Cloudflare Pages ASSETS
  if (context.env.ASSETS) {
    const assetUrl = new URL('/content/site-data.json', context.request.url);
    const assetRes = await context.env.ASSETS.fetch(assetUrl.toString());
    if (assetRes.ok) {
      const parsed = await assetRes.json();
      return jsonResponse(
        {
          source: 'bundled',
          data: parsed,
        },
        200,
      );
    }
  }

  return jsonResponse({error: 'Site content could not be loaded.'}, 404);
};
