import { Eye, LogOut, RefreshCcw, Rocket, ShieldCheck, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  deleteContactSubmission,
  fetchContactSubmissions,
  fetchDraft,
  fetchMediaAssets,
  fetchRevisions,
  initializeAdminSession,
  isSupabaseConfigured,
  onAdminAuthStateChange,
  publishSiteContent,
  restoreRevision,
  saveDraft,
  signOutAdmin,
  updateAdminPassword,
  updateContactSubmission,
  type ContactSubmission,
  type ContentRevision,
  type MediaAsset
} from '../lib/supabase';
import { PREVIEW_CONTENT_KEY, SITE_CONTENT_KEY, useSiteContent } from '../hooks/useSiteContent';
import { normalizeSiteContent, type SiteContent } from '../utils/siteContent';
import { collectHealthIssues, collectImageUrls, getChangeSummary, validateSiteContent } from './adminUtils';
import AdminLogin from './components/AdminLogin';
import AdminSidebar from './components/AdminSidebar';
import PreviewPane from './components/PreviewPane';
import AppearancePanel from './panels/AppearancePanel';
import DashboardPanel from './panels/DashboardPanel';
import HealthPanel from './panels/HealthPanel';
import HistoryPanel from './panels/HistoryPanel';
import LinkedInPanel from './panels/LinkedInPanel';
import MediaPanel from './panels/MediaPanel';
import MessagesPanel from './panels/MessagesPanel';
import NavigationPanel from './panels/NavigationPanel';
import PagesPanel from './panels/PagesPanel';
import ProjectsPanel from './panels/ProjectsPanel';
import ResumePanel from './panels/ResumePanel';
import SeoPanel from './panels/SeoPanel';
import type { AdminSection } from './types';

const demoMessages: ContactSubmission[] = [
  { id: 'demo-1', created_at: new Date().toISOString(), updated_at: new Date().toISOString(), name: 'Jordan Lee', email: 'jordan@example.com', subject: 'Data engineering collaboration', message: 'Hi Trey, I would like to discuss a data-platform project and learn more about your experience.', status: 'new', admin_note: '' },
  { id: 'demo-2', created_at: new Date(Date.now() - 86400000).toISOString(), updated_at: new Date().toISOString(), name: 'Alex Morgan', email: 'alex@example.com', subject: 'Portfolio feedback', message: 'Your project case studies are excellent. I had a question about the Tanzania STEM work.', status: 'read', admin_note: 'Sample private note' }
];

