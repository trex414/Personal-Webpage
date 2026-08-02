import { createClient, type Session } from '@supabase/supabase-js';
import type { SiteContent } from '../utils/siteContent';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
const ADMIN_EMAIL = 'treyrosenfeldt@gmail.com';
const REQUEST_TIMEOUT_MS = 12_000;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce'
      }
    })
  : null;

let currentSession: Session | null = null;

const withTimeout = async <T>(request: PromiseLike<T>, message: string): Promise<T> => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      Promise.resolve(request),
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => reject(new Error(message)), REQUEST_TIMEOUT_MS);
      })
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
};

const requireClient = () => {
  if (!supabase) throw new Error('Supabase is not configured.');
  return supabase;
};

const ensureAllowedAdmin = (session: Session | null) => {
  const email = session?.user.email?.toLowerCase();
  if (!session || email !== ADMIN_EMAIL) {
    throw new Error('This account is not authorized to manage the portfolio.');
  }
  return session;
};

export const getAdminSession = () => ({
  email: currentSession?.user.email ?? null,
  accessToken: currentSession?.access_token ?? null
});

export const initializeAdminSession = async () => {
  const client = requireClient();
  const { data, error } = await withTimeout(
    client.auth.getSession(),
    'Authentication took too long. Check your connection and try again.'
  );
  if (error) throw error;
  currentSession = data.session;
  if (currentSession) {
    try {
      ensureAllowedAdmin(currentSession);
    } catch (authorizationError) {
      await client.auth.signOut();
      currentSession = null;
      throw authorizationError;
    }
  }
  return getAdminSession();
};

export const onAdminAuthStateChange = (callback: (email: string | null, event: string) => void) => {
  const client = requireClient();
  const { data } = client.auth.onAuthStateChange((event, session) => {
    currentSession = session;
    const email = session?.user.email?.toLowerCase() === ADMIN_EMAIL ? session.user.email ?? null : null;
    callback(email, event);
  });
  return () => data.subscription.unsubscribe();
};

export const signInAdmin = async (email: string, password: string) => {
  const client = requireClient();
  const { data, error } = await withTimeout(
    client.auth.signInWithPassword({ email, password }),
    'Login took too long. Check your connection and try again.'
  );
  if (error) throw error;
  try {
    currentSession = ensureAllowedAdmin(data.session);
  } catch (authorizationError) {
    await client.auth.signOut();
    throw authorizationError;
  }
  return { email: currentSession.user.email!, accessToken: currentSession.access_token };
};

