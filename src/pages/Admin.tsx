import { type ChangeEvent, type FormEvent, useEffect, useState } from 'react';
import { Database, FileUp, Image, LogOut, Save, ShieldCheck } from 'lucide-react';
import { getAdminSession, isSupabaseConfigured, saveSiteContent, signInAdmin, signOutAdmin, uploadPublicFile } from '../lib/supabase';
import { SITE_CONTENT_KEY, useSiteContent } from '../hooks/useSiteContent';
import { SiteContent } from '../utils/siteContent';

type JsonField = 'resume' | 'projects' | 'linkedInPosts';

const Admin = () => {
  const { content } = useSiteContent();
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [draft, setDraft] = useState<SiteContent>(content);
  const [jsonDrafts, setJsonDrafts] = useState<Record<JsonField, string>>({
    resume: '',
    projects: '',
    linkedInPosts: ''
  });
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setDraft(content);
    setJsonDrafts({
      resume: JSON.stringify(content.resume, null, 2),
      projects: JSON.stringify(content.projects, null, 2),
      linkedInPosts: JSON.stringify(content.linkedInPosts, null, 2)
    });
  }, [content]);

  useEffect(() => {
    setSessionEmail(getAdminSession().email);
  }, []);

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    try {
      const session = await signInAdmin(email, password);
      setSessionEmail(session.email);
    } catch (signInError) {
      setError(signInError instanceof Error ? signInError.message : 'Unable to sign in.');
    }
  };

  const updatePageText = (key: keyof SiteContent['pages'], value: string) => {
    setDraft(current => ({
      ...current,
      pages: {
        ...current.pages,
        [key]: value
      }
    }));
  };

  const updateAsset = (key: keyof SiteContent['assets'], value: string) => {
    setDraft(current => ({
      ...current,
      assets: {
        ...current.assets,
        [key]: value
      }
    }));
  };

  const updateBackground = (value: string) => {
    setDraft(current => ({
      ...current,
      pages: {
        ...current.pages,
        aboutBackground: value.split('\n\n').map(paragraph => paragraph.trim()).filter(Boolean)
      }
    }));
  };

  const updateJsonDraft = (field: JsonField, value: string) => {
    setJsonDrafts(current => ({ ...current, [field]: value }));
  };

  const parseJsonDrafts = () => ({
    resume: JSON.parse(jsonDrafts.resume) as SiteContent['resume'],
    projects: JSON.parse(jsonDrafts.projects) as SiteContent['projects'],
    linkedInPosts: JSON.parse(jsonDrafts.linkedInPosts) as SiteContent['linkedInPosts']
  });

  const saveContent = async () => {
    const { accessToken } = getAdminSession();
    if (!accessToken) {
      setError('Please log in again before saving.');
      return;
    }

    setIsSaving(true);
    setStatus(null);
    setError(null);

    try {
      const parsed = parseJsonDrafts();
      const nextContent = { ...draft, ...parsed };
      await saveSiteContent(SITE_CONTENT_KEY, nextContent, accessToken);

      setDraft(nextContent);
      setStatus('Saved. Refresh the public site to see the latest content.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to save content.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileUpload = async (
    event: ChangeEvent<HTMLInputElement>,
    bucket: string,
    assetKey: keyof SiteContent['assets']
  ) => {
    const { accessToken } = getAdminSession();
    if (!event.target.files?.[0]) return;
    if (!accessToken) {
      setError('Please log in again before uploading.');
      return;
    }

    setError(null);
    setStatus(null);
    const file = event.target.files[0];
    const safeName = file.name.replace(/[^a-z0-9._-]/gi, '-').toLowerCase();
    const path = `${assetKey}/${Date.now()}-${safeName}`;
    try {
      const publicUrl = await uploadPublicFile(bucket, path, file, accessToken);
      updateAsset(assetKey, publicUrl);
      setStatus(`${file.name} uploaded. Save content to publish this asset URL.`);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Unable to upload file.');
      return;
    }
  };

  if (!isSupabaseConfigured) {
    return (
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Admin Setup Needed</h1>
            <p className="text-gray-700">
              Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to your local `.env` file and Vercel environment variables.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!sessionEmail) {
    return (
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4 md:px-6 max-w-md">
          <form onSubmit={handleLogin} className="bg-white rounded-lg shadow-sm p-6 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="text-primary-600" size={24} />
              <h1 className="text-2xl font-bold text-gray-900">Admin Login</h1>
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <input
              type="email"
              value={email}
              onChange={event => setEmail(event.target.value)}
              placeholder="Email"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              required
            />
            <input
              type="password"
              value={password}
              onChange={event => setPassword(event.target.value)}
              placeholder="Password"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              required
            />
            <button className="w-full bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-4 rounded-lg">
              Log In
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-16">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Portfolio Admin</h1>
            <p className="text-gray-600">Signed in as {sessionEmail}</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={saveContent}
              disabled={isSaving}
              className="inline-flex items-center bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-4 rounded-lg disabled:opacity-60"
            >
              <Save size={18} className="mr-2" />
              {isSaving ? 'Saving...' : 'Save Content'}
            </button>
            <button
              onClick={() => {
                signOutAdmin();
                setSessionEmail(null);
              }}
              className="inline-flex items-center bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2 px-4 rounded-lg"
            >
              <LogOut size={18} className="mr-2" />
              Log Out
            </button>
          </div>
        </div>

        {status && <div className="bg-green-50 text-green-700 border border-green-200 px-4 py-3 rounded-lg mb-6">{status}</div>}
        {error && <div className="bg-red-50 text-red-700 border border-red-200 px-4 py-3 rounded-lg mb-6">{error}</div>}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <section className="lg:col-span-2 bg-white rounded-lg shadow-sm p-6 space-y-5">
            <h2 className="text-2xl font-bold text-gray-900">Text</h2>
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Home Quote</span>
              <textarea value={draft.pages.quote} onChange={event => updatePageText('quote', event.target.value)} rows={2} className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2" />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Home Summary</span>
              <textarea value={draft.pages.homeSummary} onChange={event => updatePageText('homeSummary', event.target.value)} rows={4} className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2" />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-gray-700">About Subtitle</span>
              <input value={draft.pages.aboutSubtitle} onChange={event => updatePageText('aboutSubtitle', event.target.value)} className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2" />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-gray-700">About Background</span>
              <textarea value={draft.pages.aboutBackground.join('\n\n')} onChange={event => updateBackground(event.target.value)} rows={8} className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2" />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Contact Intro</span>
              <input value={draft.pages.contactIntro} onChange={event => updatePageText('contactIntro', event.target.value)} className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2" />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Availability</span>
              <textarea value={draft.pages.availability} onChange={event => updatePageText('availability', event.target.value)} rows={3} className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2" />
            </label>
          </section>

          <section className="bg-white rounded-lg shadow-sm p-6 space-y-5">
            <h2 className="text-2xl font-bold text-gray-900">Assets</h2>
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Profile Photo URL</span>
              <input value={draft.assets.profilePhoto} onChange={event => updateAsset('profilePhoto', event.target.value)} className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2" />
            </label>
            <label className="inline-flex items-center cursor-pointer text-primary-600 font-medium">
              <Image size={18} className="mr-2" />
              Upload Profile Photo
              <input type="file" accept="image/*" onChange={event => handleFileUpload(event, 'site-images', 'profilePhoto')} className="hidden" />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Resume PDF URL</span>
              <input value={draft.assets.resumePdf} onChange={event => updateAsset('resumePdf', event.target.value)} className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2" />
            </label>
            <label className="inline-flex items-center cursor-pointer text-primary-600 font-medium">
              <FileUp size={18} className="mr-2" />
              Upload Resume PDF
              <input type="file" accept="application/pdf" onChange={event => handleFileUpload(event, 'site-documents', 'resumePdf')} className="hidden" />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Cummins Logo URL</span>
              <input value={draft.assets.cumminsLogo} onChange={event => updateAsset('cumminsLogo', event.target.value)} className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2" />
            </label>
          </section>
        </div>

        <section className="mt-8 bg-white rounded-lg shadow-sm p-6 space-y-5">
          <div className="flex items-center gap-2">
            <Database className="text-primary-600" size={24} />
            <h2 className="text-2xl font-bold text-gray-900">Structured Content</h2>
          </div>
          <p className="text-gray-600">Edit these as JSON for now. This keeps the public layout unchanged while making every resume item, project, and LinkedIn post editable.</p>
          {(['resume', 'projects', 'linkedInPosts'] as JsonField[]).map(field => (
            <label key={field} className="block">
              <span className="text-sm font-medium text-gray-700">{field}</span>
              <textarea
                value={jsonDrafts[field]}
                onChange={event => updateJsonDraft(field, event.target.value)}
                rows={14}
                spellCheck={false}
                className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 font-mono text-sm"
              />
            </label>
          ))}
        </section>
      </div>
    </div>
  );
};

export default Admin;
