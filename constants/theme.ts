export const Colors = {
  primary: '#0A2463',
  primaryLight: '#1A3A7E',
  accent: '#3E92CC',
  accentLight: '#5AAEE0',

  safe: '#2DC653',
  safeLight: '#D4F5DF',
  safeDark: '#1A9A3A',

  danger: '#E63946',
  dangerLight: '#FCE0E2',
  dangerDark: '#B02030',

  sos: '#FF4D00',
  sosLight: '#FFF0EB',

  warning: '#F4A261',
  warningLight: '#FEF0E3',

  background: '#F0F4F8',
  surface: '#FFFFFF',
  surfaceElevated: '#FAFBFC',

  text: '#0D1B2A',
  textSecondary: '#4A5568',
  textMuted: '#8A9BB0',
  textInverse: '#FFFFFF',

  border: '#E2E8F0',
  borderLight: '#EDF2F7',

  overlay: 'rgba(10, 36, 99, 0.6)',
  overlayLight: 'rgba(10, 36, 99, 0.08)',

  mapBackground: '#E8F0FE',
  cardShadow: 'rgba(10, 36, 99, 0.12)',
};

export const Typography = {
  displayLarge: { fontSize: 32, fontWeight: '700' as const, lineHeight: 40 },
  displayMedium: { fontSize: 28, fontWeight: '700' as const, lineHeight: 36 },
  headlineLarge: { fontSize: 24, fontWeight: '700' as const, lineHeight: 32 },
  headlineMedium: { fontSize: 20, fontWeight: '600' as const, lineHeight: 28 },
  headlineSmall: { fontSize: 18, fontWeight: '600' as const, lineHeight: 26 },
  titleLarge: { fontSize: 16, fontWeight: '600' as const, lineHeight: 24 },
  titleMedium: { fontSize: 14, fontWeight: '600' as const, lineHeight: 20 },
  bodyLarge: { fontSize: 16, fontWeight: '400' as const, lineHeight: 24 },
  bodyMedium: { fontSize: 14, fontWeight: '400' as const, lineHeight: 21 },
  bodySmall: { fontSize: 12, fontWeight: '400' as const, lineHeight: 18 },
  labelLarge: { fontSize: 14, fontWeight: '600' as const, lineHeight: 20 },
  labelMedium: { fontSize: 12, fontWeight: '500' as const, lineHeight: 16 },
  labelSmall: { fontSize: 11, fontWeight: '500' as const, lineHeight: 16 },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  full: 999,
};

export const Shadow = {
  sm: {
    shadowColor: Colors.cardShadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: Colors.cardShadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: Colors.cardShadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 16,
    elevation: 8,
  },
};