export const signInWithGoogle = async () => {
  const client = requireClient();
  const { error } = await client.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${window.location.origin}/admin` }
  });
  if (error) throw error;
};

export const sendAdminPasswordReset = async (email: string) => {
  const client = requireClient();
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail !== ADMIN_EMAIL) {
    throw new Error('Password recovery is only available for the portfolio owner.');
  }
  const { error } = await withTimeout(
    client.auth.resetPasswordForEmail(normalizedEmail, {
      redirectTo: `${window.location.origin}/admin`
    }),
    'Password recovery took too long.'
  );
  if (error) throw error;
};

export const updateAdminPassword = async (password: string) => {
  if (password.length < 12) throw new Error('Use at least 12 characters for the new password.');
  const client = requireClient();
  ensureAllowedAdmin((await client.auth.getSession()).data.session);
  const { error } = await withTimeout(client.auth.updateUser({ password }), 'Updating the password took too long.');
  if (error) throw error;
};

export const signOutAdmin = async () => {
  if (supabase) await supabase.auth.signOut();
  currentSession = null;
};

export const fetchSiteContent = async (id: string) => {
  const client = requireClient();
  const { data, error } = await withTimeout(
    client.from('site_content').select('content').eq('id', id).maybeSingle(),
    'Site content took too long to load.'
  );
  if (error) throw error;
  return data?.content ?? null;
};

export const fetchDraft = async (id: string) => {
  const client = requireClient();
  ensureAllowedAdmin((await client.auth.getSession()).data.session);
  const { data, error } = await withTimeout(
    client.from('site_content_drafts').select('content, updated_at').eq('id', id).maybeSingle(),
    'Draft content took too long to load.'
  );
  if (error) throw error;
  return data as { content: SiteContent; updated_at: string } | null;
};

export const saveDraft = async (id: string, content: SiteContent) => {
  const client = requireClient();
  const { error } = await withTimeout(
    client.from('site_content_drafts').upsert({
      id,
      content,
      updated_at: new Date().toISOString()
    }),
    'Saving the draft took too long.'
  );
  if (error) throw error;
};

export const publishSiteContent = async (id: string, content: SiteContent) => {
  const client = requireClient();
  const { error } = await withTimeout(
    client.rpc('publish_site_content', { p_id: id, p_content: content }),
    'Publishing took too long.'
  );
  if (error) throw error;
};

export interface ContentRevision {
  id: number;
  content: SiteContent;
  created_at: string;
}

export const fetchRevisions = async (id: string) => {
  const client = requireClient();
  const { data, error } = await withTimeout(
    client
      .from('site_content_revisions')
      .select('id, content, created_at')
      .eq('site_id', id)
      .order('created_at', { ascending: false })
      .limit(20),
    'Revision history took too long to load.'
  );
  if (error) throw error;
  return (data ?? []) as ContentRevision[];
};

export const restoreRevision = async (revisionId: number) => {
  const client = requireClient();
  const { error } = await withTimeout(
    client.rpc('restore_site_content_revision', { p_revision_id: revisionId }),
    'Restoring the revision took too long.'
  );
  if (error) throw error;
};

export const insertContactSubmission = async (submission: {
  name: string;
  email: string;
  subject: string;
  message: string;
  company?: string;
}) => {
  if (!supabaseAnonKey) throw new Error('Supabase is not configured.');
  const response = await withTimeout(
    fetch('/api/contact', {
      method: 'POST',
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(submission)
    }),
    'Sending your message took too long.'
  );
  if (!response.ok) {
    const result = await response.json().catch(() => null) as { error?: string } | null;
    throw new Error(result?.error || 'The message service could not accept your request.');
  }
};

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

export const fetchContactSubmissions = async () => {
  const client = requireClient();
  const { data, error } = await withTimeout(
    client.from('contact_submissions').select('*').order('created_at', { ascending: false }).limit(100),
    'Messages took too long to load.'
  );
  if (error) throw error;
  return (data ?? []) as ContactSubmission[];
};

export const updateContactSubmission = async (
  id: string,
  changes: Partial<Pick<ContactSubmission, 'status' | 'admin_note'>>
) => {
  const client = requireClient();
  const { error } = await withTimeout(
    client.from('contact_submissions').update({ ...changes, updated_at: new Date().toISOString() }).eq('id', id),
    'Updating the message took too long.'
  );
  if (error) throw error;
};

export const deleteContactSubmission = async (id: string) => {
  const client = requireClient();
  const { error } = await withTimeout(
    client.from('contact_submissions').delete().eq('id', id),
    'Deleting the message took too long.'
  );
  if (error) throw error;
};

export interface MediaAsset {
  id: string;
  bucket: string;
  path: string;
  public_url: string;
  name: string;
  kind: 'image' | 'document';
  alt_text: string;
  size_bytes: number;
  created_at: string;
  updated_at: string;
}

export const fetchMediaAssets = async () => {
  const client = requireClient();
  const { data, error } = await withTimeout(
    client.from('media_assets').select('*').order('created_at', { ascending: false }),
    'Media library took too long to load.'
  );
  if (error) throw error;
  return (data ?? []) as MediaAsset[];
};

export const saveMediaAsset = async (asset: Omit<MediaAsset, 'id' | 'created_at' | 'updated_at'>) => {
  const client = requireClient();
  const now = new Date().toISOString();
  const { data, error } = await withTimeout(
    client.from('media_assets').upsert({ ...asset, updated_at: now }, { onConflict: 'bucket,path' }).select('*').single(),
    'Saving media details took too long.'
  );
  if (error) throw error;
  return data as MediaAsset;
};

export const updateMediaAsset = async (id: string, changes: Partial<Pick<MediaAsset, 'alt_text' | 'name'>>) => {
  const client = requireClient();
  const { error } = await withTimeout(
    client.from('media_assets').update({ ...changes, updated_at: new Date().toISOString() }).eq('id', id),
    'Updating media details took too long.'
  );
  if (error) throw error;
};

export const deleteMediaAsset = async (asset: MediaAsset) => {
  const client = requireClient();
  const { storageError } = await client.storage.from(asset.bucket).remove([asset.path]).then(({ error }) => ({ storageError: error }));
  if (storageError) throw storageError;
  const { error } = await client.from('media_assets').delete().eq('id', asset.id);
  if (error) throw error;
};

export const uploadPublicFile = async (bucket: string, path: string, file: File) => {
  const client = requireClient();
  const maxBytes = bucket === 'site-images' ? 10 * 1024 * 1024 : 20 * 1024 * 1024;
  if (file.size > maxBytes) throw new Error(`File is too large. Maximum size is ${maxBytes / 1024 / 1024} MB.`);
  if (bucket === 'site-images' && !file.type.startsWith('image/')) throw new Error('Choose an image file.');
  if (bucket === 'site-documents' && file.type !== 'application/pdf') throw new Error('Choose a PDF file.');

  const { error } = await withTimeout(
    client.storage.from(bucket).upload(path, file, { upsert: true, cacheControl: '3600' }),
    'Uploading took too long.'
  );
  if (error) throw error;
  return client.storage.from(bucket).getPublicUrl(path).data.publicUrl;
};

export const deletePublicFile = async (bucket: string, publicUrl: string) => {
  const client = requireClient();
  const marker = `/storage/v1/object/public/${bucket}/`;
  const path = decodeURIComponent(publicUrl.split(marker)[1] ?? '');
  if (!path) return;
  const { error } = await client.storage.from(bucket).remove([path]);
  if (error) throw error;
};
