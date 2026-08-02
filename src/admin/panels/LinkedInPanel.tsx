import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import type { LinkedInPost } from '../../utils/linkedinPosts';
import type { SiteContent } from '../../utils/siteContent';
import AdminField from '../components/AdminField';

const emptyPost = (): LinkedInPost => ({ content: '', date: '', likes: 0, comments: 0, url: '' });

const LinkedInPanel = ({ draft, onChange }: { draft: SiteContent; onChange: (content: SiteContent) => void }) => {
  const update = (index: number, changes: Partial<LinkedInPost>) =>
    onChange({ ...draft, linkedInPosts: draft.linkedInPosts.map((post, postIndex) => postIndex === index ? { ...post, ...changes } : post) });
  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= draft.linkedInPosts.length) return;
    const posts = [...draft.linkedInPosts];
    [posts[index], posts[target]] = [posts[target], posts[index]];
    onChange({ ...draft, linkedInPosts: posts });
  };
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="admin-eyebrow">Social</p><h1 className="admin-title">LinkedIn updates</h1><p className="admin-description">Curate the updates shown on the home page.</p></div>
        <button className="admin-primary-button" onClick={() => onChange({ ...draft, linkedInPosts: [emptyPost(), ...draft.linkedInPosts] })}><Plus size={17} /> Add post</button>
      </header>
      {draft.linkedInPosts.map((post, index) => (
        <details key={index} className="admin-card" open={index === 0}>
          <summary className="admin-summary">Post {index + 1} <span className="ml-2 truncate text-sm font-normal text-slate-500">{post.date}</span></summary>
          <div className="space-y-4 border-t border-slate-200 p-5">
            <div className="flex justify-end gap-1">
              <button className="admin-icon-button" disabled={index === 0} onClick={() => move(index, -1)} aria-label="Move post up"><ArrowUp size={16} /></button>
              <button className="admin-icon-button" disabled={index === draft.linkedInPosts.length - 1} onClick={() => move(index, 1)} aria-label="Move post down"><ArrowDown size={16} /></button>
              <button className="admin-icon-button text-red-600" onClick={() => window.confirm('Delete this LinkedIn post?') && onChange({ ...draft, linkedInPosts: draft.linkedInPosts.filter((_, postIndex) => postIndex !== index) })} aria-label="Delete post"><Trash2 size={16} /></button>
            </div>
            <AdminField label="Post text"><textarea className="admin-input" rows={6} value={post.content} onChange={event => update(index, { content: event.target.value })} /></AdminField>
            <div className="grid gap-4 md:grid-cols-4">
              <AdminField label="Date label"><input className="admin-input" value={post.date} onChange={event => update(index, { date: event.target.value })} /></AdminField>
              <AdminField label="Likes"><input className="admin-input" type="number" min="0" value={post.likes} onChange={event => update(index, { likes: Number(event.target.value) })} /></AdminField>
              <AdminField label="Comments"><input className="admin-input" type="number" min="0" value={post.comments} onChange={event => update(index, { comments: Number(event.target.value) })} /></AdminField>
              <AdminField label="LinkedIn URL"><input className="admin-input" value={post.url} onChange={event => update(index, { url: event.target.value })} /></AdminField>
            </div>
          </div>
        </details>
      ))}
    </div>
  );
};

export default LinkedInPanel;
