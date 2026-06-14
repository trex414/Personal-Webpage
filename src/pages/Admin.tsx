import { type ChangeEvent, type FormEvent, type ReactNode, useEffect, useMemo, useState } from 'react';
import {
  FileUp,
  Image,
  Link as LinkIcon,
  LogOut,
  Plus,
  Save,
  ShieldCheck,
  Trash2
} from 'lucide-react';
import {
  getAdminSession,
  isSupabaseConfigured,
  saveSiteContent,
  signInAdmin,
  signInWithGoogle,
  signOutAdmin,
  storeSessionFromUrl,
  uploadPublicFile
} from '../lib/supabase';
import { SITE_CONTENT_KEY, useSiteContent } from '../hooks/useSiteContent';
import type { LinkedInPost } from '../utils/linkedinPosts';
import type { Project } from '../utils/projectsData';
import type { SiteContent } from '../utils/siteContent';

type AdminTab = 'overview' | 'projects' | 'resume' | 'linkedin';
type UploadTarget =
  | { type: 'asset'; key: keyof SiteContent['assets'] }
  | { type: 'projectImage'; projectIndex: number }
  | { type: 'projectPdf'; projectIndex: number }
  | { type: 'additionalImage'; projectIndex: number; imageIndex: number };

const emptyProject = (): Project => ({
  id: `new-project-${Date.now()}`,
  title: 'New Project',
  description: '',
  tags: [],
  image: '',
  ranking: 1,
  year: new Date().getFullYear(),
  challenge: '',
  approach: [],
  results: [],
  tools: [],
  additionalImages: [],
  links: {
    github: '',
    linkedin: '',
    live: ''
  }
});

const emptyLinkedInPost = (): LinkedInPost => ({
  content: '',
  date: '',
  likes: 0,
  comments: 0,
  url: ''
});

