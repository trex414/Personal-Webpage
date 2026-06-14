const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

const ACCESS_TOKEN_KEY = 'portfolio-admin-access-token';
const ADMIN_EMAIL_KEY = 'portfolio-admin-email';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

const getHeaders = (token?: string) => ({
  apikey: supabaseAnonKey as string,
  Authorization: `Bearer ${token ?? supabaseAnonKey}`,
  'Content-Type': 'application/json'
});

export const getAdminSession = () => ({
  email: localStorage.getItem(ADMIN_EMAIL_KEY),
  accessToken: localStorage.getItem(ACCESS_TOKEN_KEY)
});

export const signInAdmin = async (email: string, password: string) => {
  if (!supabaseUrl || !supabaseAnonKey) throw new Error('Supabase is not configured.');

  const response = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ email, password })
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.error_description ?? data.msg ?? 'Unable to sign in.');

  localStorage.setItem(ACCESS_TOKEN_KEY, data.access_token);
  localStorage.setItem(ADMIN_EMAIL_KEY, data.user.email);

  return { email: data.user.email as string, accessToken: data.access_token as string };
};

export const signOutAdmin = () => {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(ADMIN_EMAIL_KEY);
};

export const fetchSiteContent = async (id: string) => {
  if (!supabaseUrl || !supabaseAnonKey) return null;

  const response = await fetch(`${supabaseUrl}/rest/v1/site_content?id=eq.${id}&select=content`, {
    headers: getHeaders()
  });

  if (!response.ok) throw new Error(await response.text());

  const data = await response.json();
  return data[0]?.content ?? null;
};

export const insertContactSubmission = async (submission: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) => {
  if (!supabaseUrl || !supabaseAnonKey) throw new Error('Supabase is not configured.');

  const response = await fetch(`${supabaseUrl}/rest/v1/contact_submissions`, {
    method: 'POST',
    headers: {
      ...getHeaders(),
      Prefer: 'return=minimal'
    },
    body: JSON.stringify(submission)
  });

  if (!response.ok) throw new Error(await response.text());
};

export const saveSiteContent = async (id: string, content: unknown, token: string) => {
  if (!supabaseUrl || !supabaseAnonKey) throw new Error('Supabase is not configured.');

  const response = await fetch(`${supabaseUrl}/rest/v1/site_content`, {
    method: 'POST',
    headers: {
      ...getHeaders(token),
      Prefer: 'resolution=merge-duplicates,return=minimal'
    },
    body: JSON.stringify({
      id,
      content,
      updated_at: new Date().toISOString()
    })
  });

  if (!response.ok) throw new Error(await response.text());
};

export const uploadPublicFile = async (bucket: string, path: string, file: File, token: string) => {
  if (!supabaseUrl || !supabaseAnonKey) throw new Error('Supabase is not configured.');

  const response = await fetch(`${supabaseUrl}/storage/v1/object/${bucket}/${path}`, {
    method: 'POST',
    headers: {
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${token}`,
      'Cache-Control': '3600',
      'Content-Type': file.type || 'application/octet-stream',
      'x-upsert': 'true'
    },
    body: file
  });

  if (!response.ok) throw new Error(await response.text());

  return `${supabaseUrl}/storage/v1/object/public/${bucket}/${path}`;
};
