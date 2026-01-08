// Premium Fintech Color System for TruePayID
export const colors = {
  // Primary Brand Colors - Modern Blue Gradient
  primary: {
    50: '#eff6ff',
    100: '#dbeafe',
    200: '#bfdbfe',
    300: '#93c5fd',
    400: '#60a5fa',
    500: '#3b82f6',  // Main brand
    600: '#2563eb',
    700: '#1d4ed8',
    800: '#1e40af',
    900: '#1e3a8a'
  },

  // Accent - Electric Cyan for highlights
  accent: {
    50: '#ecfeff',
    100: '#cffafe',
    200: '#a5f3fc',
    300: '#67e8f9',
    400: '#22d3ee',
    500: '#06b6d4',
    600: '#0891b2',
    700: '#0e7490',
    800: '#155e75',
    900: '#164e63'
  },

  // Success - Green for positive actions
  success: {
    50: '#f0fdf4',
    100: '#dcfce7',
    200: '#bbf7d0',
    300: '#86efac',
    400: '#4ade80',
    500: '#22c55e',
    600: '#16a34a',
    700: '#15803d',
    800: '#166534',
    900: '#14532d'
  },

  // Warning - Amber for caution
  warning: {
    50: '#fffbeb',
    100: '#fef3c7',
    200: '#fde68a',
    300: '#fcd34d',
    400: '#fbbf24',
    500: '#f59e0b',
    600: '#d97706',
    700: '#b45309',
    800: '#92400e',
    900: '#78350f'
  },

  // Danger - Red for alerts
  danger: {
    50: '#fef2f2',
    100: '#fee2e2',
    200: '#fecaca',
    300: '#fca5a5',
    400: '#f87171',
    500: '#ef4444',
    600: '#dc2626',
    700: '#b91c1c',
    800: '#991b1b',
    900: '#7f1d1d'
  },

  // Risk Assessment Colors
  risk: {
    safe: '#10b981',      // Green
    low: '#22c55e',       // Light green
    medium: '#f59e0b',    // Amber
    high: '#f97316',      // Orange
    critical: '#ef4444',  // Red
    unknown: '#6b7280'    // Gray
  },

  // Trust Score Colors
  trust: {
    excellent: '#10b981',  // 80-100
    good: '#22c55e',       // 60-79
    fair: '#f59e0b',       // 40-59
    poor: '#f97316',       // 20-39
    bad: '#ef4444'         // 0-19
  },

  // Neutrals - Gray scale
  gray: {
    50: '#f9fafb',
    100: '#f3f4f6',
    200: '#e5e7eb',
    300: '#d1d5db',
    400: '#9ca3af',
    500: '#6b7280',
    600: '#4b5563',
    700: '#374151',
    800: '#1f2937',
    900: '#111827',
    950: '#030712'
  },

  // Dark Mode Theme
  dark: {
    bg: {
      primary: '#0f172a',    // Main background
      secondary: '#1e293b',  // Cards
      tertiary: '#334155'    // Elevated elements
    },
    border: {
      subtle: '#1e293b',
      default: '#334155',
      strong: '#475569'
    },
    text: {
      primary: '#f1f5f9',
      secondary: '#cbd5e1',
      tertiary: '#94a3b8',
      muted: '#64748b'
    }
  },

  // Light Mode Theme
  light: {
    bg: {
      primary: '#ffffff',
      secondary: '#f8fafc',
      tertiary: '#f1f5f9'
    },
    border: {
      subtle: '#f1f5f9',
      default: '#e2e8f0',
      strong: '#cbd5e1'
    },
    text: {
      primary: '#0f172a',
      secondary: '#334155',
      tertiary: '#64748b',
      muted: '#94a3b8'
    }
  }
};

// Helper Functions
export const getRiskColor = (level) => {
  const levelLower = (level || '').toLowerCase();
  return colors.risk[levelLower] || colors.gray['500'];
};

export const getTrustColor = (score) => {
  if (score >= 80) return colors.trust.excellent;
  if (score >= 60) return colors.trust.good;
  if (score >= 40) return colors.trust.fair;
  if (score >= 20) return colors.trust.poor;
  return colors.trust.bad;
};

export const getThemeColors = (isDark) => {
  return isDark ? colors.dark : colors.light;
};

// Gradient presets
export const gradients = {
  primary: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
  accent: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
  success: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
  danger: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
  warning: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
  hero: 'linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%)'
};

// Shadow system
export const shadows = {
  sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  default: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)',
  xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
  '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
  inner: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.05)'
};
