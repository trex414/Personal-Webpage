import {
  Activity,
  Clock3,
  FileText,
  FolderKanban,
  Gauge,
  Image,
  LayoutDashboard,
  Link,
  Mail,
  Menu,
  Palette,
  PanelLeftClose,
  Search,
  Settings2,
  Share2,
  X
} from 'lucide-react';
import type { AdminSection } from '../types';

const items: Array<{ id: AdminSection; label: string; icon: typeof Gauge; keywords: string }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, keywords: 'overview status' },
  { id: 'pages', label: 'Pages', icon: FileText, keywords: 'home about contact custom content' },
  { id: 'projects', label: 'Projects', icon: FolderKanban, keywords: 'portfolio work case studies' },
  { id: 'resume', label: 'Resume', icon: FileText, keywords: 'experience education skills' },
  { id: 'linkedin', label: 'LinkedIn', icon: Share2, keywords: 'social posts updates' },
  { id: 'media', label: 'Media', icon: Image, keywords: 'images files pdf uploads' },
  { id: 'messages', label: 'Messages', icon: Mail, keywords: 'contact inbox' },
  { id: 'appearance', label: 'Appearance', icon: Palette, keywords: 'theme colors sections' },
  { id: 'navigation', label: 'Navigation', icon: Link, keywords: 'menu links order' },
  { id: 'seo', label: 'SEO', icon: Settings2, keywords: 'search social metadata' },
  { id: 'history', label: 'History', icon: Clock3, keywords: 'versions restore' },
  { id: 'health', label: 'Site Health', icon: Activity, keywords: 'errors broken validation' }
];

interface Props {
  active: AdminSection;
  onChange: (section: AdminSection) => void;
  mobileOpen: boolean;
  onMobileOpen: (open: boolean) => void;
  query: string;
  onQueryChange: (query: string) => void;
  unreadMessages: number;
  issueCount: number;
  demo: boolean;
}

const AdminSidebar = ({
  active,
  onChange,
  mobileOpen,
  onMobileOpen,
  query,
  onQueryChange,
  unreadMessages,
  issueCount,
  demo
}: Props) => {
  const filtered = items.filter(item => `${item.label} ${item.keywords}`.toLowerCase().includes(query.toLowerCase()));
  const nav = (
    <div className="flex h-full flex-col bg-slate-950 text-white">
      <div className="flex items-center justify-between border-b border-slate-800 p-5">
        <div>
          <p className="text-lg font-black">Portfolio Studio</p>
          <p className="text-xs text-slate-400">{demo ? 'Interactive demo' : 'Owner console'}</p>
        </div>
        <button className="admin-icon-button lg:hidden" onClick={() => onMobileOpen(false)} aria-label="Close admin navigation">
          <X size={20} />
        </button>
      </div>
      <div className="p-4">
        <label className="relative block">
          <span className="sr-only">Search admin sections</span>
          <Search className="pointer-events-none absolute left-3 top-3 text-slate-400" size={18} />
          <input
            value={query}
            onChange={event => onQueryChange(event.target.value)}
            placeholder="Find a section"
            className="min-h-11 w-full rounded-lg border border-slate-700 bg-slate-900 py-2 pl-10 pr-3 text-sm text-white outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/30"
          />
        </label>
      </div>
      <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 pb-4" aria-label="Admin sections">
        {filtered.map(item => {
          const Icon = item.icon;
          const badge = item.id === 'messages' ? unreadMessages : item.id === 'health' ? issueCount : 0;
          return (
            <button
              key={item.id}
              onClick={() => {
                onChange(item.id);
                onMobileOpen(false);
              }}
              className={`flex min-h-11 w-full items-center rounded-lg px-3 py-2 text-left text-sm font-semibold transition ${
                active === item.id ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon className="mr-3" size={19} aria-hidden="true" />
              <span className="flex-1">{item.label}</span>
              {badge > 0 && <span className={`rounded-full px-2 py-0.5 text-xs ${active === item.id ? 'bg-slate-950 text-white' : 'bg-slate-700 text-white'}`}>{badge}</span>}
            </button>
          );
        })}
      </nav>
      <div className="border-t border-slate-800 p-4 text-xs text-slate-400">
        <p className="flex items-center"><Gauge className="mr-2" size={15} /> Secure Cloudflare workspace</p>
      </div>
    </div>
  );

  return (
    <>
      <button
        className="fixed left-4 top-4 z-30 inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg bg-slate-950 text-white shadow-lg lg:hidden"
        onClick={() => onMobileOpen(true)}
        aria-label="Open admin navigation"
      >
        <Menu size={22} />
      </button>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 lg:block">{nav}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button className="absolute inset-0 bg-slate-950/60" onClick={() => onMobileOpen(false)} aria-label="Close admin navigation overlay" />
          <aside className="relative h-full w-[min(18rem,88vw)] shadow-2xl">{nav}</aside>
        </div>
      )}
      <span className="sr-only"><PanelLeftClose /></span>
    </>
  );
};

export default AdminSidebar;
