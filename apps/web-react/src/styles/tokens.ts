// Design tokens — BTP Pilote
// Android-first, terrain conditions, high contrast

export const colors = {
  accent:      '#EA580C', // Safety orange
  accentLight: '#FED7AA',
  accentDark:  '#C2410C',
  gray:        '#64748B',
  grayLight:   '#F1F5F9',
  grayDark:    '#334155',
  bg:          '#F8FAFC',
  surface:     '#FFFFFF',
  border:      '#E2E8F0',
  text:        '#0F172A',
  textMuted:   '#64748B',
  success:     '#16A34A',
  warning:     '#D97706',
  danger:      '#DC2626',
  info:        '#2563EB',

  // Sync states
  synced:    '#16A34A',
  pending:   '#D97706',
  uploading: '#2563EB',
  failed:    '#DC2626',
  offline:   '#6B7280',
};

export const spacing = {
  xs:  4,
  sm:  8,
  md:  16,
  lg:  24,
  xl:  32,
  xxl: 48,
};

export const radius = {
  sm: 6,
  md: 12,
  lg: 16,
  full: 9999,
};

// Touch targets — min 48x48dp (Android Material Design)
export const touch = {
  minHeight: 56,
  minTarget: 48,
};

export const typography = {
  fontTitle: "'Barlow Condensed', sans-serif",
  fontBody:  "'Noto Sans', sans-serif",
  sizeXS:    12,
  sizeSM:    14,
  sizeMD:    16,
  sizeLG:    20,
  sizeXL:    24,
  sizeXXL:   32,
};
