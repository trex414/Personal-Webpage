import type { SiteContent } from '../utils/siteContent';

const REQUEST_TIMEOUT_MS = 12_000;

const requestJson = async <T>(path: string, init: RequestInit = {}, timeoutMessage = 'The request took too long.'): Promise<T> => {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(timeoutMessage), REQUEST_TIMEOUT_MS);
  let response: Response;
  try {
    response = await fetch(path, {
      credentials: 'same-origin',
      ...init,
      signal: controller.signal,
      headers: init.body instanceof FormData ? init.headers : { 'Content-Type': 'application/json', ...init.headers }
    });
  } catch (error) {
    if (controller.signal.aborted) throw new Error(timeoutMessage);
    throw error;
  } finally {
    window.clearTimeout(timer);
  }
  if (!response.ok) {
    const result = await response.json().catch(() => null) as { error?: string } | null;
    throw new Error(result?.error || (response.status === 401 ? 'Authentication is required.' : `Request failed with status ${response.status}.`));
  }
  if (response.status === 204) return undefined as T;
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) throw new Error('The server returned an unexpected response.');
  return response.json() as Promise<T>;
};

export const fetchPublicConfig = () => requestJson<{ turnstileSiteKey: string }>('/api/config');

export const initializeAdminSession = () =>
  requestJson<{ email: string }>('/api/admin/session', {}, 'Authentication took too long.');

export const signOutAdmin = async () => {
  window.location.assign('/cdn-cgi/access/logout');
};

export const fetchSiteContent = (id: string) =>
  requestJson<SiteContent | null>(`/api/content/${encodeURIComponent(id)}`, {}, 'Site content took too long to load.');

export const fetchDraft = (id: string) =>
  requestJson<{ content: SiteContent; updated_at: string } | null>(`/api/admin/draft/${encodeURIComponent(id)}`, {}, 'Draft content took too long to load.');

export const saveDraft = (id: string, content: SiteContent) =>
  requestJson<{ updated_at: string }>(`/api/admin/draft/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify({ content })
  }, 'Saving the draft took too long.');

export const publishSiteContent = (id: string, content: SiteContent) =>
  requestJson<{ ok: true }>(`/api/admin/publish/${encodeURIComponent(id)}`, {
    method: 'POST',
    body: JSON.stringify({ content })
  }, 'Publishing took too long.');

export interface ContentRevision {
  id: number;
  content: SiteContent;
  created_at: string;
}

export const fetchRevisions = (id: string) =>
  requestJson<ContentRevision[]>(`/api/admin/revisions/${encodeURIComponent(id)}`, {}, 'Revision history took too long to load.');

export const restoreRevision = (revisionId: number) =>
  requestJson<{ ok: true }>(`/api/admin/revisions/${revisionId}/restore`, { method: 'POST', body: '{}' }, 'Restoring the revision took too long.');

export const insertContactSubmission = (submission: {
  name: string;
  email: string;
  subject: string;
  message: string;
  company?: string;
  turnstileToken: string;
}) => requestJson<{ ok: true }>('/api/contact', { method: 'POST', body: JSON.stringify(submission) }, 'Sending your message took too long.');

export type ContactStatus = 'new' | 'read' | 'replied' | 'archived';

export interface ContactSubmission {
  id: string;
  created_at: string;
  updated_at: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: ContactStatus;
  admin_note: string;
}

export const fetchContactSubmissions = () =>
  requestJson<ContactSubmission[]>('/api/admin/messages', {}, 'Messages took too long to load.');

export const updateContactSubmission = (id: string, changes: Partial<Pick<ContactSubmission, 'status' | 'admin_note'>>) =>
  requestJson<{ ok: true }>(`/api/admin/messages/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(changes) }, 'Updating the message took too long.');

export const deleteContactSubmission = (id: string) =>
  requestJson<void>(`/api/admin/messages/${encodeURIComponent(id)}`, { method: 'DELETE' }, 'Deleting the message took too long.');

export interface MediaAsset {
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

export const fetchMediaAssets = () =>
  requestJson<MediaAsset[]>('/api/admin/media', {}, 'Media library took too long to load.');

export const uploadMediaFile = (file: File) => {
  const body = new FormData();
  body.set('file', file);
  return requestJson<MediaAsset>('/api/admin/media', { method: 'POST', body }, 'Uploading took too long.');
};

export const updateMediaAsset = (id: string, changes: Partial<Pick<MediaAsset, 'alt_text' | 'name'>>) =>
  requestJson<{ ok: true }>(`/api/admin/media/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(changes) }, 'Updating media details took too long.');

export const deleteMediaAsset = (asset: MediaAsset) =>
  requestJson<void>(`/api/admin/media/${encodeURIComponent(asset.id)}`, { method: 'DELETE' }, 'Deleting media took too long.');
