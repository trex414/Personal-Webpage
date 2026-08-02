import { createContext, createElement, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchSiteContent, isSupabaseConfigured } from '../lib/supabase';
import { defaultSiteContent, normalizeSiteContent, type SiteContent } from '../utils/siteContent';

export const SITE_CONTENT_KEY = 'portfolio';
export const PREVIEW_CONTENT_KEY = 'portfolio-cms-preview';

interface SiteContentContextValue {
  content: SiteContent;
  loading: boolean;
  error: string | null;
  retry: () => void;
  replaceContent: (content: SiteContent) => void;
}

const SiteContentContext = createContext<SiteContentContextValue | null>(null);

export const SiteContentProvider = ({ children }: { children: ReactNode }) => {
  const [content, setContent] = useState<SiteContent>(defaultSiteContent);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(null);
  const [requestVersion, setRequestVersion] = useState(0);

  const load = useCallback(async () => {
    void requestVersion;
    const preview = new URLSearchParams(window.location.search).get('cms-preview');
    if (preview === '1') {
      try {
        const stored = localStorage.getItem(PREVIEW_CONTENT_KEY);
        if (stored) setContent(normalizeSiteContent(JSON.parse(stored)));
      } catch {
        setError('The preview data is invalid. Return to the admin page and open a new preview.');
      }
      setLoading(false);
      return;
    }

    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await fetchSiteContent(SITE_CONTENT_KEY);
      if (data) setContent(normalizeSiteContent(data as Partial<SiteContent>));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load site content.');
    } finally {
      setLoading(false);
    }
  }, [requestVersion]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const preview = new URLSearchParams(window.location.search).get('cms-preview') === '1';
    if (!preview) return;

    const applyPreview = (value: string | SiteContent | null) => {
      if (!value) return;
      try {
        setContent(normalizeSiteContent(typeof value === 'string' ? JSON.parse(value) : value));
        setError(null);
      } catch {
        setError('The preview data is invalid. Return to the admin page and open a new preview.');
      }
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === PREVIEW_CONTENT_KEY) applyPreview(event.newValue);
    };
    const channel = 'BroadcastChannel' in window ? new BroadcastChannel('portfolio-cms-preview') : null;
    channel?.addEventListener('message', event => applyPreview(event.data as SiteContent));
    window.addEventListener('storage', onStorage);
    return () => {
      channel?.close();
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const value = useMemo(
    () => ({
      content,
      loading,
      error,
      retry: () => setRequestVersion(version => version + 1),
      replaceContent: (nextContent: SiteContent) => setContent(normalizeSiteContent(nextContent))
    }),
    [content, loading, error]
  );

  return createElement(SiteContentContext.Provider, { value }, children);
};

export const useSiteContent = () => {
  const context = useContext(SiteContentContext);
  if (!context) throw new Error('useSiteContent must be used inside SiteContentProvider.');
  return context;
};
