import { createContext, createElement, type ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { defaultColors, purdueColors, cumminsColors } from '../utils/colors';
import { useSiteContent } from './useSiteContent';
import type { SiteTheme } from '../utils/siteContent';

interface ColorSchemeContextValue {
  scheme: SiteTheme;
  setScheme: (scheme: SiteTheme) => void;
  toggleScheme: () => void;
}

const ColorSchemeContext = createContext<ColorSchemeContextValue | null>(null);

export const ColorSchemeProvider = ({ children }: { children: ReactNode }) => {
  const { content } = useSiteContent();
  const [scheme, setScheme] = useState<SiteTheme>(() => {
    const saved = localStorage.getItem('color-scheme') as SiteTheme | null;
    return saved || content.appearance.defaultTheme;
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', scheme === 'dark');
    const colors =
      scheme === 'purdue' || scheme === 'dark'
        ? defaultColors
        : scheme === 'default'
          ? purdueColors
          : cumminsColors;

    Object.entries(colors).forEach(([category, shades]) => {
      Object.entries(shades).forEach(([shade, value]) => {
        root.style.setProperty(`--${category}-${shade}`, value);
      });
    });
    root.style.setProperty('--primary-600', content.appearance.primaryColor);
    root.style.setProperty('--primary-700', content.appearance.primaryDarkColor);
    localStorage.setItem('color-scheme', scheme);
  }, [scheme, content.appearance.primaryColor, content.appearance.primaryDarkColor]);

  const value = useMemo(
    () => ({
      scheme,
      setScheme,
      toggleScheme: () => setScheme(previous => (previous === 'dark' ? content.appearance.defaultTheme : 'dark'))
    }),
    [scheme, content.appearance.defaultTheme]
  );

  return createElement(ColorSchemeContext.Provider, { value }, children);
};

export const useColorScheme = () => {
  const context = useContext(ColorSchemeContext);
  if (!context) throw new Error('useColorScheme must be used inside ColorSchemeProvider.');
  return context;
};
