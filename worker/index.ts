import { createRemoteJWKSet, jwtVerify } from 'jose';
import {
  MAX_CONTENT_BYTES,
  MAX_TOTAL_MEDIA_BYTES,
  contentReferencesMedia,
  isContactStatus,
  mediaKindForFile,
  publicMediaUrl,
  safeFileName,
  validateContactInput,
  validateSiteContent
} from './domain';

export interface Env {
  DB: D1Database;
  MEDIA: R2Bucket;
  ASSETS: Fetcher;
  ENVIRONMENT: string;
  DEV_ADMIN_EMAIL?: string;
  ADMIN_EMAIL: string;
  ACCESS_TEAM_DOMAIN: string;
  ACCESS_AUD: string;
  TURNSTILE_SITE_KEY: string;
  TURNSTILE_SECRET_KEY?: string;
}

interface ContentRow { id: string; content: string; updated_at: string }
interface RevisionRow { id: number; content: string; created_at: string }
interface MediaRow {
  id: string;
  bucket: 'site-images' | 'site-documents';
  path: string;
  public_url: string;
  name: string;
  kind: 'image' | 'document';
  mime_type: string;
  alt_text: string;
  size_bytes: number;
  created_at: string;
  updated_at: string;
}

const json = (value: unknown, init: ResponseInit = {}) => {
  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json; charset=utf-8');
  if (!headers.has('Cache-Control')) headers.set('Cache-Control', 'no-store');
  return new Response(JSON.stringify(value), { ...init, headers });
};

const errorMessage = (error: unknown) => error instanceof Error ? error.message : 'Unexpected server error.';

const parseJson = async (request: Request) => {
  const contentLength = Number(request.headers.get('content-length') || 0);
  if (contentLength > MAX_CONTENT_BYTES) throw new Error('Request body is too large.');
  return request.json() as Promise<unknown>;
};

let cachedJwks: { domain: string; value: ReturnType<typeof createRemoteJWKSet> } | null = null;

const requireAdmin = async (request: Request, env: Env) => {
  const url = new URL(request.url);
  const isLocal = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
  if (env.ENVIRONMENT === 'development' && isLocal && env.DEV_ADMIN_EMAIL) {
    if (env.DEV_ADMIN_EMAIL.toLowerCase() !== env.ADMIN_EMAIL.toLowerCase()) throw new Error('Development admin email is not authorized.');
    return env.DEV_ADMIN_EMAIL;
  }

  const token = request.headers.get('cf-access-jwt-assertion');
  if (!token) throw new Response('Authentication required.', { status: 401 });
  const domain = env.ACCESS_TEAM_DOMAIN.replace(/\/$/, '');
  if (!domain.startsWith('https://') || !env.ACCESS_AUD) throw new Error('Cloudflare Access is not configured.');
  if (!cachedJwks || cachedJwks.domain !== domain) {
    cachedJwks = { domain, value: createRemoteJWKSet(new URL(`${domain}/cdn-cgi/access/certs`)) };
  }
  const { payload } = await jwtVerify(token, cachedJwks.value, {
    issuer: domain,
    audience: env.ACCESS_AUD
  });
  const email = typeof payload.email === 'string' ? payload.email.toLowerCase() : '';
  if (email !== env.ADMIN_EMAIL.toLowerCase()) throw new Response('Forbidden.', { status: 403 });
  return email;
};

const fetchContent = async (env: Env, id: string) => {
  const row = await env.DB.prepare('SELECT content FROM site_content WHERE id = ?').bind(id).first<{ content: string }>();
  return row ? JSON.parse(row.content) : null;
};

const fetchDraft = async (env: Env, id: string) => {
  const row = await env.DB.prepare('SELECT content, updated_at FROM site_content_drafts WHERE id = ?').bind(id).first<Pick<ContentRow, 'content' | 'updated_at'>>();
  return row ? { content: JSON.parse(row.content), updated_at: row.updated_at } : null;
};

