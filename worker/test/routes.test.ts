import { env, exports } from 'cloudflare:workers';
import { describe, expect, it } from 'vitest';

const local = (path: string, init?: RequestInit) => exports.default.fetch(`http://localhost${path}`, init);
const jsonBody = (value: unknown, method = 'POST'): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(value)
});

describe('portfolio Worker routes', () => {
  it('exposes public configuration and rejects unauthenticated production requests', async () => {
    const config = await exports.default.fetch('https://portfolio.example/api/config');
    expect(config.status).toBe(200);
    expect(await config.json()).toEqual({ turnstileSiteKey: '1x00000000000000000000AA' });

    const denied = await exports.default.fetch('https://portfolio.example/api/admin/session');
    expect(denied.status).toBe(401);
  });

  it('saves drafts, publishes atomically, and restores history', async () => {
    const first = { schemaVersion: 4, projects: [{ id: 'first' }] };
    const second = { schemaVersion: 4, projects: [{ id: 'second' }] };
    expect((await local('/api/admin/draft/portfolio', jsonBody({ content: first }, 'PUT'))).status).toBe(200);
    const draft = await (await local('/api/admin/draft/portfolio')).json() as { content: unknown };
    expect(draft.content).toEqual(first);

    expect((await local('/api/admin/publish/portfolio', jsonBody({ content: first }))).status).toBe(200);
    expect((await local('/api/admin/publish/portfolio', jsonBody({ content: second }))).status).toBe(200);
    const revisions = await (await local('/api/admin/revisions/portfolio')).json() as Array<{ id: number; content: unknown }>;
    expect(revisions).toHaveLength(1);
    expect(revisions[0].content).toEqual(first);

    expect((await local(`/api/admin/revisions/${revisions[0].id}/restore`, jsonBody({}))).status).toBe(200);
    expect(await (await exports.default.fetch('https://portfolio.example/api/content/portfolio')).json()).toEqual(first);
  });

  it('accepts contact messages and supports inbox updates and deletion', async () => {
    const response = await exports.default.fetch('https://portfolio.example/api/contact', jsonBody({
      name: 'Visitor', email: 'visitor@example.com', subject: 'Hello', message: 'Portfolio question', turnstileToken: 'test'
    }));
    expect(response.status).toBe(201);
    const messages = await (await local('/api/admin/messages')).json() as Array<{ id: string; status: string; admin_note: string }>;
    expect(messages).toHaveLength(1);
    const id = messages[0].id;
    expect((await local(`/api/admin/messages/${id}`, jsonBody({ status: 'read', admin_note: 'Reviewed' }, 'PATCH'))).status).toBe(200);
    const updated = await (await local('/api/admin/messages')).json() as Array<{ status: string; admin_note: string }>;
    expect(updated[0]).toMatchObject({ status: 'read', admin_note: 'Reviewed' });
    expect((await local(`/api/admin/messages/${id}`, { method: 'DELETE' })).status).toBe(204);
  });

  it('uploads, serves, updates, protects, and deletes R2 media', async () => {
    const upload = async (name: string) => {
      const form = new FormData();
      form.set('file', new File(['image-bytes'], name, { type: 'image/png' }));
      const response = await local('/api/admin/media', { method: 'POST', body: form });
      expect(response.status).toBe(201);
      return response.json() as Promise<{ id: string; path: string; public_url: string }>;
    };

    const used = await upload('used.png');
    const served = await exports.default.fetch(`https://portfolio.example${used.public_url}`);
    expect(served.status).toBe(200);
    expect(new TextDecoder().decode(await served.arrayBuffer())).toBe('image-bytes');
    expect((await local(`/api/admin/media/${used.id}`, jsonBody({ alt_text: 'Used image' }, 'PATCH'))).status).toBe(200);

    await local('/api/admin/publish/portfolio', jsonBody({ content: { schemaVersion: 4, assets: { profilePhoto: used.public_url } } }));
    const protectedDelete = await local(`/api/admin/media/${used.id}`, { method: 'DELETE' });
    expect(protectedDelete.status).toBe(409);

    const unused = await upload('unused.png');
    expect((await local(`/api/admin/media/${unused.id}`, { method: 'DELETE' })).status).toBe(204);
    expect(await env.MEDIA.get(unused.path)).toBeNull();
  });

  it('rejects invalid content and upload types', async () => {
    expect((await local('/api/admin/publish/portfolio', jsonBody({ content: { projects: [] } }))).status).toBe(400);
    const form = new FormData();
    form.set('file', new File(['bad'], 'bad.txt', { type: 'text/plain' }));
    expect((await local('/api/admin/media', { method: 'POST', body: form })).status).toBe(400);
  });
});
