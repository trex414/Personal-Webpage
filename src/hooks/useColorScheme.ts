import { useState, useEffect } from 'react';
import { defaultColors, purdueColors, cumminsColors } from '../utils/colors';

export type ColorScheme = 'default' | 'purdue' | 'cummins' | 'dark';

export const useColorScheme = () => {
  const [scheme, setScheme] = useState<ColorScheme>(() => {
    const saved = localStorage.getItem('color-scheme');
    return (saved as ColorScheme) || 'purdue';  // Changed default to 'purdue'
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', scheme === 'dark');

    const colors = scheme === 'purdue' || scheme === 'dark'
      ? defaultColors 
      : scheme === 'default' 
        ? purdueColors 
        : cumminsColors;

    // Update CSS variables
    Object.entries(colors).forEach(([category, shades]) => {
      Object.entries(shades).forEach(([shade, value]) => {
        root.style.setProperty(`--${category}-${shade}`, value);
      });
    });

    localStorage.setItem('color-scheme', scheme);
  }, [scheme]);

  return {
    scheme,
    setScheme,
    toggleScheme: () => setScheme(prev => {
      if (prev === 'cummins') return 'default';
      return prev === 'dark' ? 'purdue' : 'dark';
    })
  };
};