const publish = async (env: Env, id: string, content: unknown) => {
  const serialized = validateSiteContent(content);
  const now = new Date().toISOString();
  const previous = await env.DB.prepare('SELECT content FROM site_content WHERE id = ?').bind(id).first<{ content: string }>();
  const statements: D1PreparedStatement[] = [];
  if (previous) {
    statements.push(env.DB.prepare('INSERT INTO site_content_revisions (site_id, content, created_at) VALUES (?, ?, ?)').bind(id, previous.content, now));
  }
  statements.push(
    env.DB.prepare('INSERT INTO site_content (id, content, updated_at) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET content = excluded.content, updated_at = excluded.updated_at').bind(id, serialized, now),
    env.DB.prepare('INSERT INTO site_content_drafts (id, content, updated_at) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET content = excluded.content, updated_at = excluded.updated_at').bind(id, serialized, now)
  );
  await env.DB.batch(statements);
};

const verifyTurnstile = async (request: Request, env: Env, token: string) => {
  if (env.ENVIRONMENT === 'development' && !env.TURNSTILE_SECRET_KEY) return;
  if (!env.TURNSTILE_SECRET_KEY || !token) throw new Error('Please complete the security check.');
  const body = new FormData();
  body.set('secret', env.TURNSTILE_SECRET_KEY);
  body.set('response', token);
  const ip = request.headers.get('CF-Connecting-IP');
  if (ip) body.set('remoteip', ip);
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
  const result = await response.json() as { success?: boolean };
  if (!result.success) throw new Error('The security check could not be verified. Please try again.');
};

const handleContact = async (request: Request, env: Env) => {
  const input = validateContactInput(await parseJson(request));
  if (input.company) return json({ ok: true }, { status: 202 });
  await verifyTurnstile(request, env, input.turnstileToken || '');
  const now = new Date().toISOString();
  await env.DB.prepare(`INSERT INTO contact_submissions
    (id, created_at, updated_at, name, email, subject, message, status, admin_note)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'new', '')`)
    .bind(crypto.randomUUID(), now, now, input.name, input.email, input.subject, input.message)
    .run();
  return json({ ok: true }, { status: 201 });
};

const handleMediaGet = async (request: Request, env: Env, key: string) => {
  if (!key || key.includes('..')) return new Response('Not found.', { status: 404 });
  const object = await env.MEDIA.get(key);
  if (!object) return new Response('Not found.', { status: 404 });
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('ETag', object.httpEtag);
  headers.set('Cache-Control', 'public, max-age=3600, s-maxage=86400');
  if (request.method === 'HEAD') return new Response(null, { headers });
  return new Response(object.body, { headers });
};

const listMessages = async (env: Env) => {
  const result = await env.DB.prepare('SELECT * FROM contact_submissions ORDER BY created_at DESC LIMIT 100').all();
  return result.results;
};

const listMedia = async (env: Env) => {
  const result = await env.DB.prepare('SELECT * FROM media_assets ORDER BY created_at DESC').all<MediaRow>();
  return result.results;
};

