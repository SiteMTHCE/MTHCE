import type {Env} from './types';

export const SESSION_COOKIE_NAME = 'mth_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str: string): Uint8Array<ArrayBuffer> {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function jsonResponse(
  payload: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

export async function timingSafeCompare(a: string, b: string): Promise<boolean> {
  const digestA = new Uint8Array(
    await crypto.subtle.digest('SHA-256', textEncoder.encode(a)),
  );
  const digestB = new Uint8Array(
    await crypto.subtle.digest('SHA-256', textEncoder.encode(b)),
  );
  let diff = 0;
  for (let i = 0; i < digestA.length; i++) {
    diff |= digestA[i] ^ digestB[i];
  }
  return diff === 0 && a.length === b.length;
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    textEncoder.encode(secret),
    {name: 'HMAC', hash: 'SHA-256'},
    false,
    ['sign', 'verify'],
  );
}

interface SessionPayload {
  sub: 'admin';
  iat: number;
  exp: number;
  nonce: string;
}

export async function createSignedSessionToken(secret: string): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const randomBytes = crypto.getRandomValues(new Uint8Array(12));
  const payload: SessionPayload = {
    sub: 'admin',
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
    nonce: toBase64Url(randomBytes),
  };
  const encodedPayload = toBase64Url(textEncoder.encode(JSON.stringify(payload)));
  const key = await importHmacKey(secret);
  const signature = await crypto.subtle.sign('HMAC', key, textEncoder.encode(encodedPayload));
  const encodedSig = toBase64Url(new Uint8Array(signature));
  return `${encodedPayload}.${encodedSig}`;
}

export async function verifySignedSessionToken(
  token: string,
  secret: string,
): Promise<boolean> {
  if (!token || !secret) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;

  const [encodedPayload, encodedSig] = parts;
  if (!encodedPayload || !encodedSig) return false;

  try {
    const key = await importHmacKey(secret);
    const sigBytes = fromBase64Url(encodedSig);
    const isValidSig = await crypto.subtle.verify(
      'HMAC',
      key,
      sigBytes,
      textEncoder.encode(encodedPayload),
    );
    if (!isValidSig) return false;

    const payloadRaw = textDecoder.decode(fromBase64Url(encodedPayload));
    const payload = JSON.parse(payloadRaw) as SessionPayload;
    const now = Math.floor(Date.now() / 1000);
    return payload.sub === 'admin' && typeof payload.exp === 'number' && payload.exp > now;
  } catch {
    return false;
  }
}

export function getCookieValue(request: Request, cookieName: string): string | null {
  const cookieHeader = request.headers.get('Cookie');
  if (!cookieHeader) return null;
  const cookies = cookieHeader.split(';');
  for (const raw of cookies) {
    const idx = raw.indexOf('=');
    if (idx === -1) continue;
    const name = raw.slice(0, idx).trim();
    if (name === cookieName) {
      return decodeURIComponent(raw.slice(idx + 1).trim());
    }
  }
  return null;
}

export function buildSessionCookieHeader(request: Request, value: string, maxAgeSeconds: number): string {
  const url = new URL(request.url);
  const isHttps =
    url.protocol === 'https:' || request.headers.get('x-forwarded-proto') === 'https';

  if (isHttps) {
    return `${SESSION_COOKIE_NAME}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAgeSeconds}; HttpOnly; Secure; SameSite=None; Partitioned`;
  }
  return `${SESSION_COOKIE_NAME}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAgeSeconds}; HttpOnly; SameSite=Lax`;
}

export function verifyCsrfRequest(request: Request): boolean {
  const customHeader = request.headers.get('X-Requested-With');
  if (customHeader !== 'MTH-Admin') {
    return false;
  }
  const origin = request.headers.get('Origin');
  if (!origin) return true; // Non-browser clients without Origin are still blocked by cookie/session auth

  try {
    const originHost = new URL(origin).host.toLowerCase();
    const requestHost = (
      request.headers.get('X-Forwarded-Host') ||
      request.headers.get('Host') ||
      new URL(request.url).host
    ).toLowerCase();
    return originHost === requestHost;
  } catch {
    return false;
  }
}

export async function requireAdminSession(request: Request, env: Env): Promise<boolean> {
  if (!env.SESSION_SECRET) return false;
  const token = getCookieValue(request, SESSION_COOKIE_NAME);
  if (!token) return false;
  return verifySignedSessionToken(token, env.SESSION_SECRET);
}

export function isSafePublicUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  if (trimmed.startsWith('#')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeSiteUrls(obj: unknown): boolean {
  if (obj === null || typeof obj !== 'object') return true;
  if (Array.isArray(obj)) {
    return obj.every((item) => sanitizeSiteUrls(item));
  }
  const record = obj as Record<string, unknown>;
  for (const [key, val] of Object.entries(record)) {
    const isUrlField =
      /url|image|link|favicon/i.test(key) && typeof val === 'string';
    if (isUrlField && !isSafePublicUrl(val)) {
      return false;
    }
    if (key === 'images' && Array.isArray(val)) {
      for (const imgUrl of val) {
        if (typeof imgUrl !== 'string' || !isSafePublicUrl(imgUrl)) {
          return false;
        }
      }
    }
    if (typeof val === 'object' && val !== null && !sanitizeSiteUrls(val)) {
      return false;
    }
  }
  return true;
}
