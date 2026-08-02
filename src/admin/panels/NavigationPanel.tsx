import { ArrowDown, ArrowUp } from 'lucide-react';
import type { SiteContent } from '../../utils/siteContent';
import AdminField from '../components/AdminField';

const NavigationPanel = ({ draft, onChange }: { draft: SiteContent; onChange: (content: SiteContent) => void }) => {
  const update = (index: number, changes: Partial<SiteContent['navigation'][number]>) =>
    onChange({ ...draft, navigation: draft.navigation.map((item, itemIndex) => itemIndex === index ? { ...item, ...changes } : item) });
  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= draft.navigation.length) return;
    const navigation = [...draft.navigation];
    [navigation[index], navigation[target]] = [navigation[target], navigation[index]];
    onChange({ ...draft, navigation });
  };
  return (
    <div className="space-y-6">
      <header><p className="admin-eyebrow">Structure</p><h1 className="admin-title">Navigation</h1><p className="admin-description">Rename, hide, and reorder the primary public navigation.</p></header>
      <section className="admin-card p-5">
        <div className="space-y-3">
          {draft.navigation.map((item, index) => (
            <div key={item.id} className="grid items-end gap-3 rounded-xl border border-slate-200 p-4 md:grid-cols-[1fr_1fr_auto_auto]">
              <AdminField label={`${item.id} label`}><input className="admin-input" value={item.label} onChange={event => update(index, { label: event.target.value })} /></AdminField>
              <AdminField label="Path"><input className="admin-input" value={item.path} readOnly /></AdminField>
              <label className="admin-check min-h-11"><input type="checkbox" checked={item.visible} onChange={event => update(index, { visible: event.target.checked })} /> Visible</label>
              <div className="flex gap-1">
                <button className="admin-icon-button" disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Move ${item.label} up`}><ArrowUp size={16} /></button>
                <button className="admin-icon-button" disabled={index === draft.navigation.length - 1} onClick={() => move(index, 1)} aria-label={`Move ${item.label} down`}><ArrowDown size={16} /></button>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-5 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">Standalone pages are added to navigation from the Pages section, where their order can also be set.</p>
      </section>
    </div>
  );
};

export default NavigationPanel;