const AdminConsole = () => {
  const location = useLocation();
  const demo = location.pathname.endsWith('/demo');
  const { content } = useSiteContent();
  const [draft, setDraft] = useState<SiteContent>(() => normalizeSiteContent(content));
  const [savedDraft, setSavedDraft] = useState<SiteContent>(() => normalizeSiteContent(content));
  const [publishedContent, setPublishedContent] = useState<SiteContent>(() => normalizeSiteContent(content));
  const [sessionEmail, setSessionEmail] = useState<string | null>(demo ? 'demo@portfolio.local' : null);
  const [authLoading, setAuthLoading] = useState(!demo);
  const [dataLoading, setDataLoading] = useState(!demo);
  const [hydrated, setHydrated] = useState(demo);
  const [section, setSection] = useState<AdminSection>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [mobilePreview, setMobilePreview] = useState(false);
  const [messages, setMessages] = useState<ContactSubmission[]>(demo ? demoMessages : []);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [revisions, setRevisions] = useState<ContentRevision[]>(demo ? [{ id: 101, created_at: new Date(Date.now() - 604800000).toISOString(), content: normalizeSiteContent(content) }] : []);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(demo ? new Date().toISOString() : null);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>(demo ? 'idle' : 'idle');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [passwordRecovery, setPasswordRecovery] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [brokenAssets, setBrokenAssets] = useState<string[]>([]);
  const broadcastRef = useRef<BroadcastChannel | null>(null);

  const isDirty = JSON.stringify(draft) !== JSON.stringify(savedDraft);
  const issues = useMemo(() => [
    ...collectHealthIssues(draft),
    ...brokenAssets.map(url => ({ id: `broken-${url}`, severity: 'warning' as const, area: 'Media', message: `Image could not be loaded: ${url}` }))
  ], [brokenAssets, draft]);
  const unreadMessages = messages.filter(message => message.status === 'new').length;

  useEffect(() => {
    const root = document.documentElement;
    const wasDark = root.classList.contains('dark');
    root.classList.remove('dark');
    return () => root.classList.toggle('dark', wasDark);
  }, []);

  useEffect(() => {
    document.title = demo ? 'Admin Demo | Trey Rosenfeldt' : 'Portfolio Admin | Trey Rosenfeldt';
    let robots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.appendChild(robots);
    }
    robots.content = 'noindex, nofollow';
  }, [demo]);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      const results = await Promise.all(collectImageUrls(draft).map(url => new Promise<{ url: string; ok: boolean }>(resolve => {
        const image = new window.Image();
        image.onload = () => resolve({ url, ok: true });
        image.onerror = () => resolve({ url, ok: false });
        image.src = url;
      })));
      if (active) setBrokenAssets(results.filter(result => !result.ok).map(result => result.url));
    }, 600);
    return () => { active = false; window.clearTimeout(timer); };
  }, [draft]);

  useEffect(() => {
    broadcastRef.current = 'BroadcastChannel' in window ? new BroadcastChannel('portfolio-cms-preview') : null;
    return () => broadcastRef.current?.close();
  }, []);

  useEffect(() => {
    if (demo) {
      const normalized = normalizeSiteContent(content);
      setDraft(normalized);
      setSavedDraft(normalized);
      setPublishedContent(normalized);
      setHydrated(true);
      setDataLoading(false);
      return;
    }
    if (!isSupabaseConfigured) {
      setAuthLoading(false);
      setDataLoading(false);
      return;
    }
    let active = true;
    const unsubscribe = onAdminAuthStateChange((email, event) => {
      if (!active) return;
      setSessionEmail(email);
      if (event === 'PASSWORD_RECOVERY') setPasswordRecovery(true);
      if (!email) {
        setHydrated(false);
        setDataLoading(false);
      }
    });
    initializeAdminSession()
      .then(session => active && setSessionEmail(session.email))
      .catch(authError => active && setError(authError instanceof Error ? authError.message : 'Unable to restore the secure session.'))
      .finally(() => active && setAuthLoading(false));
    return () => { active = false; unsubscribe(); };
  }, [content, demo]);

  useEffect(() => {
    if (demo || !sessionEmail) return;
    let active = true;
    setDataLoading(true);
    Promise.all([fetchDraft(SITE_CONTENT_KEY), fetchRevisions(SITE_CONTENT_KEY)])
      .then(async ([storedDraft, storedRevisions]) => {
        if (!active) return;
        const published = normalizeSiteContent(content);
        const next = normalizeSiteContent(storedDraft?.content ?? published);
        setPublishedContent(published);
        setDraft(next);
        setSavedDraft(next);
        setLastSavedAt(storedDraft?.updated_at ?? null);
        setRevisions(storedRevisions);
        setHydrated(true);
        const [messageResult, mediaResult] = await Promise.allSettled([fetchContactSubmissions(), fetchMediaAssets()]);
        if (!active) return;
        if (messageResult.status === 'fulfilled') setMessages(messageResult.value);
        if (mediaResult.status === 'fulfilled') setMedia(mediaResult.value);
        if (messageResult.status === 'rejected' || mediaResult.status === 'rejected') {
          setStatus('Core editing is ready. Apply the latest Supabase migration to enable all inbox and media-library features.');
        }
      })
      .catch(loadError => setError(loadError instanceof Error ? loadError.message : 'Unable to load the owner console.'))
      .finally(() => { if (active) setDataLoading(false); });
    return () => { active = false; };
  }, [content, demo, sessionEmail]);

  useEffect(() => {
    const normalized = normalizeSiteContent(draft);
    localStorage.setItem(PREVIEW_CONTENT_KEY, JSON.stringify(normalized));
    broadcastRef.current?.postMessage(normalized);
  }, [draft]);

  useEffect(() => {
    if (demo || !sessionEmail || !hydrated || !isDirty) return;
    setSaveState('idle');
    const timer = window.setTimeout(async () => {
      setSaveState('saving');
      setError(null);
      try {
        const normalized = normalizeSiteContent(draft);
        await saveDraft(SITE_CONTENT_KEY, normalized);
        setSavedDraft(normalized);
        setLastSavedAt(new Date().toISOString());
        setSaveState('saved');
      } catch (saveError) {
        setSaveState('error');
        setError(saveError instanceof Error ? saveError.message : 'Autosave failed. Your changes remain in this browser.');
      }
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [demo, draft, hydrated, isDirty, sessionEmail]);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (!isDirty || demo) return;
      event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [demo, isDirty]);

  const openPreview = (previewContent: SiteContent = draft) => {
    const normalized = normalizeSiteContent(previewContent);
    localStorage.setItem(PREVIEW_CONTENT_KEY, JSON.stringify(normalized));
    broadcastRef.current?.postMessage(normalized);
    setPreviewOpen(true);
  };
  const openPreviewWindow = () => {
    localStorage.setItem(PREVIEW_CONTENT_KEY, JSON.stringify(normalizeSiteContent(draft)));
    window.open('/?cms-preview=1', '_blank', 'noopener,noreferrer');
  };
  const publish = async () => {
    if (demo) return;
    setError(null);
    try {
      const normalized = normalizeSiteContent(draft);
      validateSiteContent(normalized);
      const changes = getChangeSummary(publishedContent, normalized);
      if (!window.confirm(`Publish ${changes.length ? changes.join(', ') : 'the current draft'} to the live portfolio? A restorable version will be saved.`)) return;
      setPublishing(true);
      await saveDraft(SITE_CONTENT_KEY, normalized);
      await publishSiteContent(SITE_CONTENT_KEY, normalized);
      setSavedDraft(normalized);
      setPublishedContent(normalized);
      setLastSavedAt(new Date().toISOString());
      setRevisions(await fetchRevisions(SITE_CONTENT_KEY));
      setStatus('Published successfully. Visitors now see this version.');
      setSaveState('saved');
    } catch (publishError) {
      setError(publishError instanceof Error ? publishError.message : 'Unable to publish.');
    } finally {
      setPublishing(false);
    }
  };

  if (!demo && !isSupabaseConfigured) {
    return <div className="flex min-h-screen items-center justify-center bg-slate-950 p-4"><div className="max-w-lg rounded-2xl bg-white p-7"><h1 className="text-2xl font-black">Admin setup needed</h1><p className="mt-3 text-slate-600">Add the Supabase URL and anonymous key to the local and Vercel environment settings, then restart the site.</p><Link to="/" className="mt-5 inline-flex font-bold text-amber-700">Return to portfolio</Link></div></div>;
  }
  if (authLoading) return <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white"><div role="status" className="text-center"><ShieldCheck className="mx-auto text-amber-500" size={38} /><p className="mt-4 font-bold">Checking your secure session…</p></div></div>;
  if (!demo && !sessionEmail) return <AdminLogin error={error} onError={setError} onSignedIn={setSessionEmail} />;
  if (dataLoading) return <div className="flex min-h-screen items-center justify-center bg-slate-100"><div role="status" className="text-center"><RefreshCcw className="mx-auto animate-spin text-amber-600" /><p className="mt-3 font-bold text-slate-800">Preparing your portfolio studio…</p></div></div>;

  const common = { draft, onChange: setDraft };
  let panel: React.ReactNode;
  if (section === 'pages') panel = <PagesPanel {...common} />;
  else if (section === 'projects') panel = <ProjectsPanel {...common} />;
  else if (section === 'resume') panel = <ResumePanel {...common} demo={demo} onAssetAdded={asset => setMedia(current => [asset, ...current.filter(item => item.id !== asset.id)])} onError={setError} onStatus={setStatus} />;
  else if (section === 'linkedin') panel = <LinkedInPanel {...common} />;
  else if (section === 'appearance') panel = <AppearancePanel {...common} />;
  else if (section === 'navigation') panel = <NavigationPanel {...common} />;
  else if (section === 'seo') panel = <SeoPanel {...common} />;
  else if (section === 'health') panel = <HealthPanel issues={issues} isDirty={isDirty} />;
  else if (section === 'history') panel = <HistoryPanel revisions={revisions} demo={demo} onPreview={revision => openPreview(revision.content)} onRestore={async revision => {
    if (demo || !window.confirm(`Restore revision #${revision.id} and publish it now? Your current version will be archived first.`)) return;
    try { await restoreRevision(revision.id); setStatus('Earlier version restored and published.'); window.location.reload(); } catch (restoreError) { setError(restoreError instanceof Error ? restoreError.message : 'Unable to restore this version.'); }
  }} />;
  else if (section === 'messages') panel = <MessagesPanel messages={messages} demo={demo} onUpdate={async (id, changes) => {
    if (demo) return;
    try { await updateContactSubmission(id, changes); setMessages(current => current.map(message => message.id === id ? { ...message, ...changes } : message)); } catch (messageError) { setError(messageError instanceof Error ? messageError.message : 'Unable to update the message.'); }
  }} onDelete={async id => {
    if (demo) return;
    try { await deleteContactSubmission(id); setMessages(current => current.filter(message => message.id !== id)); } catch (messageError) { setError(messageError instanceof Error ? messageError.message : 'Unable to delete the message.'); }
  }} />;
  else if (section === 'media') panel = <MediaPanel {...common} assets={media} demo={demo} onAssetsChange={setMedia} onError={setError} onStatus={setStatus} />;
  else panel = <DashboardPanel draft={draft} issues={issues} revisions={revisions} unreadMessages={unreadMessages} isDirty={isDirty} lastSavedAt={lastSavedAt} onNavigate={setSection} />;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-950">
      <AdminSidebar active={section} onChange={setSection} mobileOpen={mobileNavOpen} onMobileOpen={setMobileNavOpen} query={search} onQueryChange={setSearch} unreadMessages={unreadMessages} issueCount={issues.length} demo={demo} />
      <div className="min-h-screen lg:pl-72">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:px-7">
          <div className="ml-14 flex min-h-11 flex-wrap items-center gap-2 lg:ml-0">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-slate-950">{demo ? 'Demo workspace' : sessionEmail}</p>
              <p className="text-xs text-slate-500">{demo ? 'Browser-only changes' : saveState === 'saving' ? 'Autosaving…' : saveState === 'error' ? 'Autosave needs attention' : isDirty ? 'Waiting to autosave' : lastSavedAt ? `Saved ${new Date(lastSavedAt).toLocaleTimeString()}` : 'Draft ready'}</p>
            </div>
            {demo && <button className="admin-secondary-button hidden sm:inline-flex" onClick={() => { setDraft(normalizeSiteContent(content)); setSavedDraft(normalizeSiteContent(content)); setStatus('Demo reset to public content.'); }}><RefreshCcw size={16} /> Reset demo</button>}
            <button className="admin-secondary-button hidden sm:inline-flex" onClick={() => openPreview()}><Eye size={16} /> Preview</button>
            <button className="admin-primary-button hidden sm:inline-flex" onClick={() => void publish()} disabled={demo || publishing || issues.some(issue => issue.severity === 'error')}><Rocket size={16} /> {publishing ? 'Publishing…' : 'Publish'}</button>
            {!demo && <button className="admin-icon-button hidden sm:inline-flex" onClick={async () => { await signOutAdmin(); setSessionEmail(null); }} aria-label="Log out"><LogOut size={18} /></button>}
            {demo && <Link to="/admin" className="admin-secondary-button hidden sm:inline-flex">Owner login</Link>}
          </div>
        </header>
        {demo && <div className="border-b border-amber-300 bg-amber-100 px-4 py-2 text-center text-sm font-semibold text-amber-950">Interactive demo: edit and preview freely. Nothing here can access or change private portfolio data.</div>}
        <main className="mx-auto max-w-[1480px] px-4 pb-28 pt-6 sm:px-6 lg:pb-10 lg:px-8">{panel}</main>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 gap-2 border-t border-slate-200 bg-white p-3 shadow-[0_-10px_30px_rgba(15,23,42,0.12)] sm:hidden">
        <button className="admin-secondary-button justify-center" onClick={() => openPreview()}><Eye size={17} /> Preview</button>
        <button className="admin-primary-button justify-center" disabled={demo || publishing || issues.some(issue => issue.severity === 'error')} onClick={() => void publish()}><Rocket size={17} /> Publish</button>
        {demo ? <Link to="/admin" className="admin-secondary-button justify-center">Login</Link> : <button className="admin-secondary-button justify-center" onClick={async () => { await signOutAdmin(); setSessionEmail(null); }}><LogOut size={17} /> Logout</button>}
      </div>
      {(status || error) && <div className={`fixed bottom-24 right-4 z-40 max-w-md rounded-xl border p-4 shadow-xl sm:bottom-5 ${error ? 'border-red-200 bg-red-50 text-red-800' : 'border-emerald-200 bg-emerald-50 text-emerald-800'}`} role={error ? 'alert' : 'status'}><button className="float-right ml-4" onClick={() => { setStatus(null); setError(null); }} aria-label="Dismiss message"><X size={17} /></button><p className="font-semibold">{error || status}</p></div>}
      <PreviewPane open={previewOpen} mobile={mobilePreview} onMobileChange={setMobilePreview} onClose={() => setPreviewOpen(false)} onOpenWindow={openPreviewWindow} />
      {passwordRecovery && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/70 p-4">
          <form className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl" onSubmit={async event => {
            event.preventDefault();
            setError(null);
            try {
              await updateAdminPassword(newPassword);
              setPasswordRecovery(false);
              setNewPassword('');
              setStatus('Password updated successfully.');
            } catch (passwordError) {
              setError(passwordError instanceof Error ? passwordError.message : 'Unable to update the password.');
            }
          }}>
            <h2 className="text-2xl font-black">Choose a new password</h2>
            <p className="mt-2 text-sm text-slate-600">Use at least 12 characters and avoid reusing another account password.</p>
            <label className="mt-5 block"><span className="text-sm font-semibold">New password</span><input className="admin-input mt-1.5" type="password" minLength={12} autoComplete="new-password" required value={newPassword} onChange={event => setNewPassword(event.target.value)} /></label>
            <button className="admin-primary-button mt-5 w-full justify-center">Update password</button>
          </form>
        </div>
      )}
    </div>
  );
};

export default AdminConsole;
