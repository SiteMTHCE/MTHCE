import type {PagesFunction} from '../../lib/types';
import {
  jsonResponse,
  buildSessionCookieHeader,
  verifyCsrfRequest,
} from '../../lib/security';

export const onRequestPost: PagesFunction = async (context) => {
  if (!verifyCsrfRequest(context.request)) {
    return jsonResponse({error: 'Invalid request origin.'}, 403);
  }

  const expiredCookie = buildSessionCookieHeader(context.request, '', 0);
  return jsonResponse({authenticated: false}, 200, {'Set-Cookie': expiredCookie});
};
