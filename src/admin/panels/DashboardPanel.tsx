import { Activity, Clock3, FileText, FolderKanban, Mail, Save } from 'lucide-react';
import type { ContentRevision } from '../../lib/supabase';
import type { SiteContent } from '../../utils/siteContent';
import type { HealthIssue } from '../adminUtils';
import type { AdminSection } from '../types';

const DashboardPanel = ({
  draft,
  issues,
  revisions,
  unreadMessages,
  isDirty,
  lastSavedAt,
  onNavigate
}: {
  draft: SiteContent;
  issues: HealthIssue[];
  revisions: ContentRevision[];
  unreadMessages: number;
  isDirty: boolean;
  lastSavedAt: string | null;
  onNavigate: (section: AdminSection) => void;
}) => {
  const cards = [
    { label: 'Projects', value: draft.projects.length, icon: FolderKanban, section: 'projects' as const },
    { label: 'Custom pages', value: draft.customPages.length, icon: FileText, section: 'pages' as const },
    { label: 'Unread messages', value: unreadMessages, icon: Mail, section: 'messages' as const },
    { label: 'Health items', value: issues.length, icon: Activity, section: 'health' as const }
  ];
  return (
    <div className="space-y-6">
      <header><p className="admin-eyebrow">Overview</p><h1 className="admin-title">Dashboard</h1><p className="admin-description">A quick view of the portfolio’s content, draft, and operational health.</p></header>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(card => {
          const Icon = card.icon;
          return (
            <button key={card.label} className="admin-card min-h-32 p-5 text-left transition hover:-translate-y-0.5 hover:shadow-md" onClick={() => onNavigate(card.section)}>
              <div className="flex items-center justify-between"><span className="text-sm font-semibold text-slate-600">{card.label}</span><Icon className="text-amber-600" size={21} /></div>
              <p className="mt-4 text-3xl font-black text-slate-950">{card.value}</p>
            </button>
          );
        })}
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="admin-card p-5">
          <h2 className="flex items-center text-xl font-bold text-slate-950"><Save className="mr-2 text-amber-600" size={20} /> Draft status</h2>
          <div className={`mt-4 rounded-xl p-4 ${isDirty ? 'bg-amber-50 text-amber-950' : 'bg-emerald-50 text-emerald-950'}`}>
            <p className="font-bold">{isDirty ? 'Changes are waiting to autosave' : 'Your private draft is saved'}</p>
            <p className="mt-1 text-sm">{lastSavedAt ? `Last saved ${new Date(lastSavedAt).toLocaleString()}` : 'No saved draft timestamp yet.'}</p>
          </div>
          <p className="mt-4 text-sm text-slate-600">Publishing remains explicit. Draft changes are never visible to visitors until you confirm Publish.</p>
        </section>
        <section className="admin-card p-5">
          <h2 className="flex items-center text-xl font-bold text-slate-950"><Clock3 className="mr-2 text-amber-600" size={20} /> Recent versions</h2>
          <div className="mt-4 space-y-3">
            {revisions.slice(0, 4).map(revision => (
              <div key={revision.id} className="flex items-center justify-between rounded-lg bg-slate-50 p-3">
                <span className="text-sm font-medium">{new Date(revision.created_at).toLocaleString()}</span>
                <span className="text-xs text-slate-500">#{revision.id}</span>
              </div>
            ))}
            {revisions.length === 0 && <p className="text-sm text-slate-500">No archived versions yet.</p>}
          </div>
        </section>
      </div>
      {issues.length > 0 && (
        <button className="admin-card flex w-full items-center gap-4 border-l-4 border-l-amber-500 p-5 text-left" onClick={() => onNavigate('health')}>
          <Activity className="text-amber-600" />
          <div><p className="font-bold text-slate-950">{issues.length} site-health item{issues.length === 1 ? '' : 's'} to review</p><p className="text-sm text-slate-600">{issues[0].message}</p></div>
        </button>
      )}
    </div>
  );
};

export default DashboardPanel;
