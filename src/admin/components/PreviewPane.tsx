import { ExternalLink, Smartphone, X } from 'lucide-react';

const PreviewPane = ({ open, mobile, onMobileChange, onClose, onOpenWindow }: { open: boolean; mobile: boolean; onMobileChange: (mobile: boolean) => void; onClose: () => void; onOpenWindow: () => void }) => {
  if (!open) return null;
  return (
    <aside className="fixed inset-0 z-50 flex flex-col bg-slate-900/70 p-2 backdrop-blur-sm lg:left-72 lg:p-5" aria-label="Live portfolio preview">
      <div className="mx-auto flex h-full w-full max-w-[1500px] flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
        <div className="flex min-h-14 items-center gap-2 border-b border-slate-200 bg-white px-3">
          <div className="flex-1"><p className="font-bold text-slate-950">Live draft preview</p><p className="text-xs text-slate-500">Updates as you edit</p></div>
          <button className={`admin-icon-button ${mobile ? 'bg-amber-100' : ''}`} onClick={() => onMobileChange(!mobile)} aria-label="Toggle mobile preview"><Smartphone size={18} /></button>
          <button className="admin-icon-button" onClick={onOpenWindow} aria-label="Open preview in a new window"><ExternalLink size={18} /></button>
          <button className="admin-icon-button" onClick={onClose} aria-label="Close preview"><X size={19} /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-auto bg-slate-200 p-2 md:p-4">
          <iframe
            title="Portfolio draft preview"
            src="/?cms-preview=1"
            className={`mx-auto h-full bg-white shadow-xl transition-[width] ${mobile ? 'w-[min(390px,100%)]' : 'w-full'}`}
          />
        </div>
      </div>
    </aside>
  );
};

export default PreviewPane;
