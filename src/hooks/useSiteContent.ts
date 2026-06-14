import { useEffect, useState } from 'react';
import { fetchSiteContent, isSupabaseConfigured } from '../lib/supabase';
import { defaultSiteContent } from '../utils/siteContent';
import type { SiteContent } from '../utils/siteContent';

export const SITE_CONTENT_KEY = 'portfolio';

const mergeSiteContent = (remote: Partial<SiteContent>): SiteContent => ({
  ...defaultSiteContent,
  ...remote,
  profile: {
    ...defaultSiteContent.profile,
    ...remote.profile
  },
  assets: {
    ...defaultSiteContent.assets,
    ...remote.assets
  },
  pages: {
    ...defaultSiteContent.pages,
    ...remote.pages,
    currentlyWorking: {
      ...defaultSiteContent.pages.currentlyWorking,
      ...remote.pages?.currentlyWorking,
      professionalItems:
        remote.pages?.currentlyWorking?.professionalItems ??
        defaultSiteContent.pages.currentlyWorking.professionalItems,
      personalItems:
        remote.pages?.currentlyWorking?.personalItems ??
        defaultSiteContent.pages.currentlyWorking.personalItems
    }
  },
  resume: remote.resume ?? defaultSiteContent.resume,
  projects: remote.projects ?? defaultSiteContent.projects,
  linkedInPosts: remote.linkedInPosts ?? defaultSiteContent.linkedInPosts
});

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
          setContent(mergeSiteContent(data as Partial<SiteContent>));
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
