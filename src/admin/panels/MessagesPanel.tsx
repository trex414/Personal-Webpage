import { Archive, Mail, Reply, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ContactStatus, ContactSubmission } from '../../lib/supabase';
import AdminField from '../components/AdminField';

const MessagesPanel = ({
  messages,
  demo,
  onUpdate,
  onDelete
}: {
  messages: ContactSubmission[];
  demo: boolean;
  onUpdate: (id: string, changes: Partial<Pick<ContactSubmission, 'status' | 'admin_note'>>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) => {
  const [filter, setFilter] = useState<'all' | ContactStatus>('all');
  const shown = useMemo(() => messages.filter(message => filter === 'all' || message.status === filter), [filter, messages]);
  return (
    <div className="space-y-6">
      <header><p className="admin-eyebrow">Inbox</p><h1 className="admin-title">Contact messages</h1><p className="admin-description">Review messages, track responses, add private notes, and archive completed conversations.</p></header>
      {demo && <div className="admin-demo-note">These are sample messages. Status, notes, and delete actions do not write anywhere.</div>}
      <div className="flex max-w-full gap-2 overflow-x-auto pb-1">
        {(['all', 'new', 'read', 'replied', 'archived'] as const).map(status => <button key={status} className={`admin-filter-button ${filter === status ? 'bg-slate-950 text-white' : ''}`} onClick={() => setFilter(status)}>{status[0].toUpperCase() + status.slice(1)}</button>)}
      </div>
      {shown.length === 0 && <div className="admin-empty">No messages in this view.</div>}
      {shown.map(message => (
        <details key={message.id} className="admin-card" onToggle={event => {
          if ((event.currentTarget as HTMLDetailsElement).open && message.status === 'new') void onUpdate(message.id, { status: 'read' });
        }}>
          <summary className="admin-summary">
            <span className={`mr-3 h-2.5 w-2.5 rounded-full ${message.status === 'new' ? 'bg-amber-500' : 'bg-slate-300'}`} />
            <span className="min-w-0 flex-1"><span className="block truncate">{message.subject}</span><span className="block truncate text-sm font-normal text-slate-500">{message.name} · {new Date(message.created_at).toLocaleString()}</span></span>
          </summary>
          <div className="space-y-4 border-t border-slate-200 p-5">
            <div className="rounded-xl bg-slate-50 p-4"><p className="whitespace-pre-wrap text-slate-800">{message.message}</p><a className="mt-4 inline-flex min-h-11 items-center font-semibold text-amber-700" href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`}><Mail className="mr-2" size={17} /> {message.email}</a></div>
            <AdminField label="Private note"><textarea className="admin-input" rows={3} defaultValue={message.admin_note} onBlur={event => void onUpdate(message.id, { admin_note: event.target.value })} disabled={demo} /></AdminField>
            <div className="flex flex-wrap gap-2">
              <button className="admin-secondary-button" disabled={demo} onClick={() => void onUpdate(message.id, { status: 'replied' })}><Reply size={16} /> Mark replied</button>
              <button className="admin-secondary-button" disabled={demo} onClick={() => void onUpdate(message.id, { status: 'archived' })}><Archive size={16} /> Archive</button>
              <button className="admin-secondary-button text-red-600" disabled={demo} onClick={() => window.confirm('Permanently delete this message?') && void onDelete(message.id)}><Trash2 size={16} /> Delete</button>
            </div>
          </div>
        </details>
      ))}
    </div>
  );
};

export default MessagesPanel;
