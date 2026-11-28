import type { AppSettings } from '../types';

const SETTINGS_KEY = 'personal_english_settings_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  ttsRate: 0.95,
  ttsVoiceURI: '',
  fontSize: 'md',
  currentLevel: 'A1',
  showThaiTranslationDefault: false,
};

export function getSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function applyTheme(theme: 'light' | 'dark'): void {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}
