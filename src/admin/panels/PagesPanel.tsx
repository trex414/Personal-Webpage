import { Copy, Plus, Trash2 } from 'lucide-react';
import type { CorePageId, CustomPage, SiteContent } from '../../utils/siteContent';
import { slugify } from '../adminUtils';
import AdminField from '../components/AdminField';
import CustomSectionsEditor from '../components/CustomSectionsEditor';

const humanize = (value: string) => value.replace(/([A-Z])/g, ' $1').replace(/^./, letter => letter.toUpperCase());

const createPage = (): CustomPage => ({
  id: `page-${Date.now()}`,
  slug: 'new-page',
  title: 'New page',
  navigationLabel: 'New page',
  showInNavigation: false,
  navigationOrder: 99,
  published: false,
  seo: { title: 'New page | Trey Rosenfeldt', description: '', socialImage: '', canonicalPath: '/pages/new-page', noIndex: true },
  sections: []
});

const PagesPanel = ({ draft, onChange }: { draft: SiteContent; onChange: (content: SiteContent) => void }) => {
  const updateProfile = (key: keyof SiteContent['profile'], value: string) =>
    onChange({ ...draft, profile: { ...draft.profile, [key]: value } });
  const updatePageText = (key: keyof SiteContent['pages'], value: string) =>
    onChange({ ...draft, pages: { ...draft.pages, [key]: value } });

  return (
    <div className="space-y-6">
      <header>
        <p className="admin-eyebrow">Content</p>
        <h1 className="admin-title">Pages and profile</h1>
        <p className="admin-description">Edit core portfolio copy, reusable sections, and standalone pages.</p>
      </header>

      <details className="admin-card" open>
        <summary className="admin-summary">Profile and contact identity</summary>
        <div className="grid gap-4 border-t border-slate-200 p-5 md:grid-cols-2">
          {(Object.entries(draft.profile) as Array<[keyof SiteContent['profile'], string]>).map(([key, value]) => (
            <AdminField key={key} label={humanize(key)}>
              <input className="admin-input" value={value} onChange={event => updateProfile(key, event.target.value)} />
            </AdminField>
          ))}
        </div>
      </details>

      <details className="admin-card" open>
        <summary className="admin-summary">Core page copy</summary>
        <div className="grid gap-4 border-t border-slate-200 p-5 md:grid-cols-2">
          {(Object.entries(draft.pages) as Array<[keyof SiteContent['pages'], SiteContent['pages'][keyof SiteContent['pages']]]>)
            .filter(([, value]) => typeof value === 'string')
            .map(([key, value]) => (
              <AdminField key={key} label={humanize(key)}>
                {String(value).length > 100 ? (
                  <textarea className="admin-input" rows={4} value={String(value)} onChange={event => updatePageText(key, event.target.value)} />
                ) : (
                  <input className="admin-input" value={String(value)} onChange={event => updatePageText(key, event.target.value)} />
                )}
              </AdminField>
            ))}
          <div className="md:col-span-2">
            <AdminField label="About background" hint="Separate paragraphs with a blank line">
              <textarea
                className="admin-input"
                rows={9}
                value={draft.pages.aboutBackground.join('\n\n')}
                onChange={event => onChange({ ...draft, pages: { ...draft.pages, aboutBackground: event.target.value.split('\n\n').map(value => value.trim()).filter(Boolean) } })}
              />
            </AdminField>
          </div>
        </div>
      </details>

      <details className="admin-card">
        <summary className="admin-summary">Interface labels and global asset URLs</summary>
        <div className="space-y-6 border-t border-slate-200 p-5">
          <div className="grid gap-4 md:grid-cols-2">
            {(Object.entries(draft.uiText) as Array<[keyof SiteContent['uiText'], string]>).map(([key, value]) => (
              <AdminField key={key} label={humanize(key)}>
                <input className="admin-input" value={value} onChange={event => onChange({ ...draft, uiText: { ...draft.uiText, [key]: event.target.value } })} />
              </AdminField>
            ))}
          </div>
          <div className="grid gap-4 border-t border-slate-200 pt-5 md:grid-cols-3">
            {(Object.entries(draft.assets) as Array<[keyof SiteContent['assets'], string]>).map(([key, value]) => (
              <AdminField key={key} label={`${humanize(key)} URL`}>
                <input className="admin-input" value={value} onChange={event => onChange({ ...draft, assets: { ...draft.assets, [key]: event.target.value } })} />
              </AdminField>
            ))}
          </div>
        </div>
      </details>

      <details className="admin-card">
        <summary className="admin-summary">About competencies and current work</summary>
        <div className="space-y-6 border-t border-slate-200 p-5">
          <section>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-950">About competencies</h2>
              <button className="admin-secondary-button" onClick={() => onChange({ ...draft, pages: { ...draft.pages, aboutCompetencies: [...draft.pages.aboutCompetencies, { title: 'New competency', description: '' }] } })}><Plus size={16} /> Add competency</button>
            </div>
            <div className="mt-4 space-y-3">
              {draft.pages.aboutCompetencies.map((item, index) => (
                <div key={index} className="grid items-end gap-3 rounded-lg bg-slate-50 p-3 md:grid-cols-[1fr_2fr_auto]">
                  <AdminField label="Title"><input className="admin-input" value={item.title} onChange={event => onChange({ ...draft, pages: { ...draft.pages, aboutCompetencies: draft.pages.aboutCompetencies.map((entry, entryIndex) => entryIndex === index ? { ...entry, title: event.target.value } : entry) } })} /></AdminField>
                  <AdminField label="Description"><textarea className="admin-input" rows={2} value={item.description} onChange={event => onChange({ ...draft, pages: { ...draft.pages, aboutCompetencies: draft.pages.aboutCompetencies.map((entry, entryIndex) => entryIndex === index ? { ...entry, description: event.target.value } : entry) } })} /></AdminField>
                  <button className="admin-icon-button text-red-600" onClick={() => onChange({ ...draft, pages: { ...draft.pages, aboutCompetencies: draft.pages.aboutCompetencies.filter((_, entryIndex) => entryIndex !== index) } })} aria-label="Delete competency"><Trash2 size={16} /></button>
                </div>
              ))}
            </div>
          </section>
          {(['professionalItems', 'personalItems'] as const).map(group => (
            <section key={group} className="border-t border-slate-200 pt-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="min-w-[240px] flex-1">
                  <AdminField label={group === 'professionalItems' ? 'Professional section title' : 'Personal section title'}>
                    <input
                      className="admin-input"
                      value={group === 'professionalItems' ? draft.pages.currentlyWorking.professionalTitle : draft.pages.currentlyWorking.personalTitle}
                      onChange={event => onChange({
                        ...draft,
                        pages: {
                          ...draft.pages,
                          currentlyWorking: {
                            ...draft.pages.currentlyWorking,
                            [group === 'professionalItems' ? 'professionalTitle' : 'personalTitle']: event.target.value
                          }
                        }
                      })}
                    />
                  </AdminField>
                </div>
                <button className="admin-secondary-button" onClick={() => onChange({ ...draft, pages: { ...draft.pages, currentlyWorking: { ...draft.pages.currentlyWorking, [group]: [...draft.pages.currentlyWorking[group], { title: 'New item', description: '' }] } } })}><Plus size={16} /> Add item</button>
              </div>
              <div className="mt-4 space-y-3">
                {draft.pages.currentlyWorking[group].map((item, index) => (
                  <div key={index} className="grid items-end gap-3 rounded-lg bg-slate-50 p-3 md:grid-cols-[1fr_2fr_auto]">
                    <AdminField label="Title"><input className="admin-input" value={item.title} onChange={event => onChange({ ...draft, pages: { ...draft.pages, currentlyWorking: { ...draft.pages.currentlyWorking, [group]: draft.pages.currentlyWorking[group].map((entry, entryIndex) => entryIndex === index ? { ...entry, title: event.target.value } : entry) } } })} /></AdminField>
                    <AdminField label="Description"><textarea className="admin-input" rows={2} value={item.description} onChange={event => onChange({ ...draft, pages: { ...draft.pages, currentlyWorking: { ...draft.pages.currentlyWorking, [group]: draft.pages.currentlyWorking[group].map((entry, entryIndex) => entryIndex === index ? { ...entry, description: event.target.value } : entry) } } })} /></AdminField>
                    <button className="admin-icon-button text-red-600" onClick={() => onChange({ ...draft, pages: { ...draft.pages, currentlyWorking: { ...draft.pages.currentlyWorking, [group]: draft.pages.currentlyWorking[group].filter((_, entryIndex) => entryIndex !== index) } } })} aria-label="Delete current-work item"><Trash2 size={16} /></button>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </details>

      <details className="admin-card">
        <summary className="admin-summary">Core page custom sections</summary>
        <div className="space-y-5 border-t border-slate-200 p-5">
          {(['home', 'about', 'projects', 'resume', 'contact'] as CorePageId[]).map(page => (
            <details key={page} className="rounded-xl border border-slate-200">
              <summary className="admin-summary capitalize">{page}</summary>
              <div className="border-t border-slate-200 p-4">
                <CustomSectionsEditor sections={draft.customSections[page]} onChange={sections => onChange({ ...draft, customSections: { ...draft.customSections, [page]: sections } })} />
              </div>
            </details>
          ))}
        </div>
      </details>

      <section className="admin-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-950">Standalone pages</h2>
            <p className="text-sm text-slate-600">Create pages that can be published and optionally added to navigation.</p>
          </div>
          <button className="admin-primary-button" onClick={() => onChange({ ...draft, customPages: [...draft.customPages, createPage()] })}><Plus size={17} /> New page</button>
        </div>
        <div className="mt-5 space-y-4">
          {draft.customPages.length === 0 && <div className="admin-empty">No standalone pages yet.</div>}
          {draft.customPages.map((page, index) => (
            <details key={page.id} className="rounded-xl border border-slate-200">
              <summary className="admin-summary">{page.title || 'Untitled page'} <span className="ml-2 text-xs font-normal text-slate-500">/pages/{page.slug}</span></summary>
              <div className="space-y-5 border-t border-slate-200 p-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <AdminField label="Page title"><input className="admin-input" value={page.title} onChange={event => {
                    const title = event.target.value;
                    onChange({ ...draft, customPages: draft.customPages.map((item, itemIndex) => itemIndex === index ? { ...item, title, navigationLabel: item.navigationLabel === 'New page' ? title : item.navigationLabel, slug: item.slug === 'new-page' ? slugify(title) : item.slug } : item) });
                  }} /></AdminField>
                  <AdminField label="URL slug"><input className="admin-input" value={page.slug} onChange={event => {
                    const slug = slugify(event.target.value);
                    onChange({ ...draft, customPages: draft.customPages.map((item, itemIndex) => itemIndex === index ? { ...item, slug, seo: { ...item.seo, canonicalPath: `/pages/${slug}` } } : item) });
                  }} /></AdminField>
                  <AdminField label="Navigation label"><input className="admin-input" value={page.navigationLabel} onChange={event => onChange({ ...draft, customPages: draft.customPages.map((item, itemIndex) => itemIndex === index ? { ...item, navigationLabel: event.target.value } : item) })} /></AdminField>
                  <AdminField label="Navigation order"><input className="admin-input" type="number" value={page.navigationOrder} onChange={event => onChange({ ...draft, customPages: draft.customPages.map((item, itemIndex) => itemIndex === index ? { ...item, navigationOrder: Number(event.target.value) } : item) })} /></AdminField>
                </div>
                <div className="flex flex-wrap gap-5">
                  <label className="admin-check"><input type="checkbox" checked={page.published} onChange={event => onChange({ ...draft, customPages: draft.customPages.map((item, itemIndex) => itemIndex === index ? { ...item, published: event.target.checked } : item) })} /> Published</label>
                  <label className="admin-check"><input type="checkbox" checked={page.showInNavigation} onChange={event => onChange({ ...draft, customPages: draft.customPages.map((item, itemIndex) => itemIndex === index ? { ...item, showInNavigation: event.target.checked } : item) })} /> Show in navigation</label>
                </div>
                <CustomSectionsEditor sections={page.sections} onChange={sections => onChange({ ...draft, customPages: draft.customPages.map((item, itemIndex) => itemIndex === index ? { ...item, sections } : item) })} />
                <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-4">
                  <button className="admin-secondary-button" onClick={() => onChange({ ...draft, customPages: [...draft.customPages.slice(0, index + 1), { ...page, id: `page-${Date.now()}`, title: `${page.title} copy`, slug: `${page.slug}-copy`, published: false }, ...draft.customPages.slice(index + 1)] })}><Copy size={16} /> Duplicate</button>
                  <button className="admin-secondary-button text-red-600" onClick={() => window.confirm(`Delete “${page.title}”?`) && onChange({ ...draft, customPages: draft.customPages.filter((_, itemIndex) => itemIndex !== index) })}><Trash2 size={16} /> Delete</button>
                </div>
              </div>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
};

export default PagesPanel;
