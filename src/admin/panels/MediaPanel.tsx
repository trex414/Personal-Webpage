import { FileText, Image, Search, Trash2, Upload } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import {
  deleteMediaAsset,
  saveMediaAsset,
  updateMediaAsset,
  uploadPublicFile,
  type MediaAsset
} from '../../lib/supabase';
import type { SiteContent } from '../../utils/siteContent';
import { findAssetUsage } from '../adminUtils';

const MediaPanel = ({
  draft,
  onChange,
  assets,
  demo,
  onAssetsChange,
  onError,
  onStatus
}: {
  draft: SiteContent;
  onChange: (content: SiteContent) => void;
  assets: MediaAsset[];
  demo: boolean;
  onAssetsChange: (assets: MediaAsset[]) => void;
  onError: (message: string) => void;
  onStatus: (message: string) => void;
}) => {
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<'all' | 'image' | 'document'>('all');
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const shown = useMemo(() => assets.filter(asset => (kind === 'all' || asset.kind === kind) && `${asset.name} ${asset.alt_text}`.toLowerCase().includes(query.toLowerCase())), [assets, kind, query]);

  const handleUpload = async (file: File) => {
    if (demo) return;
    const fileKind = file.type === 'application/pdf' ? 'document' : 'image';
    const bucket = fileKind === 'document' ? 'site-documents' : 'site-images';
    const safeName = file.name.replace(/[^a-z0-9._-]/gi, '-').toLowerCase();
    const path = `${Date.now()}-${safeName}`;
    setUploading(true);
    try {
      const publicUrl = await uploadPublicFile(bucket, path, file);
      const asset = await saveMediaAsset({
        bucket,
        path,
        public_url: publicUrl,
        name: file.name,
        kind: fileKind,
        alt_text: fileKind === 'image' ? file.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ') : '',
        size_bytes: file.size
      });
      onAssetsChange([asset, ...assets.filter(item => item.id !== asset.id)]);
      onStatus(`${file.name} added to the media library.`);
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Unable to upload the file.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="admin-eyebrow">Assets</p><h1 className="admin-title">Media library</h1><p className="admin-description">Upload once, describe clearly, and safely reuse images and PDFs.</p></div>
        <button className="admin-primary-button" disabled={demo || uploading} onClick={() => inputRef.current?.click()}><Upload size={17} /> {uploading ? 'Uploading…' : 'Upload file'}</button>
        <input ref={inputRef} type="file" accept="image/*,application/pdf" className="hidden" onChange={event => event.target.files?.[0] && void handleUpload(event.target.files[0])} />
      </header>
      {demo && <div className="admin-demo-note">Uploads and file changes are disabled in demo mode.</div>}
      <div className="admin-card flex flex-col gap-3 p-4 sm:flex-row">
        <label className="relative flex-1"><span className="sr-only">Search media</span><Search className="absolute left-3 top-3 text-slate-400" size={17} /><input className="admin-input pl-9" placeholder="Search by filename or alt text" value={query} onChange={event => setQuery(event.target.value)} /></label>
        <select className="admin-input sm:max-w-44" value={kind} onChange={event => setKind(event.target.value as typeof kind)}><option value="all">All media</option><option value="image">Images</option><option value="document">Documents</option></select>
      </div>
      {shown.length === 0 && <div className="admin-empty">No uploaded media matches this view. Existing project files remain available until they are added to the library.</div>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map(asset => {
          const uses = findAssetUsage(draft, asset.public_url);
          return (
            <article key={asset.id} className="admin-card overflow-hidden">
              {asset.kind === 'image' ? <img src={asset.public_url} alt={asset.alt_text || ''} className="h-44 w-full bg-slate-100 object-cover" /> : <div className="flex h-44 items-center justify-center bg-slate-100"><FileText className="text-slate-500" size={48} /></div>}
              <div className="space-y-3 p-4">
                <div className="flex items-start gap-2"><span className="flex-1 truncate font-bold text-slate-950">{asset.name}</span>{asset.kind === 'image' ? <Image size={17} /> : <FileText size={17} />}</div>
                {asset.kind === 'image' && <label className="block text-xs font-semibold text-slate-600">Alternative text<input className="admin-input mt-1" defaultValue={asset.alt_text} disabled={demo} onBlur={async event => {
                  try {
                    await updateMediaAsset(asset.id, { alt_text: event.target.value });
                    onAssetsChange(assets.map(item => item.id === asset.id ? { ...item, alt_text: event.target.value } : item));
                  } catch (error) { onError(error instanceof Error ? error.message : 'Unable to update alt text.'); }
                }} /></label>}
                <p className="text-xs text-slate-500">{Math.max(1, Math.round(asset.size_bytes / 1024))} KB · {uses.length ? `Used in ${uses.join(', ')}` : 'Not currently used'}</p>
                <div className="flex flex-wrap gap-2">
                  {asset.kind === 'image' && <button className="admin-secondary-button" onClick={() => onChange({ ...draft, assets: { ...draft.assets, profilePhoto: asset.public_url } })}>Use as profile</button>}
                  {asset.kind === 'document' && <button className="admin-secondary-button" onClick={() => onChange({ ...draft, assets: { ...draft.assets, resumePdf: asset.public_url } })}>Use as resume</button>}
                  <button className="admin-icon-button ml-auto text-red-600" disabled={demo || uses.length > 0} title={uses.length ? `Remove it from ${uses.join(', ')} first` : 'Delete media'} onClick={async () => {
                    if (!window.confirm(`Permanently delete ${asset.name}?`)) return;
                    try {
                      await deleteMediaAsset(asset);
                      onAssetsChange(assets.filter(item => item.id !== asset.id));
                      onStatus(`${asset.name} deleted.`);
                    } catch (error) { onError(error instanceof Error ? error.message : 'Unable to delete media.'); }
                  }} aria-label={`Delete ${asset.name}`}><Trash2 size={17} /></button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

export default MediaPanel;
