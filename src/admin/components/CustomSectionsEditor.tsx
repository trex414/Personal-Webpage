import { ArrowDown, ArrowUp, Copy, Plus, Trash2 } from 'lucide-react';
import type { CustomSection } from '../../utils/siteContent';
import { slugify } from '../adminUtils';
import AdminField from './AdminField';

const createSection = (type: CustomSection['type']): CustomSection => {
  const base = { id: `${type}-${Date.now()}`, visible: true };
  if (type === 'richText') return { ...base, type, heading: 'New section', body: '' };
  if (type === 'image') return { ...base, type, heading: 'Image', src: '', alt: '', caption: '' };
  if (type === 'gallery') return { ...base, type, heading: 'Gallery', items: [{ src: '', alt: '', caption: '' }] };
  if (type === 'cards') return { ...base, type, heading: 'Highlights', items: [{ title: 'New card', body: '', label: '', url: '' }] };
  if (type === 'stats') return { ...base, type, heading: 'At a glance', items: [{ value: '100+', label: 'Example statistic' }] };
  return { ...base, type: 'cta', heading: 'Let’s work together', body: '', label: 'Contact me', url: '/contact' };
};

const move = <T,>(items: T[], index: number, direction: -1 | 1) => {
  const next = index + direction;
  if (next < 0 || next >= items.length) return items;
  const copy = [...items];
  [copy[index], copy[next]] = [copy[next], copy[index]];
  return copy;
};

const CustomSectionsEditor = ({ sections, onChange }: { sections: CustomSection[]; onChange: (sections: CustomSection[]) => void }) => {
  const update = (index: number, next: CustomSection) => onChange(sections.map((item, itemIndex) => itemIndex === index ? next : item));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">Add reusable blocks, then reorder them with the arrow controls.</p>
        <select
          className="admin-input max-w-52"
          value=""
          onChange={event => {
            if (!event.target.value) return;
            onChange([...sections, createSection(event.target.value as CustomSection['type'])]);
          }}
          aria-label="Add section type"
        >
          <option value="">+ Add section</option>
          <option value="richText">Rich text</option>
          <option value="image">Image</option>
          <option value="gallery">Gallery</option>
          <option value="cards">Cards</option>
          <option value="stats">Statistics</option>
          <option value="cta">Call to action</option>
        </select>
      </div>
      {sections.length === 0 && <div className="admin-empty">No custom sections yet.</div>}
      {sections.map((section, index) => (
        <details key={section.id} className="rounded-xl border border-slate-200 bg-white" open={index === sections.length - 1}>
          <summary className="flex min-h-12 cursor-pointer items-center gap-3 px-4 py-3 font-semibold text-slate-900">
            <span className="rounded bg-slate-100 px-2 py-1 text-xs uppercase text-slate-600">{section.type}</span>
            <span className="flex-1 truncate">{'heading' in section ? section.heading || 'Untitled section' : section.type}</span>
          </summary>
          <div className="space-y-4 border-t border-slate-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex min-h-11 items-center gap-2 text-sm font-medium">
                <input type="checkbox" checked={section.visible} onChange={event => update(index, { ...section, visible: event.target.checked })} />
                Visible
              </label>
              <div className="flex gap-1">
                <button className="admin-icon-button" onClick={() => onChange(move(sections, index, -1))} disabled={index === 0} aria-label="Move section up"><ArrowUp size={17} /></button>
                <button className="admin-icon-button" onClick={() => onChange(move(sections, index, 1))} disabled={index === sections.length - 1} aria-label="Move section down"><ArrowDown size={17} /></button>
                <button className="admin-icon-button" onClick={() => onChange([...sections.slice(0, index + 1), { ...section, id: `${slugify(section.type)}-${Date.now()}` }, ...sections.slice(index + 1)])} aria-label="Duplicate section"><Copy size={17} /></button>
                <button className="admin-icon-button text-red-600" onClick={() => window.confirm('Delete this section?') && onChange(sections.filter((_, itemIndex) => itemIndex !== index))} aria-label="Delete section"><Trash2 size={17} /></button>
              </div>
            </div>
            {'heading' in section && (
              <AdminField label="Heading"><input className="admin-input" value={section.heading} onChange={event => update(index, { ...section, heading: event.target.value })} /></AdminField>
            )}
            {section.type === 'richText' && <AdminField label="Content"><textarea className="admin-input" rows={6} value={section.body} onChange={event => update(index, { ...section, body: event.target.value })} /></AdminField>}
            {section.type === 'image' && (
              <div className="grid gap-4 md:grid-cols-2">
                <AdminField label="Image URL"><input className="admin-input" value={section.src} onChange={event => update(index, { ...section, src: event.target.value })} /></AdminField>
                <AdminField label="Alternative text" hint="Required for accessibility"><input className="admin-input" value={section.alt} onChange={event => update(index, { ...section, alt: event.target.value })} /></AdminField>
                <div className="md:col-span-2"><AdminField label="Caption"><input className="admin-input" value={section.caption} onChange={event => update(index, { ...section, caption: event.target.value })} /></AdminField></div>
              </div>
            )}
            {(section.type === 'gallery' || section.type === 'cards' || section.type === 'stats') && (
              <div className="space-y-3">
                {section.items.map((item, itemIndex) => (
                  <div key={itemIndex} className="grid gap-3 rounded-lg bg-slate-50 p-3 md:grid-cols-2">
                    {Object.entries(item).map(([key, value]) => (
                      <AdminField key={key} label={key.replace(/([A-Z])/g, ' $1').replace(/^./, letter => letter.toUpperCase())}>
                        <input
                          className="admin-input"
                          value={String(value)}
                          onChange={event => {
                            const items = section.items.map((entry, entryIndex) => entryIndex === itemIndex ? { ...entry, [key]: event.target.value } : entry);
                            update(index, { ...section, items } as CustomSection);
                          }}
                        />
                      </AdminField>
                    ))}
                    <button className="admin-secondary-button text-red-600 md:col-span-2" onClick={() => update(index, { ...section, items: section.items.filter((_, entryIndex) => entryIndex !== itemIndex) } as CustomSection)}>
                      <Trash2 size={16} /> Remove item
                    </button>
                  </div>
                ))}
                <button
                  className="admin-secondary-button"
                  onClick={() => {
                    const item = section.type === 'gallery'
                      ? { src: '', alt: '', caption: '' }
                      : section.type === 'cards'
                        ? { title: 'New card', body: '', label: '', url: '' }
                        : { value: '0', label: 'New statistic' };
                    update(index, { ...section, items: [...section.items, item] } as CustomSection);
                  }}
                ><Plus size={16} /> Add item</button>
              </div>
            )}
            {section.type === 'cta' && (
              <div className="grid gap-4 md:grid-cols-2">
                <div className="md:col-span-2"><AdminField label="Supporting text"><textarea className="admin-input" rows={3} value={section.body} onChange={event => update(index, { ...section, body: event.target.value })} /></AdminField></div>
                <AdminField label="Button label"><input className="admin-input" value={section.label} onChange={event => update(index, { ...section, label: event.target.value })} /></AdminField>
                <AdminField label="Button URL"><input className="admin-input" value={section.url} onChange={event => update(index, { ...section, url: event.target.value })} /></AdminField>
              </div>
            )}
          </div>
        </details>
      ))}
    </div>
  );
};

export default CustomSectionsEditor;
