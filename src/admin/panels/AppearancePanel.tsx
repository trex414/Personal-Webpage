import { ArrowDown, ArrowUp } from 'lucide-react';
import type { SiteContent, SiteTheme } from '../../utils/siteContent';
import AdminField from '../components/AdminField';

const AppearancePanel = ({ draft, onChange }: { draft: SiteContent; onChange: (content: SiteContent) => void }) => {
  const update = (changes: Partial<SiteContent['appearance']>) => onChange({ ...draft, appearance: { ...draft.appearance, ...changes } });
  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= draft.appearance.homeSections.length) return;
    const sections = [...draft.appearance.homeSections];
    [sections[index], sections[target]] = [sections[target], sections[index]];
    update({ homeSections: sections });
  };
  return (
    <div className="space-y-6">
      <header><p className="admin-eyebrow">Design</p><h1 className="admin-title">Appearance</h1><p className="admin-description">Control the public theme, brand colors, and home-page section order.</p></header>
      <section className="admin-card p-5">
        <h2 className="text-xl font-bold text-slate-950">Theme and colors</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <AdminField label="Default theme">
            <select className="admin-input" value={draft.appearance.defaultTheme} onChange={event => update({ defaultTheme: event.target.value as SiteTheme })}>
              <option value="purdue">Purdue Gold</option><option value="cummins">Cummins Red</option><option value="default">Classic</option><option value="dark">Dark</option>
            </select>
          </AdminField>
          <AdminField label="Primary color"><div className="flex gap-2"><input type="color" className="h-11 w-14 rounded border border-slate-300" value={draft.appearance.primaryColor} onChange={event => update({ primaryColor: event.target.value })} /><input className="admin-input" value={draft.appearance.primaryColor} onChange={event => update({ primaryColor: event.target.value })} /></div></AdminField>
          <AdminField label="Hover color"><div className="flex gap-2"><input type="color" className="h-11 w-14 rounded border border-slate-300" value={draft.appearance.primaryDarkColor} onChange={event => update({ primaryDarkColor: event.target.value })} /><input className="admin-input" value={draft.appearance.primaryDarkColor} onChange={event => update({ primaryDarkColor: event.target.value })} /></div></AdminField>
        </div>
        <label className="admin-check mt-5"><input type="checkbox" checked={draft.appearance.allowThemeToggle} onChange={event => update({ allowThemeToggle: event.target.checked })} /> Allow visitors to switch light and dark themes</label>
      </section>
      <section className="admin-card p-5">
        <h2 className="text-xl font-bold text-slate-950">Home-page sections</h2>
        <p className="mt-1 text-sm text-slate-600">Choose what appears and arrange the reading order.</p>
        <div className="mt-4 space-y-2">
          {draft.appearance.homeSections.map((section, index) => (
            <div key={section.id} className="flex min-h-14 items-center gap-3 rounded-lg border border-slate-200 p-3">
              <label className="admin-check flex-1 capitalize"><input type="checkbox" checked={section.visible} onChange={event => update({ homeSections: draft.appearance.homeSections.map((item, itemIndex) => itemIndex === index ? { ...item, visible: event.target.checked } : item) })} /> {section.id.replace(/([A-Z])/g, ' $1')}</label>
              <button className="admin-icon-button" onClick={() => move(index, -1)} disabled={index === 0} aria-label={`Move ${section.id} up`}><ArrowUp size={16} /></button>
              <button className="admin-icon-button" onClick={() => move(index, 1)} disabled={index === draft.appearance.homeSections.length - 1} aria-label={`Move ${section.id} down`}><ArrowDown size={16} /></button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AppearancePanel;