const uploadMedia = async (request: Request, env: Env) => {
  const contentLength = Number(request.headers.get('content-length') || 0);
  if (contentLength > 21 * 1024 * 1024) throw new Error('Upload is too large.');
  const form = await request.formData();
  const file = form.get('file');
  if (!(file instanceof File)) throw new Error('Choose a file to upload.');
  const details = mediaKindForFile(file);
  if (file.size > details.maxBytes) throw new Error(`File is too large. Maximum size is ${details.maxBytes / 1024 / 1024} MB.`);
  const total = await env.DB.prepare('SELECT COALESCE(SUM(size_bytes), 0) AS total FROM media_assets').first<{ total: number }>();
  if (Number(total?.total || 0) + file.size > MAX_TOTAL_MEDIA_BYTES) throw new Error('The portfolio media library has reached its 1 GB safety limit.');

  const id = crypto.randomUUID();
  const key = `${details.kind}/${id}-${safeFileName(file.name)}`;
  const url = publicMediaUrl(key);
  const now = new Date().toISOString();
  await env.MEDIA.put(key, file, {
    httpMetadata: { contentType: file.type, cacheControl: 'public, max-age=3600' },
    customMetadata: { originalName: file.name, mediaId: id }
  });
  try {
    await env.DB.prepare(`INSERT INTO media_assets
      (id, bucket, path, public_url, name, kind, mime_type, alt_text, size_bytes, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(id, details.bucket, key, url, file.name, details.kind, file.type, details.kind === 'image' ? file.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ') : '', file.size, now, now)
      .run();
  } catch (error) {
    await env.MEDIA.delete(key);
    throw error;
  }
  return env.DB.prepare('SELECT * FROM media_assets WHERE id = ?').bind(id).first<MediaRow>();
};

const mediaIsReferenced = async (env: Env, asset: MediaRow) => {
  const [published, drafts, revisions] = await Promise.all([
    env.DB.prepare('SELECT content FROM site_content').all<{ content: string }>(),
    env.DB.prepare('SELECT content FROM site_content_drafts').all<{ content: string }>(),
    env.DB.prepare('SELECT content FROM site_content_revisions ORDER BY created_at DESC LIMIT 20').all<{ content: string }>()
  ]);
  return [...published.results, ...drafts.results, ...revisions.results]
    .some(row => contentReferencesMedia(row.content, asset.public_url, asset.path));
};

const handleAdmin = async (request: Request, env: Env, path: string) => {
  const email = await requireAdmin(request, env);
  const method = request.method;
  if (path === '/session' && method === 'GET') return json({ email });

  const draftMatch = path.match(/^\/draft\/([^/]+)$/);
  if (draftMatch && method === 'GET') return json(await fetchDraft(env, decodeURIComponent(draftMatch[1])));
  if (draftMatch && method === 'PUT') {
    const body = await parseJson(request) as { content?: unknown };
    const content = validateSiteContent(body.content);
    const now = new Date().toISOString();
    await env.DB.prepare('INSERT INTO site_content_drafts (id, content, updated_at) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET content = excluded.content, updated_at = excluded.updated_at')
      .bind(decodeURIComponent(draftMatch[1]), content, now).run();
    return json({ updated_at: now });
  }

  const publishMatch = path.match(/^\/publish\/([^/]+)$/);
  if (publishMatch && method === 'POST') {
    const body = await parseJson(request) as { content?: unknown };
    await publish(env, decodeURIComponent(publishMatch[1]), body.content);
    return json({ ok: true });
  }

  const revisionsMatch = path.match(/^\/revisions\/([^/]+)$/);
  if (revisionsMatch && method === 'GET') {
    const result = await env.DB.prepare('SELECT id, content, created_at FROM site_content_revisions WHERE site_id = ? ORDER BY created_at DESC LIMIT 20')
      .bind(decodeURIComponent(revisionsMatch[1])).all<RevisionRow>();
    return json(result.results.map(row => ({ ...row, content: JSON.parse(row.content) })));
  }
  const restoreMatch = path.match(/^\/revisions\/(\d+)\/restore$/);
  if (restoreMatch && method === 'POST') {
    const revision = await env.DB.prepare('SELECT site_id, content FROM site_content_revisions WHERE id = ?').bind(Number(restoreMatch[1])).first<{ site_id: string; content: string }>();
    if (!revision) return json({ error: 'Revision not found.' }, { status: 404 });
    await publish(env, revision.site_id, JSON.parse(revision.content));
    return json({ ok: true });
  }

  if (path === '/messages' && method === 'GET') return json(await listMessages(env));
  const messageMatch = path.match(/^\/messages\/([^/]+)$/);
  if (messageMatch && method === 'PATCH') {
    const body = await parseJson(request) as { status?: unknown; admin_note?: unknown };
    const status = body.status === undefined ? undefined : body.status;
    const note = body.admin_note === undefined ? undefined : String(body.admin_note);
    if (status !== undefined && !isContactStatus(status)) throw new Error('Invalid message status.');
    if (note !== undefined && note.length > 5000) throw new Error('Private note is too long.');
    if (status === undefined && note === undefined) throw new Error('No message changes were provided.');
    const now = new Date().toISOString();
    await env.DB.prepare('UPDATE contact_submissions SET status = COALESCE(?, status), admin_note = COALESCE(?, admin_note), updated_at = ? WHERE id = ?')
      .bind(status ?? null, note ?? null, now, decodeURIComponent(messageMatch[1])).run();
    return json({ ok: true, updated_at: now });
  }
  if (messageMatch && method === 'DELETE') {
    await env.DB.prepare('DELETE FROM contact_submissions WHERE id = ?').bind(decodeURIComponent(messageMatch[1])).run();
    return new Response(null, { status: 204 });
  }

  if (path === '/media' && method === 'GET') return json(await listMedia(env));
  if (path === '/media' && method === 'POST') return json(await uploadMedia(request, env), { status: 201 });
  const mediaMatch = path.match(/^\/media\/([^/]+)$/);
  if (mediaMatch && method === 'PATCH') {
    const body = await parseJson(request) as { name?: unknown; alt_text?: unknown };
    const name = body.name === undefined ? undefined : String(body.name).trim();
    const altText = body.alt_text === undefined ? undefined : String(body.alt_text).trim();
    if (name !== undefined && (!name || name.length > 255)) throw new Error('Enter a valid media name.');
    if (altText !== undefined && altText.length > 500) throw new Error('Alternative text is too long.');
    const now = new Date().toISOString();
    await env.DB.prepare('UPDATE media_assets SET name = COALESCE(?, name), alt_text = COALESCE(?, alt_text), updated_at = ? WHERE id = ?')
      .bind(name ?? null, altText ?? null, now, decodeURIComponent(mediaMatch[1])).run();
    return json({ ok: true, updated_at: now });
  }
  if (mediaMatch && method === 'DELETE') {
    const id = decodeURIComponent(mediaMatch[1]);
    const asset = await env.DB.prepare('SELECT * FROM media_assets WHERE id = ?').bind(id).first<MediaRow>();
    if (!asset) return json({ error: 'Media asset not found.' }, { status: 404 });
    if (await mediaIsReferenced(env, asset)) return json({ error: 'Remove this asset from published content, drafts, and recent history before deleting it.' }, { status: 409 });
    await env.MEDIA.delete(asset.path);
    await env.DB.prepare('DELETE FROM media_assets WHERE id = ?').bind(id).run();
    return new Response(null, { status: 204 });
  }

  return json({ error: 'Admin endpoint not found.' }, { status: 404 });
};

export const handleRequest = async (request: Request, env: Env): Promise<Response> => {
  const url = new URL(request.url);
  try {
    if (url.pathname.startsWith('/api/admin')) {
      return await handleAdmin(request, env, url.pathname.slice('/api/admin'.length) || '/');
    }
    const contentMatch = url.pathname.match(/^\/api\/content\/([^/]+)$/);
    if (contentMatch && request.method === 'GET') {
      const content = await fetchContent(env, decodeURIComponent(contentMatch[1]));
      return json(content, { headers: { 'Cache-Control': 'public, max-age=60, s-maxage=300' } });
    }
    if (url.pathname === '/api/config' && request.method === 'GET') {
      return json({ turnstileSiteKey: env.TURNSTILE_SITE_KEY }, { headers: { 'Cache-Control': 'public, max-age=300' } });
    }
    if (url.pathname === '/api/contact' && request.method === 'POST') return await handleContact(request, env);
    if (url.pathname.startsWith('/media/') && (request.method === 'GET' || request.method === 'HEAD')) {
      return await handleMediaGet(request, env, decodeURIComponent(url.pathname.slice('/media/'.length)));
    }
    if (url.pathname.startsWith('/api/')) return json({ error: 'API endpoint not found.' }, { status: 404 });
    return env.ASSETS.fetch(request);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error(error);
    const message = errorMessage(error);
    const status = /not configured|Unexpected server/.test(message) ? 500 : 400;
    return json({ error: message }, { status });
  }
};

export default { fetch: handleRequest } satisfies ExportedHandler<Env>;