const splitLines = (value: string) => value.split('\n').map(item => item.trim()).filter(Boolean);
const splitCommas = (value: string) => value.split(',').map(item => item.trim()).filter(Boolean);
const joinLines = (items?: string[]) => (items ?? []).join('\n');
const joinCommas = (items?: string[]) => (items ?? []).join(', ');

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const Admin = () => {
  const { content } = useSiteContent();
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [draft, setDraft] = useState<SiteContent>(content);
  const [resumeJson, setResumeJson] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [activeProjectIndex, setActiveProjectIndex] = useState(0);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setDraft(content);
    setResumeJson(JSON.stringify(content.resume, null, 2));
  }, [content]);

  useEffect(() => {
    const urlSession = storeSessionFromUrl();
    setSessionEmail(urlSession?.email ?? getAdminSession().email);
  }, []);

  const activeProject = draft.projects[activeProjectIndex] ?? draft.projects[0];

  const tabs = useMemo(
    () => [
      { id: 'overview' as const, label: 'Text & Assets' },
      { id: 'projects' as const, label: 'Projects' },
      { id: 'resume' as const, label: 'Resume' },
      { id: 'linkedin' as const, label: 'LinkedIn' }
    ],
    []
  );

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

  const updateProfile = (key: keyof SiteContent['profile'], value: string) => {
    setDraft(current => ({
      ...current,
      profile: {
        ...current.profile,
        [key]: value
      }
    }));
  };

  const updateBackground = (value: string) => {
    setDraft(current => ({
      ...current,
      pages: {
        ...current.pages,
        aboutBackground: value.split('\n\n').map(item => item.trim()).filter(Boolean)
      }
    }));
  };

  const updateWorkingItem = (
    group: 'professionalItems' | 'personalItems',
    index: number,
    key: 'title' | 'description',
    value: string
  ) => {
    setDraft(current => ({
      ...current,
      pages: {
        ...current.pages,
        currentlyWorking: {
          ...current.pages.currentlyWorking,
          [group]: current.pages.currentlyWorking[group].map((item, itemIndex) =>
            itemIndex === index ? { ...item, [key]: value } : item
          )
        }
      }
    }));
  };

  const addWorkingItem = (group: 'professionalItems' | 'personalItems') => {
    setDraft(current => ({
      ...current,
      pages: {
        ...current.pages,
        currentlyWorking: {
          ...current.pages.currentlyWorking,
          [group]: [...current.pages.currentlyWorking[group], { title: 'New item', description: '' }]
        }
      }
    }));
  };

  const removeWorkingItem = (group: 'professionalItems' | 'personalItems', index: number) => {
    setDraft(current => ({
      ...current,
      pages: {
        ...current.pages,
        currentlyWorking: {
          ...current.pages.currentlyWorking,
          [group]: current.pages.currentlyWorking[group].filter((_, itemIndex) => itemIndex !== index)
        }
      }
    }));
  };

  const updateProject = (index: number, updater: (project: Project) => Project) => {
    setDraft(current => ({
      ...current,
      projects: current.projects.map((project, projectIndex) =>
        projectIndex === index ? updater(project) : project
      )
    }));
  };

  const addProject = () => {
    setDraft(current => ({
      ...current,
      projects: [...current.projects, emptyProject()]
    }));
    setActiveProjectIndex(draft.projects.length);
  };

  const removeProject = (index: number) => {
    setDraft(current => ({
      ...current,
      projects: current.projects.filter((_, projectIndex) => projectIndex !== index)
    }));
    setActiveProjectIndex(0);
  };

  const addAdditionalImage = (projectIndex: number) => {
    updateProject(projectIndex, project => ({
      ...project,
      additionalImages: [...(project.additionalImages ?? []), { src: '', description: '' }]
    }));
  };

  const removeAdditionalImage = (projectIndex: number, imageIndex: number) => {
    updateProject(projectIndex, project => ({
      ...project,
      additionalImages: (project.additionalImages ?? []).filter((_, index) => index !== imageIndex)
    }));
  };

  const updateLinkedInPost = (index: number, key: keyof LinkedInPost, value: string | number) => {
    setDraft(current => ({
      ...current,
      linkedInPosts: current.linkedInPosts.map((post, postIndex) =>
        postIndex === index ? { ...post, [key]: value } : post
      )
    }));
  };

  const addLinkedInPost = () => {
    setDraft(current => ({
      ...current,
      linkedInPosts: [emptyLinkedInPost(), ...current.linkedInPosts]
    }));
  };

  const removeLinkedInPost = (index: number) => {
    setDraft(current => ({
      ...current,
      linkedInPosts: current.linkedInPosts.filter((_, postIndex) => postIndex !== index)
    }));
  };

  const applyUploadedUrl = (target: UploadTarget, publicUrl: string) => {
    if (target.type === 'asset') {
      updateAsset(target.key, publicUrl);
      return;
    }

    if (target.type === 'projectImage') {
      updateProject(target.projectIndex, project => ({ ...project, image: publicUrl }));
      return;
    }

    if (target.type === 'projectPdf') {
      updateProject(target.projectIndex, project => ({ ...project, projectPdf: publicUrl }));
      return;
    }

    updateProject(target.projectIndex, project => ({
      ...project,
      additionalImages: (project.additionalImages ?? []).map((image, index) =>
        index === target.imageIndex ? { ...image, src: publicUrl } : image
      )
    }));
  };

  const handleFileUpload = async (
    event: ChangeEvent<HTMLInputElement>,
    bucket: string,
    target: UploadTarget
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
    const path = `${Date.now()}-${safeName}`;

    try {
      const publicUrl = await uploadPublicFile(bucket, path, file, accessToken);
      applyUploadedUrl(target, publicUrl);
      setStatus(`${file.name} uploaded. Save content to publish this asset.`);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Unable to upload file.');
    } finally {
      event.target.value = '';
    }
  };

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
      const nextContent = {
        ...draft,
        resume: JSON.parse(resumeJson) as SiteContent['resume']
      };

      await saveSiteContent(SITE_CONTENT_KEY, nextContent, accessToken);
      setDraft(nextContent);
      setStatus('Saved. Refresh the public site to see the latest content.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to save content.');
    } finally {
      setIsSaving(false);
    }
  };

  if (!isSupabaseConfigured) {
    return (
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Admin Setup Needed</h1>
            <p className="text-gray-700">
              Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to your local `.env.local` file and Vercel environment variables.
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
            <button
              type="button"
              onClick={signInWithGoogle}
              className="w-full bg-white hover:bg-gray-50 text-gray-800 font-medium py-2 px-4 rounded-lg border border-gray-300"
            >
              Continue with Google
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-16">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Portfolio Admin</h1>
            <p className="text-gray-600">Signed in as {sessionEmail}</p>
          </div>
          <div className="flex flex-wrap gap-3">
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

        <div className="mb-8 border-b border-gray-200">
          <nav className="flex gap-6 overflow-x-auto">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-3 border-b-2 font-medium whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <section className="lg:col-span-2 bg-white rounded-lg shadow-sm p-6 space-y-5">
              <h2 className="text-2xl font-bold text-gray-900">Polished Site Text</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Field label="Site Name">
                  <input value={draft.pages.siteName} onChange={event => updatePageText('siteName', event.target.value)} className="admin-input" />
                </Field>
                <Field label="Footer Tagline">
                  <input value={draft.pages.tagline} onChange={event => updatePageText('tagline', event.target.value)} className="admin-input" />
                </Field>
                <Field label="Profile Name">
                  <input value={draft.profile.name} onChange={event => updateProfile('name', event.target.value)} className="admin-input" />
                </Field>
                <Field label="Profile Headline">
                  <input value={draft.profile.headline} onChange={event => updateProfile('headline', event.target.value)} className="admin-input" />
                </Field>
                <Field label="Contact Email">
                  <input value={draft.profile.email} onChange={event => updateProfile('email', event.target.value)} className="admin-input" />
                </Field>
                <Field label="LinkedIn URL">
                  <input value={draft.profile.linkedin} onChange={event => updateProfile('linkedin', event.target.value)} className="admin-input" />
                </Field>
                <Field label="GitHub URL">
                  <input value={draft.profile.github} onChange={event => updateProfile('github', event.target.value)} className="admin-input" />
                </Field>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Field label="About Page Heading">
                  <input value={draft.pages.aboutHeading} onChange={event => updatePageText('aboutHeading', event.target.value)} className="admin-input" />
                </Field>
                <Field label="Projects Page Heading">
                  <input value={draft.pages.projectsHeading} onChange={event => updatePageText('projectsHeading', event.target.value)} className="admin-input" />
                </Field>
                <Field label="Resume Page Heading">
                  <input value={draft.pages.resumeHeading} onChange={event => updatePageText('resumeHeading', event.target.value)} className="admin-input" />
                </Field>
                <Field label="Contact Page Heading">
                  <input value={draft.pages.contactHeading} onChange={event => updatePageText('contactHeading', event.target.value)} className="admin-input" />
                </Field>
                <Field label="Current Work Heading">
                  <input value={draft.pages.currentWorkHeading} onChange={event => updatePageText('currentWorkHeading', event.target.value)} className="admin-input" />
                </Field>
                <Field label="Featured Projects Heading">
                  <input value={draft.pages.featuredProjectsHeading} onChange={event => updatePageText('featuredProjectsHeading', event.target.value)} className="admin-input" />
                </Field>
                <Field label="Latest Updates Heading">
                  <input value={draft.pages.latestUpdatesHeading} onChange={event => updatePageText('latestUpdatesHeading', event.target.value)} className="admin-input" />
                </Field>
                <Field label="Resume Button Text">
                  <input value={draft.pages.homeResumeButton} onChange={event => updatePageText('homeResumeButton', event.target.value)} className="admin-input" />
                </Field>
              </div>
              <Field label="Home Quote">
                <textarea value={draft.pages.quote} onChange={event => updatePageText('quote', event.target.value)} rows={2} className="admin-input" />
              </Field>
              <Field label="Home Summary">
                <textarea value={draft.pages.homeSummary} onChange={event => updatePageText('homeSummary', event.target.value)} rows={4} className="admin-input" />
              </Field>
              <Field label="About Subtitle">
                <input value={draft.pages.aboutSubtitle} onChange={event => updatePageText('aboutSubtitle', event.target.value)} className="admin-input" />
              </Field>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <Field label="Education Card Heading">
                  <input value={draft.pages.homeEducationHeading} onChange={event => updatePageText('homeEducationHeading', event.target.value)} className="admin-input" />
                </Field>
                <Field label="Current Position Heading">
                  <input value={draft.pages.homeCurrentPositionHeading} onChange={event => updatePageText('homeCurrentPositionHeading', event.target.value)} className="admin-input" />
                </Field>
                <Field label="Featured Skills Heading">
                  <input value={draft.pages.homeSkillsHeading} onChange={event => updatePageText('homeSkillsHeading', event.target.value)} className="admin-input" />
                </Field>
                <Field label="Certifications Heading">
                  <input value={draft.pages.homeCertificationsHeading} onChange={event => updatePageText('homeCertificationsHeading', event.target.value)} className="admin-input" />
                </Field>
                <Field label="Background Heading">
                  <input value={draft.pages.aboutBackgroundHeading} onChange={event => updatePageText('aboutBackgroundHeading', event.target.value)} className="admin-input" />
                </Field>
                <Field label="Competencies Heading">
                  <input value={draft.pages.aboutCompetenciesHeading} onChange={event => updatePageText('aboutCompetenciesHeading', event.target.value)} className="admin-input" />
                </Field>
                <Field label="About Skills Heading">
                  <input value={draft.pages.aboutSkillsHeading} onChange={event => updatePageText('aboutSkillsHeading', event.target.value)} className="admin-input" />
                </Field>
              </div>
              <Field label="About Background">
                <textarea
                  value={draft.pages.aboutBackground.join('\n\n')}
                  onChange={event => updateBackground(event.target.value)}
                  rows={8}
                  className="admin-input"
                />
              </Field>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Field label="Contact Intro">
                  <input value={draft.pages.contactIntro} onChange={event => updatePageText('contactIntro', event.target.value)} className="admin-input" />
                </Field>
                <Field label="Projects Intro">
                  <input value={draft.pages.projectsIntro} onChange={event => updatePageText('projectsIntro', event.target.value)} className="admin-input" />
                </Field>
                <Field label="Resume Intro">
                  <input value={draft.pages.resumeIntro} onChange={event => updatePageText('resumeIntro', event.target.value)} className="admin-input" />
                </Field>
                <Field label="Availability">
                  <input value={draft.pages.availability} onChange={event => updatePageText('availability', event.target.value)} className="admin-input" />
                </Field>
              </div>

              <WorkingEditor
                title={draft.pages.currentlyWorking.professionalTitle}
                onTitleChange={value =>
                  setDraft(current => ({
                    ...current,
                    pages: {
                      ...current.pages,
                      currentlyWorking: { ...current.pages.currentlyWorking, professionalTitle: value }
                    }
                  }))
                }
                items={draft.pages.currentlyWorking.professionalItems}
                group="professionalItems"
                onUpdate={updateWorkingItem}
                onAdd={addWorkingItem}
                onRemove={removeWorkingItem}
              />
              <WorkingEditor
                title={draft.pages.currentlyWorking.personalTitle}
                onTitleChange={value =>
                  setDraft(current => ({
                    ...current,
                    pages: {
                      ...current.pages,
                      currentlyWorking: { ...current.pages.currentlyWorking, personalTitle: value }
                    }
                  }))
                }
                items={draft.pages.currentlyWorking.personalItems}
                group="personalItems"
                onUpdate={updateWorkingItem}
                onAdd={addWorkingItem}
                onRemove={removeWorkingItem}
              />
            </section>

            <section className="bg-white rounded-lg shadow-sm p-6 space-y-5">
              <h2 className="text-2xl font-bold text-gray-900">Global Assets</h2>
              <AssetUploader
                label="Profile Photo"
                value={draft.assets.profilePhoto}
                accept="image/*"
                onChange={value => updateAsset('profilePhoto', value)}
                onUpload={event => handleFileUpload(event, 'site-images', { type: 'asset', key: 'profilePhoto' })}
              />
              <AssetUploader
                label="Resume PDF"
                value={draft.assets.resumePdf}
                accept="application/pdf"
                icon="file"
                onChange={value => updateAsset('resumePdf', value)}
                onUpload={event => handleFileUpload(event, 'site-documents', { type: 'asset', key: 'resumePdf' })}
              />
              <AssetUploader
                label="Cummins Logo"
                value={draft.assets.cumminsLogo}
                accept="image/*"
                onChange={value => updateAsset('cumminsLogo', value)}
                onUpload={event => handleFileUpload(event, 'site-images', { type: 'asset', key: 'cumminsLogo' })}
              />
            </section>
          </div>
        )}

        {activeTab === 'projects' && (
          <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8">
            <aside className="bg-white rounded-lg shadow-sm p-4 h-fit">
              <button onClick={addProject} className="w-full inline-flex items-center justify-center bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-4 rounded-lg mb-4">
                <Plus size={18} className="mr-2" />
                Add Project
              </button>
              <div className="space-y-2">
                {draft.projects.map((project, index) => (
                  <button
                    key={`${project.id}-${index}`}
                    onClick={() => setActiveProjectIndex(index)}
                    className={`w-full text-left px-3 py-2 rounded-lg ${
                      index === activeProjectIndex ? 'bg-primary-50 text-primary-700' : 'hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    <span className="block font-medium">{project.title || 'Untitled project'}</span>
                    <span className="text-xs text-gray-500">{project.year}</span>
                  </button>
                ))}
              </div>
            </aside>

            {activeProject && (
              <section className="bg-white rounded-lg shadow-sm p-6 space-y-6">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-2xl font-bold text-gray-900">Project Editor</h2>
                  <button onClick={() => removeProject(activeProjectIndex)} className="inline-flex items-center text-red-600 hover:text-red-700 font-medium">
                    <Trash2 size={18} className="mr-2" />
                    Delete
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <Field label="Title">
                    <input
                      value={activeProject.title}
                      onChange={event =>
                        updateProject(activeProjectIndex, project => ({
                          ...project,
                          title: event.target.value,
                          id: project.id.startsWith('new-project') ? slugify(event.target.value) : project.id
                        }))
                      }
                      className="admin-input"
                    />
                  </Field>
                  <Field label="Project URL Slug">
                    <input value={activeProject.id} onChange={event => updateProject(activeProjectIndex, project => ({ ...project, id: slugify(event.target.value) }))} className="admin-input" />
                  </Field>
                  <Field label="Year">
                    <input type="number" value={activeProject.year} onChange={event => updateProject(activeProjectIndex, project => ({ ...project, year: Number(event.target.value) }))} className="admin-input" />
                  </Field>
                  <Field label="Ranking">
                    <input type="number" min="1" max="5" value={activeProject.ranking} onChange={event => updateProject(activeProjectIndex, project => ({ ...project, ranking: Number(event.target.value) }))} className="admin-input" />
                  </Field>
                </div>

                <Field label="Short Description">
                  <textarea value={activeProject.description} onChange={event => updateProject(activeProjectIndex, project => ({ ...project, description: event.target.value }))} rows={3} className="admin-input" />
                </Field>
                <Field label="Challenge">
                  <textarea value={activeProject.challenge} onChange={event => updateProject(activeProjectIndex, project => ({ ...project, challenge: event.target.value }))} rows={3} className="admin-input" />
                </Field>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <Field label="Tags (comma-separated)">
                    <textarea value={joinCommas(activeProject.tags)} onChange={event => updateProject(activeProjectIndex, project => ({ ...project, tags: splitCommas(event.target.value) }))} rows={3} className="admin-input" />
                  </Field>
                  <Field label="Tools (comma-separated)">
                    <textarea value={joinCommas(activeProject.tools)} onChange={event => updateProject(activeProjectIndex, project => ({ ...project, tools: splitCommas(event.target.value) }))} rows={3} className="admin-input" />
                  </Field>
                  <Field label="Approach (one per line)">
                    <textarea value={joinLines(activeProject.approach)} onChange={event => updateProject(activeProjectIndex, project => ({ ...project, approach: splitLines(event.target.value) }))} rows={3} className="admin-input" />
                  </Field>
                </div>
                <Field label="Results (one per line)">
                  <textarea value={joinLines(activeProject.results)} onChange={event => updateProject(activeProjectIndex, project => ({ ...project, results: splitLines(event.target.value) }))} rows={4} className="admin-input" />
                </Field>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <Field label="GitHub Link">
                    <input value={activeProject.links?.github ?? ''} onChange={event => updateProject(activeProjectIndex, project => ({ ...project, links: { ...project.links, github: event.target.value } }))} className="admin-input" />
                  </Field>
                  <Field label="LinkedIn Link">
                    <input value={activeProject.links?.linkedin ?? ''} onChange={event => updateProject(activeProjectIndex, project => ({ ...project, links: { ...project.links, linkedin: event.target.value } }))} className="admin-input" />
                  </Field>
                  <Field label="Live Link">
                    <input value={activeProject.links?.live ?? ''} onChange={event => updateProject(activeProjectIndex, project => ({ ...project, links: { ...project.links, live: event.target.value } }))} className="admin-input" />
                  </Field>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <AssetUploader
                    label="Featured Image"
                    value={activeProject.image}
                    accept="image/*"
                    onChange={value => updateProject(activeProjectIndex, project => ({ ...project, image: value }))}
                    onUpload={event => handleFileUpload(event, 'site-images', { type: 'projectImage', projectIndex: activeProjectIndex })}
                  />
                  <AssetUploader
                    label="Project PDF"
                    value={activeProject.projectPdf ?? ''}
                    accept="application/pdf"
                    icon="file"
                    onChange={value => updateProject(activeProjectIndex, project => ({ ...project, projectPdf: value }))}
                    onUpload={event => handleFileUpload(event, 'site-documents', { type: 'projectPdf', projectIndex: activeProjectIndex })}
                  />
                </div>

                <div className="border-t border-gray-200 pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-gray-900">Additional Photos</h3>
                    <button onClick={() => addAdditionalImage(activeProjectIndex)} className="inline-flex items-center text-primary-600 font-medium">
                      <Plus size={18} className="mr-2" />
                      Add Photo
                    </button>
                  </div>
                  <div className="space-y-5">
                    {(activeProject.additionalImages ?? []).map((image, imageIndex) => (
                      <div key={imageIndex} className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-4 items-end bg-gray-50 p-4 rounded-lg">
                        <AssetUploader
                          label={`Photo ${imageIndex + 1}`}
                          value={image.src}
                          accept="image/*"
                          onChange={value =>
                            updateProject(activeProjectIndex, project => ({
                              ...project,
                              additionalImages: (project.additionalImages ?? []).map((item, index) =>
                                index === imageIndex ? { ...item, src: value } : item
                              )
                            }))
                          }
                          onUpload={event => handleFileUpload(event, 'site-images', { type: 'additionalImage', projectIndex: activeProjectIndex, imageIndex })}
                        />
                        <Field label="Caption">
                          <textarea
                            value={image.description}
                            onChange={event =>
                              updateProject(activeProjectIndex, project => ({
                                ...project,
                                additionalImages: (project.additionalImages ?? []).map((item, index) =>
                                  index === imageIndex ? { ...item, description: event.target.value } : item
                                )
                              }))
                            }
                            rows={3}
                            className="admin-input"
                          />
                        </Field>
                        <button onClick={() => removeAdditionalImage(activeProjectIndex, imageIndex)} className="inline-flex items-center text-red-600 font-medium pb-2">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}
          </div>
        )}

        {activeTab === 'resume' && (
          <section className="bg-white rounded-lg shadow-sm p-6 space-y-5">
            <h2 className="text-2xl font-bold text-gray-900">Resume Data</h2>
            <p className="text-gray-600">
              This keeps every resume item editable while preserving the current resume layout. Paste valid JSON before saving.
            </p>
            <textarea value={resumeJson} onChange={event => setResumeJson(event.target.value)} rows={28} spellCheck={false} className="admin-input font-mono text-sm" />
          </section>
        )}

        {activeTab === 'linkedin' && (
          <section className="bg-white rounded-lg shadow-sm p-6 space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">LinkedIn Updates</h2>
                <p className="text-gray-600 mt-1">
                  LinkedIn automatic personal-post syncing requires restricted API approval, so this editor keeps updates quick without needing API access.
                </p>
              </div>
              <button onClick={addLinkedInPost} className="inline-flex items-center bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-4 rounded-lg">
                <Plus size={18} className="mr-2" />
                Add Post
              </button>
            </div>

            {draft.linkedInPosts.map((post, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-gray-900">Post {index + 1}</h3>
                  <button onClick={() => removeLinkedInPost(index)} className="inline-flex items-center text-red-600 font-medium">
                    <Trash2 size={18} className="mr-2" />
                    Remove
                  </button>
                </div>
                <Field label="Post Text">
                  <textarea value={post.content} onChange={event => updateLinkedInPost(index, 'content', event.target.value)} rows={4} className="admin-input" />
                </Field>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Field label="Date Label">
                    <input value={post.date} onChange={event => updateLinkedInPost(index, 'date', event.target.value)} className="admin-input" />
                  </Field>
                  <Field label="Likes">
                    <input type="number" value={post.likes} onChange={event => updateLinkedInPost(index, 'likes', Number(event.target.value))} className="admin-input" />
                  </Field>
                  <Field label="Comments">
                    <input type="number" value={post.comments} onChange={event => updateLinkedInPost(index, 'comments', Number(event.target.value))} className="admin-input" />
                  </Field>
                  <Field label="LinkedIn URL">
                    <input value={post.url} onChange={event => updateLinkedInPost(index, 'url', event.target.value)} className="admin-input" />
                  </Field>
                </div>
              </div>
            ))}
          </section>
        )}
      </div>
    </div>
  );
};

interface FieldProps {
  label: string;
  children: ReactNode;
}

const Field = ({ label, children }: FieldProps) => (
  <label className="block">
    <span className="text-sm font-medium text-gray-700">{label}</span>
    <div className="mt-1">{children}</div>
  </label>
);

interface AssetUploaderProps {
  label: string;
  value: string;
  accept: string;
  icon?: 'image' | 'file';
  onChange: (value: string) => void;
  onUpload: (event: ChangeEvent<HTMLInputElement>) => void;
}

const AssetUploader = ({ label, value, accept, icon = 'image', onChange, onUpload }: AssetUploaderProps) => (
  <div className="space-y-2">
    <Field label={`${label} URL`}>
      <input value={value} onChange={event => onChange(event.target.value)} className="admin-input" />
    </Field>
    <label className="inline-flex items-center cursor-pointer text-primary-600 font-medium">
      {icon === 'image' ? <Image size={18} className="mr-2" /> : <FileUp size={18} className="mr-2" />}
      Upload {label}
      <input type="file" accept={accept} onChange={onUpload} className="hidden" />
    </label>
    {value && (
      <a href={value} target="_blank" rel="noopener noreferrer" className="flex items-center text-sm text-gray-600 hover:text-primary-600">
        <LinkIcon size={14} className="mr-1" />
        View current
      </a>
    )}
  </div>
);

interface WorkingEditorProps {
  title: string;
  items: Array<{ title: string; description: string }>;
  group: 'professionalItems' | 'personalItems';
  onTitleChange: (value: string) => void;
  onUpdate: (
    group: 'professionalItems' | 'personalItems',
    index: number,
    key: 'title' | 'description',
    value: string
  ) => void;
  onAdd: (group: 'professionalItems' | 'personalItems') => void;
  onRemove: (group: 'professionalItems' | 'personalItems', index: number) => void;
}

const WorkingEditor = ({ title, items, group, onTitleChange, onUpdate, onAdd, onRemove }: WorkingEditorProps) => (
  <div className="border-t border-gray-200 pt-5">
    <div className="flex items-center justify-between gap-4 mb-4">
      <Field label="Section Title">
        <input value={title} onChange={event => onTitleChange(event.target.value)} className="admin-input" />
      </Field>
      <button onClick={() => onAdd(group)} className="inline-flex items-center text-primary-600 font-medium mt-6">
        <Plus size={18} className="mr-2" />
        Add
      </button>
    </div>
    <div className="space-y-4">
      {items.map((item, index) => (
        <div key={index} className="grid grid-cols-1 md:grid-cols-[1fr_2fr_auto] gap-4 items-end bg-gray-50 p-4 rounded-lg">
          <Field label="Title">
            <input value={item.title} onChange={event => onUpdate(group, index, 'title', event.target.value)} className="admin-input" />
          </Field>
          <Field label="Description">
            <textarea value={item.description} onChange={event => onUpdate(group, index, 'description', event.target.value)} rows={2} className="admin-input" />
          </Field>
          <button onClick={() => onRemove(group, index)} className="inline-flex items-center text-red-600 font-medium pb-2">
            <Trash2 size={18} />
          </button>
        </div>
      ))}
    </div>
  </div>
);

export default Admin;
