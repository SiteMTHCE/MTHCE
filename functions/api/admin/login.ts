import type {PagesFunction} from '../../lib/types';
import {
  jsonResponse,
  timingSafeCompare,
  createSignedSessionToken,
  buildSessionCookieHeader,
  verifyCsrfRequest,
} from '../../lib/security';

export const onRequestPost: PagesFunction = async (context) => {
  if (!verifyCsrfRequest(context.request)) {
    return jsonResponse({error: 'Invalid request origin or missing security header.'}, 403);
  }

  const adminPassword = context.env.ADMIN_PASSWORD?.trim();
  const sessionSecret = context.env.SESSION_SECRET?.trim();

  if (!adminPassword || !sessionSecret) {
    return jsonResponse(
      {
        error:
          'Server authentication secrets (ADMIN_PASSWORD and SESSION_SECRET) are not configured in Cloudflare Pages environment settings.',
      },
      503,
    );
  }

  let body: {password?: string};
  try {
    body = (await context.request.json()) as {password?: string};
  } catch {
    return jsonResponse({error: 'Invalid JSON payload.'}, 400);
  }

  const submitted = typeof body.password === 'string' ? body.password : '';
  if (!submitted) {
    return jsonResponse({error: 'Password is required.'}, 400);
  }

  const isMatch = await timingSafeCompare(submitted, adminPassword);
  if (!isMatch) {
    return jsonResponse({error: 'Invalid administrator credentials.'}, 401);
  }

  const token = await createSignedSessionToken(sessionSecret);
  const cookieHeader = buildSessionCookieHeader(context.request, token, 60 * 60 * 12);

  return jsonResponse(
    {authenticated: true},
    200,
    {'Set-Cookie': cookieHeader},
  );
};
