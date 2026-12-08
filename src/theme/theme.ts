const palette = {
  ink950: '#07080A',
  ink900: '#0B0D10',
  ink850: '#101317',
  ink800: '#14171C',
  ink700: '#1E232A',
  ink650: '#262C34',
  ink600: '#2E343D',
  ink500: '#4A525D',
  ink400: '#717A86',
  ink300: '#9AA3AE',
  ink200: '#C9CFD6',
  ink100: '#F2F4F7',
  yellow: '#FFC21A',
  yellowPressed: '#E0A912',
  amber: '#F2994A',
  blue: '#5B9BF0',
  green: '#3DDC84',
  red: '#FF6B6B',
};

export const colors = {
  background: palette.ink900,
  surface: palette.ink800,
  surfaceRaised: palette.ink700,
  surfaceOverlay: palette.ink650,
  scrim: 'rgba(11,13,16,0.8)',
  gridLine: 'rgba(242,244,247,0.15)',
  border: palette.ink600,
  borderStrong: palette.ink500,
  textPrimary: palette.ink100,
  textSecondary: palette.ink200,
  textMuted: palette.ink300,
  textDisabled: palette.ink400,
  action: palette.yellow,
  actionPressed: palette.yellowPressed,
  onAction: palette.ink900,
  accent: palette.yellow,
  accentText: palette.ink900,
  primary: palette.yellow,
  onPrimary: palette.ink900,
  text: palette.ink100,
  muted: palette.ink300,
  success: palette.green,
  warning: palette.amber,
  info: palette.blue,
  error: palette.red,
  danger: palette.red,
};

export const status = {
  submitted: palette.ink300,
  verified: palette.amber,
  in_progress: palette.blue,
  fixed: palette.green,
};

export const fonts = {
  latinMedium: 'SpaceGrotesk_500Medium',
  latinBold: 'SpaceGrotesk_700Bold',
  arabicSemi: 'Cairo_600SemiBold',
  arabicBold: 'Cairo_800ExtraBold',
  arabicBlack: 'Cairo_900Black',
};

export const spacing = { xs: 4, sm: 8, ms: 12, md: 16, lg: 24, xl: 32, xxl: 48, xxxl: 64 };

export const radius = { sm: 8, md: 16, control: 16, lg: 24, card: 24, pill: 999 };

export const size = { xs: 12, sm: 14, md: 16, lg: 20, xl: 25, xxl: 31, display: 39, hero: 49 };

export const font = {
  regular: fonts.latinMedium,
  semi: fonts.latinBold,
  bold: fonts.latinBold,
  caption: size.xs,
  small: size.sm,
  body: size.md,
  heading: size.lg,
  subtitle: size.xl,
  title: size.xxl,
  big: size.hero,
};

export const lineHeight = {
  caption: 16,
  small: 20,
  body: 24,
  heading: 26,
  title: 36,
  big: 54,
};

export const touch = { min: 44, comfortable: 52 };

export const motion = { fast: 150, base: 200, slow: 300 };

export const textStyles = {
  display: { fontFamily: fonts.latinBold, fontSize: size.display, lineHeight: 44, color: colors.textPrimary },
  title: { fontFamily: fonts.latinBold, fontSize: font.title, lineHeight: lineHeight.title, color: colors.textPrimary },
  heading: { fontFamily: fonts.latinBold, fontSize: font.heading, lineHeight: lineHeight.heading, color: colors.textPrimary },
  body: { fontFamily: fonts.latinMedium, fontSize: font.body, lineHeight: lineHeight.body, color: colors.textSecondary },
  muted: { fontFamily: fonts.latinMedium, fontSize: font.small, lineHeight: lineHeight.small, color: colors.textMuted },
  label: {
    fontFamily: fonts.latinMedium,
    fontSize: size.xs,
    lineHeight: lineHeight.caption,
    letterSpacing: 1.6,
    textTransform: 'uppercase' as const,
    color: colors.textMuted,
  },
  button: { fontFamily: fonts.latinBold, fontSize: font.body, color: colors.onAction },
  number: { fontFamily: fonts.latinBold, fontSize: font.big, lineHeight: lineHeight.big, color: colors.textPrimary },
  arabicTitle: { fontFamily: fonts.arabicBlack, fontSize: font.title, color: colors.textPrimary },
  arabicBody: { fontFamily: fonts.arabicSemi, fontSize: font.body, color: colors.textSecondary },
};
