import { ArrowDown, ArrowUp, ExternalLink, FileCheck2, Plus, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { saveMediaAsset, uploadPublicFile, type MediaAsset } from '../../lib/supabase';
import type { ResumeData } from '../../utils/resumeData';
import type { SiteContent } from '../../utils/siteContent';
import AdminField from '../components/AdminField';

interface Field {
  key: string;
  label: string;
  multiline?: boolean;
  list?: boolean;
}

const Collection = ({ title, items, fields, onChange }: { title: string; items: unknown[]; fields: Field[]; onChange: (items: unknown[]) => void }) => {
  const records = items as Array<Record<string, unknown>>;
  const update = (index: number, key: string, value: string | string[]) =>
    onChange(records.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= records.length) return;
    const next = [...records];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };
  return (
    <details className="admin-card" open={title === 'Experience'}>
      <summary className="admin-summary">{title} <span className="ml-2 text-sm font-normal text-slate-500">{records.length} entries</span></summary>
      <div className="space-y-4 border-t border-slate-200 p-5">
        <div className="flex justify-end">
          <button className="admin-primary-button" onClick={() => onChange([...records, Object.fromEntries(fields.map(field => [field.key, field.list ? [] : '']))])}><Plus size={16} /> Add entry</button>
        </div>
        {records.map((item, index) => (
          <div key={index} className="rounded-xl border border-slate-200 p-4">
            <div className="mb-3 flex justify-end gap-1">
              <button className="admin-icon-button" onClick={() => move(index, -1)} disabled={index === 0} aria-label={`Move ${title} entry up`}><ArrowUp size={16} /></button>
              <button className="admin-icon-button" onClick={() => move(index, 1)} disabled={index === records.length - 1} aria-label={`Move ${title} entry down`}><ArrowDown size={16} /></button>
              <button className="admin-icon-button text-red-600" onClick={() => window.confirm(`Delete this ${title.toLowerCase()} entry?`) && onChange(records.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Delete ${title} entry`}><Trash2 size={16} /></button>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {fields.map(field => (
                <AdminField key={field.key} label={field.label}>
                  {field.multiline || field.list ? (
                    <textarea className="admin-input" rows={field.list ? 4 : 3} value={field.list ? ((item[field.key] as string[] | undefined) ?? []).join('\n') : String(item[field.key] ?? '')} onChange={event => update(index, field.key, field.list ? event.target.value.split('\n').map(value => value.trim()).filter(Boolean) : event.target.value)} />
                  ) : (
                    <input className="admin-input" value={String(item[field.key] ?? '')} onChange={event => update(index, field.key, event.target.value)} />
                  )}
                </AdminField>
              ))}
            </div>
          </div>
        ))}
      </div>
    </details>
  );
};

const ResumePanel = ({
  draft,
  onChange,
  demo,
  onAssetAdded,
  onError,
  onStatus
}: {
  draft: SiteContent;
  onChange: (content: SiteContent) => void;
  demo: boolean;
  onAssetAdded: (asset: MediaAsset) => void;
  onError: (message: string) => void;
  onStatus: (message: string) => void;
}) => {
  const [uploading, setUploading] = useState(false);
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const updateResume = (resume: ResumeData) => onChange({ ...draft, resume });
  const resume = draft.resume;
  const uploadResume = async (file: File) => {
    if (demo) return;
    setUploading(true);
    try {
      const safeName = file.name.replace(/[^a-z0-9._-]/gi, '-').toLowerCase();
      const path = `${Date.now()}-${safeName}`;
      const publicUrl = await uploadPublicFile('site-documents', path, file);
      const asset = await saveMediaAsset({
        bucket: 'site-documents',
        path,
        public_url: publicUrl,
        name: file.name,
        kind: 'document',
        alt_text: '',
        size_bytes: file.size
      });
      onAssetAdded(asset);
      onChange({ ...draft, assets: { ...draft.assets, resumePdf: publicUrl } });
      onStatus(`${file.name} uploaded and selected as the active résumé. Publish when you are ready to make it public.`);
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Unable to upload the résumé PDF.');
    } finally {
      setUploading(false);
      if (pdfInputRef.current) pdfInputRef.current.value = '';
    }
  };
  return (
    <div className="space-y-6">
      <header>
        <p className="admin-eyebrow">Career</p>
        <h1 className="admin-title">Resume</h1>
        <p className="admin-description">Manage every experience, education, skill, certification, volunteer, and leadership entry.</p>
      </header>
      <section className="admin-card p-5">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <span className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-800"><FileCheck2 size={22} /></span>
            <div className="min-w-0">
              <h2 className="text-lg font-black text-slate-950">Résumé PDF</h2>
              <p className="mt-1 text-sm text-slate-600">Upload or replace the downloadable PDF shown on the public résumé page.</p>
              <p className="mt-2 truncate text-xs font-semibold text-slate-500">{draft.assets.resumePdf ? 'An active PDF is selected' : 'No PDF selected yet'}</p>
            </div>
          </div>
          <div className="flex flex-col gap-2 min-[420px]:flex-row">
            {draft.assets.resumePdf && <a className="admin-secondary-button justify-center" href={draft.assets.resumePdf} target="_blank" rel="noreferrer"><ExternalLink size={16} /> View current</a>}
            <button className="admin-primary-button justify-center" disabled={demo || uploading} onClick={() => pdfInputRef.current?.click()}><Upload size={16} /> {uploading ? 'Uploading…' : draft.assets.resumePdf ? 'Replace PDF' : 'Upload PDF'}</button>
            <input ref={pdfInputRef} className="hidden" type="file" accept="application/pdf,.pdf" onChange={event => event.target.files?.[0] && void uploadResume(event.target.files[0])} />
          </div>
        </div>
        {demo && <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm font-semibold text-amber-900">Uploads are disabled in the public demo.</p>}
      </section>
      <Collection title="Experience" items={resume.experience} fields={[
        { key: 'title', label: 'Job title' }, { key: 'company', label: 'Company' }, { key: 'location', label: 'Location' },
        { key: 'period', label: 'Period' }, { key: 'description', label: 'Description', multiline: true }, { key: 'achievements', label: 'Achievements', list: true }
      ]} onChange={items => updateResume({ ...resume, experience: items as ResumeData['experience'] })} />
      <Collection title="Education" items={resume.education} fields={[
        { key: 'degree', label: 'Degree' }, { key: 'school', label: 'School' }, { key: 'period', label: 'Period' },
        { key: 'concentration', label: 'Concentration' }, { key: 'minors', label: 'Minors', list: true }, { key: 'details', label: 'Details', list: true }
      ]} onChange={items => updateResume({ ...resume, education: items as ResumeData['education'] })} />
      <details className="admin-card">
        <summary className="admin-summary">Skills <span className="ml-2 text-sm font-normal text-slate-500">{resume.skills.length} categories</span></summary>
        <div className="space-y-4 border-t border-slate-200 p-5">
          <div className="flex justify-end"><button className="admin-primary-button" onClick={() => updateResume({ ...resume, skills: [...resume.skills, { category: 'New category', items: [] }] })}><Plus size={16} /> Add category</button></div>
          {resume.skills.map((category, categoryIndex) => (
            <div key={categoryIndex} className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-end gap-3">
                <div className="flex-1"><AdminField label="Category"><input className="admin-input" value={category.category} onChange={event => updateResume({ ...resume, skills: resume.skills.map((item, index) => index === categoryIndex ? { ...item, category: event.target.value } : item) })} /></AdminField></div>
                <button className="admin-icon-button text-red-600" onClick={() => updateResume({ ...resume, skills: resume.skills.filter((_, index) => index !== categoryIndex) })} aria-label="Delete skill category"><Trash2 size={17} /></button>
              </div>
              <div className="mt-4 space-y-3">
                {category.items.map((skill, skillIndex) => (
                  <div key={skillIndex} className="grid gap-3 rounded-lg bg-slate-50 p-3 md:grid-cols-[1fr_110px_2fr_auto]">
                    <AdminField label="Skill"><input className="admin-input" value={skill.name} onChange={event => updateResume({ ...resume, skills: resume.skills.map((item, index) => index === categoryIndex ? { ...item, items: item.items.map((entry, entryIndex) => entryIndex === skillIndex ? { ...entry, name: event.target.value } : entry) } : item) })} /></AdminField>
                    <AdminField label="Rating"><input className="admin-input" type="number" min="1" max="5" value={skill.rating} onChange={event => updateResume({ ...resume, skills: resume.skills.map((item, index) => index === categoryIndex ? { ...item, items: item.items.map((entry, entryIndex) => entryIndex === skillIndex ? { ...entry, rating: Math.min(5, Math.max(1, Number(event.target.value))) } : entry) } : item) })} /></AdminField>
                    <AdminField label="Description"><input className="admin-input" value={skill.description ?? ''} onChange={event => updateResume({ ...resume, skills: resume.skills.map((item, index) => index === categoryIndex ? { ...item, items: item.items.map((entry, entryIndex) => entryIndex === skillIndex ? { ...entry, description: event.target.value } : entry) } : item) })} /></AdminField>
                    <button className="admin-icon-button self-end text-red-600" onClick={() => updateResume({ ...resume, skills: resume.skills.map((item, index) => index === categoryIndex ? { ...item, items: item.items.filter((_, entryIndex) => entryIndex !== skillIndex) } : item) })} aria-label="Delete skill"><Trash2 size={16} /></button>
                  </div>
                ))}
                <button className="admin-secondary-button" onClick={() => updateResume({ ...resume, skills: resume.skills.map((item, index) => index === categoryIndex ? { ...item, items: [...item.items, { name: 'New skill', rating: 3, description: '' }] } : item) })}><Plus size={16} /> Add skill</button>
              </div>
            </div>
          ))}
        </div>
      </details>
      <Collection title="Certifications" items={resume.certifications} fields={[
        { key: 'name', label: 'Certification' }, { key: 'issuer', label: 'Issuer' }, { key: 'date', label: 'Date' }
      ]} onChange={items => updateResume({ ...resume, certifications: items as ResumeData['certifications'] })} />
      <Collection title="Volunteer Work" items={resume.volunteer} fields={[
        { key: 'role', label: 'Role' }, { key: 'organization', label: 'Organization' }, { key: 'location', label: 'Location' }, { key: 'period', label: 'Period' },
        { key: 'description', label: 'Description', multiline: true }, { key: 'achievements', label: 'Achievements', list: true }
      ]} onChange={items => updateResume({ ...resume, volunteer: items as ResumeData['volunteer'] })} />
      <Collection title="Leadership" items={resume.leadership} fields={[
        { key: 'organization', label: 'Organization' }, { key: 'role', label: 'Role' }, { key: 'location', label: 'Location' }, { key: 'period', label: 'Period' },
        { key: 'description', label: 'Description', multiline: true }, { key: 'achievements', label: 'Achievements', list: true }
      ]} onChange={items => updateResume({ ...resume, leadership: items as ResumeData['leadership'] })} />
    </div>
  );
};

export default ResumePanel;
