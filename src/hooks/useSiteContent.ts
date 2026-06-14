import { useEffect, useState } from 'react';
import { fetchSiteContent, isSupabaseConfigured } from '../lib/supabase';
import { defaultSiteContent, SiteContent } from '../utils/siteContent';

export const SITE_CONTENT_KEY = 'portfolio';

export const useSiteContent = () => {
  const [content, setContent] = useState<SiteContent>(defaultSiteContent);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadContent = async () => {
      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }

      try {
        const data = await fetchSiteContent(SITE_CONTENT_KEY);

        if (!active) return;

        if (data) {
          setContent({ ...defaultSiteContent, ...(data as Partial<SiteContent>) });
        }
      } catch (fetchError) {
        if (active) {
          setError(fetchError instanceof Error ? fetchError.message : 'Unable to load Supabase content.');
        }
      }

      setLoading(false);
    };

    loadContent();

    return () => {
      active = false;
    };
  }, []);

  return { content, loading, error };
};
