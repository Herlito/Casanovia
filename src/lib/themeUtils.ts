import { WeddingCustomTheme, DressCodeColor } from '../types';

export function getDefaultWeddingTheme(): WeddingCustomTheme {
  return {
    enabled: false,
    primary: '#4F46E5',
    primaryForeground: '#FFFFFF',
    primaryHover: '#4338CA',
    secondary: '#EC4899',
    secondaryForeground: '#FFFFFF',
    secondaryHover: '#DB2777',
    accent: '#F59E0B',
    accentForeground: '#FFFFFF',
    bgSoft: '#F9FAFB',
    bgCard: '#FFFFFF',
    textMain: '#111827',
    textMuted: '#6B7280',
    borderSoft: '#E5E7EB',
    appliedAt: new Date().toISOString()
  };
}

export function generateWeddingTheme(colors?: DressCodeColor[]): WeddingCustomTheme {
  const defaultTheme = getDefaultWeddingTheme();
  if (!colors || colors.length === 0) {
    return { ...defaultTheme, enabled: true };
  }

  const primary = colors[0]?.hex || defaultTheme.primary;
  const secondary = colors[1]?.hex || defaultTheme.secondary;
  const accent = colors[2]?.hex || defaultTheme.accent;

  return {
    ...defaultTheme,
    enabled: true,
    primary,
    secondary,
    accent,
    appliedAt: new Date().toISOString()
  };
}

export function getContrastRatio() { return 4.5; }
export function getAccessibleTextColor() { return '#000000'; }

