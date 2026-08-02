import type { CorePageId, SeoSettings, SiteContent } from '../../utils/siteContent';
import AdminField from '../components/AdminField';

const SeoFields = ({ value, onChange }: { value: SeoSettings; onChange: (value: SeoSettings) => void }) => (
  <div className="grid gap-4 md:grid-cols-2">
    <AdminField label="Browser and social title"><input className="admin-input" maxLength={70} value={value.title} onChange={event => onChange({ ...value, title: event.target.value })} /></AdminField>
    <AdminField label="Canonical path"><input className="admin-input" value={value.canonicalPath} onChange={event => onChange({ ...value, canonicalPath: event.target.value })} /></AdminField>
    <div className="md:col-span-2"><AdminField label="Search description" hint={`${value.description.length}/160`}><textarea className="admin-input" rows={3} maxLength={160} value={value.description} onChange={event => onChange({ ...value, description: event.target.value })} /></AdminField></div>
    <AdminField label="Social image URL"><input className="admin-input" value={value.socialImage} onChange={event => onChange({ ...value, socialImage: event.target.value })} /></AdminField>
    <label className="admin-check min-h-11"><input type="checkbox" checked={value.noIndex} onChange={event => onChange({ ...value, noIndex: event.target.checked })} /> Hide this page from search engines</label>
  </div>
);

const SeoPanel = ({ draft, onChange }: { draft: SiteContent; onChange: (content: SiteContent) => void }) => (
  <div className="space-y-6">
    <header><p className="admin-eyebrow">Discovery</p><h1 className="admin-title">SEO and social sharing</h1><p className="admin-description">Control how the portfolio appears in search results and link previews.</p></header>
    <section className="admin-card p-5">
      <h2 className="text-xl font-bold text-slate-950">Site defaults</h2>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <AdminField label="Default title"><input className="admin-input" value={draft.seo.defaultTitle} onChange={event => onChange({ ...draft, seo: { ...draft.seo, defaultTitle: event.target.value } })} /></AdminField>
        <AdminField label="Default social image"><input className="admin-input" value={draft.seo.defaultSocialImage} onChange={event => onChange({ ...draft, seo: { ...draft.seo, defaultSocialImage: event.target.value } })} /></AdminField>
        <div className="md:col-span-2"><AdminField label="Default description"><textarea className="admin-input" rows={3} value={draft.seo.defaultDescription} onChange={event => onChange({ ...draft, seo: { ...draft.seo, defaultDescription: event.target.value } })} /></AdminField></div>
      </div>
    </section>
    {(['home', 'about', 'projects', 'resume', 'contact'] as CorePageId[]).map(page => (
      <details key={page} className="admin-card" open={page === 'home'}>
        <summary className="admin-summary capitalize">{page} page</summary>
        <div className="border-t border-slate-200 p-5">
          <SeoFields value={draft.seo.pages[page]} onChange={value => onChange({ ...draft, seo: { ...draft.seo, pages: { ...draft.seo.pages, [page]: value } } })} />
        </div>
      </details>
    ))}
    {draft.customPages.map((page, index) => (
      <details key={page.id} className="admin-card">
        <summary className="admin-summary">{page.title}</summary>
        <div className="border-t border-slate-200 p-5">
          <SeoFields value={page.seo} onChange={seo => onChange({ ...draft, customPages: draft.customPages.map((item, itemIndex) => itemIndex === index ? { ...item, seo } : item) })} />
        </div>
      </details>
    ))}
  </div>
);

export default SeoPanel;
