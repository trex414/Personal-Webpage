import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import type { HealthIssue } from '../adminUtils';

const HealthPanel = ({ issues, isDirty }: { issues: HealthIssue[]; isDirty: boolean }) => (
  <div className="space-y-6">
    <header><p className="admin-eyebrow">Quality</p><h1 className="admin-title">Site Health</h1><p className="admin-description">Content, accessibility, URL, media, and publishing checks in one place.</p></header>
    <section className={`admin-card flex items-center gap-4 p-5 ${issues.length === 0 ? 'border-emerald-200 bg-emerald-50' : ''}`}>
      {issues.length === 0 ? <CheckCircle2 className="text-emerald-600" size={28} /> : <AlertTriangle className="text-amber-600" size={28} />}
      <div><h2 className="text-xl font-bold text-slate-950">{issues.length === 0 ? 'Everything looks ready' : `${issues.length} item${issues.length === 1 ? '' : 's'} found`}</h2><p className="text-sm text-slate-600">{isDirty ? 'There are also unpublished draft changes.' : 'The saved draft matches your current editor state.'}</p></div>
    </section>
    <div className="space-y-3">
      {issues.map(issue => {
        const Icon = issue.severity === 'error' ? AlertCircle : issue.severity === 'warning' ? AlertTriangle : Info;
        const style = issue.severity === 'error' ? 'border-red-200 bg-red-50 text-red-800' : issue.severity === 'warning' ? 'border-amber-200 bg-amber-50 text-amber-900' : 'border-blue-200 bg-blue-50 text-blue-800';
        return <div key={issue.id} className={`rounded-xl border p-4 ${style}`}><div className="flex items-start gap-3"><Icon className="mt-0.5 flex-none" size={20} /><div><p className="font-bold">{issue.area}</p><p className="text-sm">{issue.message}</p></div></div></div>;
      })}
    </div>
  </div>
);

export default HealthPanel;
