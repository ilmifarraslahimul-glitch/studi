import type { ThemeConfig, ThemePreset } from './types';
import { appEvents } from './eventBus';

export interface ThemePalette {
  id: ThemePreset;
  name: string;
  swatch: string;
  primary: string;
  primaryHover: string;
  secondary: string;
  accent: string;
  softLight: string;
  softDark: string;
  textLight: string;
  textDark: string;
  borderLight: string;
  borderDark: string;
  cardBgLight: string;
  cardBgDark: string;
}

export const THEME_PRESETS: Record<Exclude<ThemePreset, 'custom'>, ThemePalette> = {
  indigo: {
    id: 'indigo',
    name: 'Indigo Klasik',
    swatch: '#4f46e5',
    primary: '#4f46e5',
    primaryHover: '#4338ca',
    secondary: '#7c3aed',
    accent: '#f59e0b',
    softLight: '#eef2ff',
    softDark: 'rgba(99, 102, 241, 0.22)',
    textLight: '#4338ca',
    textDark: '#a5b4fc',
    borderLight: '#c7d2fe',
    borderDark: 'rgba(129, 140, 248, 0.35)',
    cardBgLight: 'linear-gradient(135deg, #ffffff 0%, #f5f3ff 50%, #ede9fe 100%)',
    cardBgDark: 'linear-gradient(135deg, #1e1b4b 0%, #17153a 50%, #0f172a 100%)',
  },
  blue: {
    id: 'blue',
    name: 'Biru',
    swatch: '#2563eb',
    primary: '#2563eb',
    primaryHover: '#1d4ed8',
    secondary: '#0284c7',
    accent: '#f59e0b',
    softLight: '#eff6ff',
    softDark: 'rgba(37, 99, 235, 0.22)',
    textLight: '#1d4ed8',
    textDark: '#93c5fd',
    borderLight: '#bfdbfe',
    borderDark: 'rgba(96, 165, 250, 0.35)',
    cardBgLight: 'linear-gradient(135deg, #ffffff 0%, #eff6ff 55%, #dbeafe 100%)',
    cardBgDark: 'linear-gradient(135deg, #172554 0%, #0f172a 100%)',
  },
  purple: {
    id: 'purple',
    name: 'Ungu',
    swatch: '#7c3aed',
    primary: '#7c3aed',
    primaryHover: '#6d28d9',
    secondary: '#a855f7',
    accent: '#f59e0b',
    softLight: '#f5f3ff',
    softDark: 'rgba(139, 92, 246, 0.22)',
    textLight: '#6d28d9',
    textDark: '#c4b5fd',
    borderLight: '#ddd6fe',
    borderDark: 'rgba(167, 139, 250, 0.35)',
    cardBgLight: 'linear-gradient(135deg, #ffffff 0%, #f5f3ff 55%, #ede9fe 100%)',
    cardBgDark: 'linear-gradient(135deg, #2e1065 0%, #17153a 55%, #0f172a 100%)',
  },
  emerald: {
    id: 'emerald',
    name: 'Hijau',
    swatch: '#059669',
    primary: '#059669',
    primaryHover: '#047857',
    secondary: '#0d9488',
    accent: '#f59e0b',
    softLight: '#ecfdf5',
    softDark: 'rgba(16, 185, 129, 0.2)',
    textLight: '#047857',
    textDark: '#6ee7b7',
    borderLight: '#a7f3d0',
    borderDark: 'rgba(52, 211, 153, 0.35)',
    cardBgLight: 'linear-gradient(135deg, #ffffff 0%, #ecfdf5 55%, #d1fae5 100%)',
    cardBgDark: 'linear-gradient(135deg, #064e3b 0%, #0f172a 100%)',
  },
  orange: {
    id: 'orange',
    name: 'Oranye',
    swatch: '#ea580c',
    primary: '#ea580c',
    primaryHover: '#c2410c',
    secondary: '#d97706',
    accent: '#f59e0b',
    softLight: '#fff7ed',
    softDark: 'rgba(249, 115, 22, 0.22)',
    textLight: '#c2410c',
    textDark: '#fdba74',
    borderLight: '#fed7aa',
    borderDark: 'rgba(251, 146, 60, 0.35)',
    cardBgLight: 'linear-gradient(135deg, #ffffff 0%, #fff7ed 55%, #ffedd5 100%)',
    cardBgDark: 'linear-gradient(135deg, #431407 0%, #0f172a 100%)',
  },
  pink: {
    id: 'pink',
    name: 'Pink',
    swatch: '#db2777',
    primary: '#db2777',
    primaryHover: '#be185d',
    secondary: '#e11d48',
    accent: '#f59e0b',
    softLight: '#fdf2f8',
    softDark: 'rgba(236, 72, 153, 0.22)',
    textLight: '#be185d',
    textDark: '#f9a8d4',
    borderLight: '#fbcfe8',
    borderDark: 'rgba(244, 114, 182, 0.35)',
    cardBgLight: 'linear-gradient(135deg, #ffffff 0%, #fdf2f8 55%, #fce7f3 100%)',
    cardBgDark: 'linear-gradient(135deg, #500724 0%, #0f172a 100%)',
  },
  cyan: {
    id: 'cyan',
    name: 'Cyan',
    swatch: '#0891b2',
    primary: '#0891b2',
    primaryHover: '#0e7490',
    secondary: '#0284c7',
    accent: '#f59e0b',
    softLight: '#ecfeff',
    softDark: 'rgba(6, 182, 212, 0.22)',
    textLight: '#0e7490',
    textDark: '#67e8f9',
    borderLight: '#a5f3fc',
    borderDark: 'rgba(34, 211, 238, 0.35)',
    cardBgLight: 'linear-gradient(135deg, #ffffff 0%, #ecfeff 55%, #cffafe 100%)',
    cardBgDark: 'linear-gradient(135deg, #083344 0%, #0f172a 100%)',
  },
};

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(79, 70, 229, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getContrastTextForHex(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#ffffff';
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.62 ? '#0f172a' : '#ffffff';
}

export function applyThemeConfig(config: ThemeConfig): void {
  const root = document.documentElement;
  const isDark = config.mode === 'dark';

  if (isDark) {
    root.classList.add('dark');
    root.setAttribute('data-theme', 'dark');
    localStorage.setItem('theme', 'dark');
  } else {
    root.classList.remove('dark');
    root.setAttribute('data-theme', 'light');
    localStorage.setItem('theme', 'light');
  }

  root.setAttribute('data-color-theme', config.preset);

  const isCustom = config.preset === 'custom';
  const presetPalette = isCustom ? THEME_PRESETS.indigo : THEME_PRESETS[config.preset];

  const primary = isCustom ? config.customColors.primary : presetPalette.primary;
  const secondary = isCustom ? config.customColors.secondary : presetPalette.secondary;
  const accent = isCustom ? config.customColors.accent : presetPalette.accent;

  const soft = isDark
    ? isCustom
      ? hexToRgba(primary, 0.22)
      : presetPalette.softDark
    : isCustom
      ? hexToRgba(primary, 0.1)
      : presetPalette.softLight;

  const border = isDark
    ? isCustom
      ? hexToRgba(primary, 0.35)
      : presetPalette.borderDark
    : isCustom
      ? hexToRgba(primary, 0.28)
      : presetPalette.borderLight;

  const textAccent = isDark
    ? isCustom
      ? '#e2e8f0'
      : presetPalette.textDark
    : isCustom
      ? primary
      : presetPalette.textLight;

  root.style.setProperty('--theme-primary', primary);
  root.style.setProperty('--theme-primary-hover', isCustom ? primary : presetPalette.primaryHover);
  root.style.setProperty('--theme-primary-contrast', getContrastTextForHex(primary));
  root.style.setProperty('--theme-secondary', secondary);
  root.style.setProperty('--theme-accent', accent);
  root.style.setProperty('--theme-soft', soft);
  root.style.setProperty('--theme-border', border);
  root.style.setProperty('--theme-text-accent', textAccent);

  // Sinkronisasi variabel UI lama (Logo & Kartu UTBK Calling) agar mengikuti tema
  root.style.setProperty('--logo-bg', `linear-gradient(135deg, ${primary} 0%, ${secondary} 100%)`);
  root.style.setProperty('--logo-subtitle-color', textAccent);
  root.style.setProperty('--logo-border-color', border);
  root.style.setProperty('--logo-badge-shadow', `0 4px 14px ${hexToRgba(primary, isDark ? 0.45 : 0.25)}`);
  root.style.setProperty('--univ-logo-icon', textAccent);
  root.style.setProperty('--utbk-calling-badge-bg', soft);
  root.style.setProperty('--utbk-calling-badge-border', border);
  root.style.setProperty('--utbk-calling-badge-text', textAccent);
  root.style.setProperty('--utbk-countdown-label', textAccent);
  root.style.setProperty('--utbk-countdown-timer-border', border);
  root.style.setProperty('--utbk-alarm-face-border', primary);
  root.style.setProperty('--utbk-alarm-wave', accent);

  if (!isCustom) {
    root.style.setProperty(
      '--utbk-calling-card-bg',
      isDark ? presetPalette.cardBgDark : presetPalette.cardBgLight,
    );
    root.style.setProperty('--utbk-calling-card-border', border);
  } else {
    root.style.setProperty(
      '--utbk-calling-card-bg',
      isDark
        ? `linear-gradient(135deg, ${hexToRgba(primary, 0.28)} 0%, #0f172a 100%)`
        : `linear-gradient(135deg, #ffffff 0%, ${hexToRgba(primary, 0.08)} 100%)`,
    );
    root.style.setProperty('--utbk-calling-card-border', border);
  }

  // Update theme-color meta tag untuk PWA
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', isDark ? '#0f172a' : '#ffffff');
  }

  appEvents.emit('theme:changed', config);
}
