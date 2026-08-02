import { Copy, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Project } from '../../utils/projectsData';
import type { SiteContent } from '../../utils/siteContent';
import { slugify } from '../adminUtils';
import AdminField from '../components/AdminField';

const lines = (value: string) => value.split('\n').map(item => item.trim()).filter(Boolean);

const createProject = (): Project => ({
  id: `new-project-${Date.now()}`,
  title: 'New project',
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
  links: { github: '', linkedin: '', live: '' }
});

const ProjectsPanel = ({ draft, onChange }: { draft: SiteContent; onChange: (content: SiteContent) => void }) => {
  const [activeId, setActiveId] = useState(draft.projects[0]?.id ?? '');
  const [query, setQuery] = useState('');
  const projects = useMemo(() => draft.projects.filter(project => `${project.title} ${project.tags.join(' ')}`.toLowerCase().includes(query.toLowerCase())), [draft.projects, query]);
  const activeIndex = Math.max(0, draft.projects.findIndex(project => project.id === activeId));
  const active = draft.projects[activeIndex];
  const update = (updater: (project: Project) => Project) =>
    onChange({ ...draft, projects: draft.projects.map((project, index) => index === activeIndex ? updater(project) : project) });

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="admin-eyebrow">Portfolio</p>
          <h1 className="admin-title">Projects</h1>
          <p className="admin-description">Create, duplicate, organize, and fully edit project case studies.</p>
        </div>
        <button className="admin-primary-button" onClick={() => {
          const project = createProject();
          onChange({ ...draft, projects: [...draft.projects, project] });
          setActiveId(project.id);
        }}><Plus size={17} /> Add project</button>
      </header>
      <div className="grid min-w-0 gap-6 xl:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="admin-card h-fit p-4">
          <label className="relative block">
            <span className="sr-only">Search projects</span>
            <Search className="absolute left-3 top-3 text-slate-400" size={17} />
            <input className="admin-input pl-9" placeholder="Search projects" value={query} onChange={event => setQuery(event.target.value)} />
          </label>
          <div className="mt-3 space-y-1">
            {projects.map(project => (
              <button key={project.id} className={`min-h-11 w-full rounded-lg px-3 py-2 text-left ${project.id === active?.id ? 'bg-amber-100 text-amber-950' : 'hover:bg-slate-100'}`} onClick={() => setActiveId(project.id)}>
                <span className="block truncate font-semibold">{project.title || 'Untitled project'}</span>
                <span className="text-xs text-slate-500">{project.year} · rank {project.ranking}</span>
              </button>
            ))}
          </div>
        </aside>
        {active ? (
          <section className="admin-card min-w-0 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-xl font-bold text-slate-950">{active.title || 'Untitled project'}</h2>
                <p className="text-sm text-slate-500">/projects/{active.id}</p>
              </div>
              <div className="flex gap-2">
                <button className="admin-secondary-button" onClick={() => {
                  const copy = { ...active, id: `${active.id}-copy`, title: `${active.title} copy` };
                  onChange({ ...draft, projects: [...draft.projects.slice(0, activeIndex + 1), copy, ...draft.projects.slice(activeIndex + 1)] });
                  setActiveId(copy.id);
                }}><Copy size={16} /> Duplicate</button>
                <button className="admin-secondary-button text-red-600" onClick={() => {
                  if (!window.confirm(`Delete “${active.title}”?`)) return;
                  const next = draft.projects.filter((_, index) => index !== activeIndex);
                  onChange({ ...draft, projects: next });
                  setActiveId(next[0]?.id ?? '');
                }}><Trash2 size={16} /> Delete</button>
              </div>
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <AdminField label="Title"><input className="admin-input" value={active.title} onChange={event => {
                const title = event.target.value;
                update(project => ({ ...project, title, id: project.id.startsWith('new-project') ? slugify(title) : project.id }));
              }} /></AdminField>
              <AdminField label="URL slug"><input className="admin-input" value={active.id} onChange={event => {
                const id = slugify(event.target.value);
                update(project => ({ ...project, id }));
                setActiveId(id);
              }} /></AdminField>
              <AdminField label="Year"><input className="admin-input" type="number" value={active.year} onChange={event => update(project => ({ ...project, year: Number(event.target.value) }))} /></AdminField>
              <AdminField label="Ranking" hint="1–5"><input className="admin-input" type="number" min="1" max="5" value={active.ranking} onChange={event => update(project => ({ ...project, ranking: Number(event.target.value) }))} /></AdminField>
              <div className="md:col-span-2"><AdminField label="Short description"><textarea className="admin-input" rows={3} value={active.description} onChange={event => update(project => ({ ...project, description: event.target.value }))} /></AdminField></div>
              <div className="md:col-span-2"><AdminField label="Challenge"><textarea className="admin-input" rows={4} value={active.challenge} onChange={event => update(project => ({ ...project, challenge: event.target.value }))} /></AdminField></div>
              <AdminField label="Tags" hint="Comma separated"><textarea className="admin-input" rows={3} value={active.tags.join(', ')} onChange={event => update(project => ({ ...project, tags: event.target.value.split(',').map(value => value.trim()).filter(Boolean) }))} /></AdminField>
              <AdminField label="Tools" hint="Comma separated"><textarea className="admin-input" rows={3} value={active.tools.join(', ')} onChange={event => update(project => ({ ...project, tools: event.target.value.split(',').map(value => value.trim()).filter(Boolean) }))} /></AdminField>
              <AdminField label="Approach" hint="One item per line"><textarea className="admin-input" rows={6} value={active.approach.join('\n')} onChange={event => update(project => ({ ...project, approach: lines(event.target.value) }))} /></AdminField>
              <AdminField label="Results" hint="One item per line"><textarea className="admin-input" rows={6} value={active.results.join('\n')} onChange={event => update(project => ({ ...project, results: lines(event.target.value) }))} /></AdminField>
              <AdminField label="Featured image URL"><input className="admin-input" value={active.image} onChange={event => update(project => ({ ...project, image: event.target.value }))} /></AdminField>
              <AdminField label="Project PDF URL"><input className="admin-input" value={active.projectPdf ?? ''} onChange={event => update(project => ({ ...project, projectPdf: event.target.value }))} /></AdminField>
              <AdminField label="GitHub URL"><input className="admin-input" value={active.links?.github ?? ''} onChange={event => update(project => ({ ...project, links: { ...project.links, github: event.target.value } }))} /></AdminField>
              <AdminField label="Live URL"><input className="admin-input" value={active.links?.live ?? ''} onChange={event => update(project => ({ ...project, links: { ...project.links, live: event.target.value } }))} /></AdminField>
              <AdminField label="LinkedIn URL"><input className="admin-input" value={active.links?.linkedin ?? ''} onChange={event => update(project => ({ ...project, links: { ...project.links, linkedin: event.target.value } }))} /></AdminField>
            </div>
            <div className="mt-6 border-t border-slate-200 pt-5">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-950">Additional images</h3>
                <button className="admin-secondary-button" onClick={() => update(project => ({ ...project, additionalImages: [...(project.additionalImages ?? []), { src: '', description: '' }] }))}><Plus size={16} /> Add image</button>
              </div>
              <div className="mt-4 space-y-3">
                {(active.additionalImages ?? []).map((image, index) => (
                  <div key={index} className="grid gap-3 rounded-lg bg-slate-50 p-3 md:grid-cols-[1fr_1fr_auto]">
                    <AdminField label="Image URL"><input className="admin-input" value={image.src} onChange={event => update(project => ({ ...project, additionalImages: (project.additionalImages ?? []).map((item, itemIndex) => itemIndex === index ? { ...item, src: event.target.value } : item) }))} /></AdminField>
                    <AdminField label="Description / alt text"><input className="admin-input" value={image.description} onChange={event => update(project => ({ ...project, additionalImages: (project.additionalImages ?? []).map((item, itemIndex) => itemIndex === index ? { ...item, description: event.target.value } : item) }))} /></AdminField>
                    <button className="admin-icon-button self-end text-red-600" onClick={() => update(project => ({ ...project, additionalImages: (project.additionalImages ?? []).filter((_, itemIndex) => itemIndex !== index) }))} aria-label="Remove additional image"><Trash2 size={17} /></button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : <div className="admin-empty">Add a project to begin.</div>}
      </div>
    </div>
  );
};

export default ProjectsPanel;
