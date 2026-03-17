import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { ReactNode } from 'react';

type Theme = 'light' | 'dark' | 'system';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  effectiveTheme: 'light' | 'dark';
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

function getSystemTheme(): 'light' | 'dark' {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getEffectiveTheme(theme: Theme): 'light' | 'dark' {
  if (theme === 'system') {
    return getSystemTheme();
  }
  return theme;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  // Initialize theme state
  const [theme, setThemeState] = useState<Theme>(() => {
    try {
      const stored = localStorage.getItem('crawllama-theme');
      if (stored && (stored === 'light' || stored === 'dark' || stored === 'system')) {
        console.log('[Theme] Loaded from localStorage:', stored);
        return stored as Theme;
      }
    } catch (e) {
      console.warn('[Theme] Failed to read localStorage:', e);
    }
    console.log('[Theme] Using default: system');
    return 'system';
  });

  const [effectiveTheme, setEffectiveThemeState] = useState<'light' | 'dark'>(() => {
    const stored = localStorage.getItem('crawllama-theme') as Theme | null;
    return getEffectiveTheme(stored || 'system');
  });

  // Apply theme to DOM
  useEffect(() => {
    const root = document.documentElement;
    const isDark = effectiveTheme === 'dark';

    console.log('[Theme] Applying theme:', effectiveTheme, '(isDark:', isDark, ')');

    // Remove both classes
    root.classList.remove('light', 'dark');

    // Add the correct class
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.add('light');
    }

    // Update meta theme-color
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', isDark ? '#020617' : '#ffffff');
    }
  }, [effectiveTheme]);

  // Listen for system theme changes
  useEffect(() => {
    if (theme !== 'system') return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const handleChange = () => {
      const newTheme = getSystemTheme();
      console.log('[Theme] System theme changed, updating to:', newTheme);
      setEffectiveThemeState(newTheme);
    };

    mediaQuery.addEventListener('change', handleChange);
    console.log('[Theme] Listening for system theme changes');

    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, [theme]);

  // Create stable setTheme callback
  const setTheme = useCallback((newTheme: Theme) => {
    console.log('[Theme] User selected:', newTheme);

    // Save to localStorage
    try {
      localStorage.setItem('crawllama-theme', newTheme);
      console.log('[Theme] Saved to localStorage:', newTheme);
    } catch (e) {
      console.error('[Theme] Failed to save to localStorage:', e);
    }

    // Update theme state
    setThemeState(newTheme);

    // Calculate and set effective theme
    const newEffectiveTheme = getEffectiveTheme(newTheme);
    console.log('[Theme] Effective theme:', newEffectiveTheme);
    setEffectiveThemeState(newEffectiveTheme);
  }, []);

  const value: ThemeContextType = {
    theme,
    setTheme,
    effectiveTheme,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
