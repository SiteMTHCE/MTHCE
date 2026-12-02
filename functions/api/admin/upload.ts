import type {PagesFunction} from '../../lib/types';
import {jsonResponse, requireAdminSession, verifyCsrfRequest} from '../../lib/security';
import {getGitHubConfig, commitBinaryFileToGitHub} from '../../lib/github';

const ALLOWED_MIME_EXT: Record<string, string> = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/png': 'png',
};

const MAX_UPLOAD_BYTES = 2.5 * 1024 * 1024; // 2.5 MB limit after client optimization

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  const parts: string[] = [];
  for (let i = 0; i < bytes.length; i += chunkSize) {
    parts.push(String.fromCharCode(...bytes.subarray(i, i + chunkSize)));
  }
  return btoa(parts.join(''));
}

function matchesImageMagicBytes(bytes: Uint8Array, mime: string): boolean {
  if (bytes.length < 12) return false;
  if (mime === 'image/jpeg') {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mime === 'image/png') {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }
  if (mime === 'image/webp') {
    return (
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    );
  }
  return false;
}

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

  let formData: FormData;
  try {
    formData = await context.request.formData();
  } catch {
    return jsonResponse({error: 'Expected multipart form upload.'}, 400);
  }

  const fileEntry = formData.get('file');
  if (!fileEntry || typeof fileEntry === 'string') {
    return jsonResponse({error: 'No image file provided.'}, 400);
  }

  const ext = ALLOWED_MIME_EXT[fileEntry.type];
  if (!ext) {
    return jsonResponse(
      {error: 'Unsupported file type. Allowed formats: WebP, JPEG, PNG.'},
      400,
    );
  }

  if (fileEntry.size <= 0 || fileEntry.size > MAX_UPLOAD_BYTES) {
    return jsonResponse(
      {error: 'Image exceeds maximum size limit of 2.5 MB.'},
      400,
    );
  }

  const rawHint = formData.get('label');
  const baseName = (typeof rawHint === 'string' && rawHint.trim() ? rawHint : fileEntry.name || 'image')
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'asset';

  const timestamp = Date.now();
  const safeFilename = `mth-${baseName}-${timestamp}.${ext}`;
  const repoPath = `public/uploads/${safeFilename}`;
  const publicUrl = `/uploads/${safeFilename}`;

  try {
    const buffer = await fileEntry.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    if (!matchesImageMagicBytes(bytes, fileEntry.type)) {
      return jsonResponse(
        {error: 'File contents do not match the declared image format (WebP, JPEG, or PNG).'},
        400,
      );
    }
    const base64 = arrayBufferToBase64(buffer);
    const commit = await commitBinaryFileToGitHub(
      ghConfig,
      repoPath,
      base64,
      `chore(cms): upload image ${safeFilename}`,
    );

    return jsonResponse({
      ok: true,
      url: publicUrl,
      filename: safeFilename,
      commitSha: commit.commitSha,
      commitUrl: commit.commitUrl,
      deploymentNotice:
        'Image committed to GitHub /public/uploads/. Cloudflare Pages rebuild will publish the new file URL shortly.',
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Image upload failed.';
    return jsonResponse({error: message}, 502);
  }
};
