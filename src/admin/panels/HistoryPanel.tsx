import { Eye, RotateCcw } from 'lucide-react';
import type { ContentRevision } from '../../lib/supabase';

const HistoryPanel = ({ revisions, demo, onPreview, onRestore }: { revisions: ContentRevision[]; demo: boolean; onPreview: (revision: ContentRevision) => void; onRestore: (revision: ContentRevision) => void }) => (
  <div className="space-y-6">
    <header><p className="admin-eyebrow">Recovery</p><h1 className="admin-title">Published history</h1><p className="admin-description">Preview earlier versions before choosing to restore and republish them.</p></header>
    {demo && <div className="admin-demo-note">History is represented with sample data in demo mode. Restore actions are disabled.</div>}
    <section className="admin-card divide-y divide-slate-200">
      {revisions.length === 0 && <div className="admin-empty m-5">No archived published versions yet.</div>}
      {revisions.map(revision => (
        <div key={revision.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="font-bold text-slate-950">{new Date(revision.created_at).toLocaleString()}</p><p className="text-sm text-slate-500">Revision #{revision.id} · {revision.content.projects.length} projects</p></div>
          <div className="flex flex-wrap gap-2">
            <button className="admin-secondary-button" onClick={() => onPreview(revision)}><Eye size={16} /> Preview</button>
            <button className="admin-primary-button" disabled={demo} onClick={() => onRestore(revision)}><RotateCcw size={16} /> Restore and publish</button>
          </div>
        </div>
      ))}
    </section>
  </div>
);

export default HistoryPanel;
