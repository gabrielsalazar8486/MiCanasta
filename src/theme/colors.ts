export interface ThemeColors {
  // Primary palette
  emerald: string;
  emeraldLight: string;
  emeraldDark: string;
  teal: string;
  tealLight: string;
  sky: string;
  skyLight: string;

  // Backgrounds
  bgPrimary: string;
  bgSecondary: string;
  bgCard: string;
  bgInput: string;
  bgChip: string;

  // Text
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textLight: string;
  textWhite: string;

  // Accents
  bestPrice: string;
  usdGreen: string;
  danger: string;
  dangerBg: string;
  warning: string;
  warningBg: string;
  success: string;
  successBg: string;
  textOnPrimary: string;

  // Borders & shadows
  border: string;
  borderInput: string;
  shadow: string;

  // Header
  headerBg: string;
  headerText: string;

  // FAB
  fabBg: string;
  fabText: string;

  // Chip
  chipActiveBg: string;
  chipActiveText: string;
  chipBg: string;
  chipText: string;

  // Landing
  heroBg: string;
  heroText: string;
  heroSubtext: string;
  heroGlow: string;
}

export const LightTheme: ThemeColors = {
  emerald: '#059669',
  emeraldLight: '#10B981',
  emeraldDark: '#047857',
  teal: '#0D9488',
  tealLight: '#14B8A6',
  sky: '#0284C7',
  skyLight: '#0EA5E9',

  bgPrimary: '#F0FDF4',
  bgSecondary: '#ECFDF5',
  bgCard: '#FFFFFF',
  bgInput: '#F8FAFB',
  bgChip: '#E0F2F1',

  textPrimary: '#064E3B',
  textSecondary: '#047857',
  textMuted: '#6B7280',
  textLight: '#9CA3AF',
  textWhite: '#FFFFFF',

  bestPrice: '#059669',
  usdGreen: '#10B981',
  danger: '#EF4444',
  dangerBg: '#FEF2F2',
  warning: '#F59E0B',
  warningBg: '#FFFBEB',
  success: '#059669',
  successBg: '#ECFDF5',
  textOnPrimary: '#FFFFFF',

  border: '#D1FAE5',
  borderInput: '#A7F3D0',
  shadow: '#064E3B',

  headerBg: '#059669',
  headerText: '#FFFFFF',

  fabBg: '#0D9488',
  fabText: '#FFFFFF',

  chipActiveBg: '#059669',
  chipActiveText: '#FFFFFF',
  chipBg: '#E0F2F1',
  chipText: '#0D9488',

  heroBg: '#059669',
  heroText: '#FFFFFF',
  heroSubtext: 'rgba(255,255,255,0.8)',
  heroGlow: 'rgba(16,185,129,0.3)',
};

export const DarkTheme: ThemeColors = {
  emerald: '#10B981',
  emeraldLight: '#34D399',
  emeraldDark: '#059669',
  teal: '#14B8A6',
  tealLight: '#2DD4BF',
  sky: '#38BDF8',
  skyLight: '#7DD3FC',

  bgPrimary: '#0F172A',
  bgSecondary: '#1E293B',
  bgCard: '#1E293B',
  bgInput: '#0F172A',
  bgChip: '#334155',

  textPrimary: '#F1F5F9',
  textSecondary: '#34D399',
  textMuted: '#94A3B8',
  textLight: '#64748B',
  textWhite: '#FFFFFF',

  bestPrice: '#10B981',
  usdGreen: '#34D399',
  danger: '#F87171',
  dangerBg: '#3B1A1A',
  warning: '#FBBF24',
  warningBg: '#422006',
  success: '#10B981',
  successBg: '#064E3B',
  textOnPrimary: '#0F172A',

  border: '#334155',
  borderInput: '#475569',
  shadow: '#000000',

  headerBg: '#1E293B',
  headerText: '#F1F5F9',

  fabBg: '#10B981',
  fabText: '#0F172A',

  chipActiveBg: '#10B981',
  chipActiveText: '#0F172A',
  chipBg: '#334155',
  chipText: '#5EEAD4',

  heroBg: '#1E293B',
  heroText: '#F1F5F9',
  heroSubtext: 'rgba(148,163,184,0.9)',
  heroGlow: 'rgba(16,185,129,0.15)',
};
