export type ThemeMode = 'dark' | 'light';

export const THEME_STORAGE_KEY = 'miren-flags-devtools:theme';

export function loadStoredTheme(fallback: ThemeMode = 'dark'): ThemeMode {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
  } catch {
    // ignore storage errors
  }
  return fallback;
}

export function saveStoredTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // ignore storage errors
  }
}
