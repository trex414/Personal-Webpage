import { useEffect } from 'react';
import type { SeoSettings } from '../utils/siteContent';

const setMeta = (selector: string, attribute: string, value: string) => {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement('meta');
    const match = selector.match(/meta\[(name|property)="(.+)"\]/);
    if (match) element.setAttribute(match[1], match[2]);
    document.head.appendChild(element);
  }
  element.setAttribute(attribute, value);
};

export const usePageSeo = (settings: SeoSettings | undefined, defaults: { title: string; description: string; socialImage: string }) => {
  useEffect(() => {
    const title = settings?.title || defaults.title;
    const description = settings?.description || defaults.description;
    const socialImage = settings?.socialImage || defaults.socialImage;
    const canonical = new URL(settings?.canonicalPath || window.location.pathname, window.location.origin).toString();
    const imageUrl = socialImage ? new URL(socialImage, window.location.origin).toString() : '';

    document.title = title;
    setMeta('meta[name="description"]', 'content', description);
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[property="og:url"]', 'content', canonical);
    setMeta('meta[property="og:type"]', 'content', 'website');
    setMeta('meta[name="twitter:card"]', 'content', imageUrl ? 'summary_large_image' : 'summary');
    if (imageUrl) {
      setMeta('meta[property="og:image"]', 'content', imageUrl);
      setMeta('meta[name="twitter:image"]', 'content', imageUrl);
    }
    setMeta('meta[name="robots"]', 'content', settings?.noIndex ? 'noindex, nofollow' : 'index, follow');

    let canonicalLink = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = canonical;
  }, [defaults.description, defaults.socialImage, defaults.title, settings]);
};
