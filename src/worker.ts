import type {Env, EventContext} from '../functions/lib/types';
import {onRequestGet as getContent} from '../functions/api/content';
import {onRequestGet as getSession} from '../functions/api/admin/session';
import {onRequestPost as postLogin} from '../functions/api/admin/login';
import {onRequestPost as postLogout} from '../functions/api/admin/logout';
import {onRequestPost as postSave} from '../functions/api/admin/save';
import {onRequestPost as postUpload} from '../functions/api/admin/upload';
import {jsonResponse} from '../functions/lib/security';

interface WorkerExecutionContext {
  waitUntil?: (promise: Promise<unknown>) => void;
}

function createEventContext(
  request: Request,
  env: Env,
  ctx?: WorkerExecutionContext,
): EventContext<Env> {
  return {
    request,
    env,
    params: {},
    waitUntil: (promise: Promise<unknown>) => {
      if (ctx && typeof ctx.waitUntil === 'function') {
        ctx.waitUntil(promise);
      }
    },
    next: async (input?: Request | string, init?: RequestInit) => {
      if (env.ASSETS) {
        return env.ASSETS.fetch(input ?? request, init);
      }
      return new Response('Not Found', {status: 404});
    },
  };
}

export default {
  async fetch(
    request: Request,
    env: Env,
    ctx?: WorkerExecutionContext,
  ): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname.replace(/\/+$/, '') || '/';
    const method = request.method.toUpperCase();
    const context = createEventContext(request, env, ctx);

    if (pathname === '/api/content' && method === 'GET') {
      return getContent(context);
    }
    if (pathname === '/api/admin/session' && method === 'GET') {
      return getSession(context);
    }
    if (pathname === '/api/admin/login' && method === 'POST') {
      return postLogin(context);
    }
    if (pathname === '/api/admin/logout' && method === 'POST') {
      return postLogout(context);
    }
    if (pathname === '/api/admin/save' && method === 'POST') {
      return postSave(context);
    }
    if (pathname === '/api/admin/upload' && method === 'POST') {
      return postUpload(context);
    }

    if (pathname.startsWith('/api/')) {
      return jsonResponse({error: 'API endpoint not found or method not allowed.'}, 404);
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response('Static assets binding (ASSETS) is not configured.', {status: 500});
  },
};
