/**
 * Flat Design System for CheckTrip
 * 
 * Modern, clean aesthetic with:
 * - Solid colors without gradients
 * - Minimal to no shadows
 * - Bold, vibrant accent colors
 * - Clear visual hierarchy through color and spacing
 */

/**
 * Palette: Pêssego Luz #FFD1B5 | Coral Sombra #FA9F85 | Branco Quente #FFF7F2
 */
export const Colors = {
  light: {
    // Base – Branco Quente e superfícies em tons quentes
    background: '#FFF7F2',
    surface: '#FFFFFF',
    surfaceSecondary: '#FFD1B5',

    // Text
    text: '#2D2420',
    textSecondary: '#6B5B54',
    textMuted: '#9C8A82',

    // Primary palette – Coral Sombra / Pêssego Luz
    primary: '#FA9F85',
    primarySoft: '#FFD1B5',
    primaryDark: '#E88A6F',

    // Semantic
    success: '#198754',
    successSoft: '#D1E7DD',
    warning: '#C99700',
    warningSoft: '#FFF3CD',
    danger: '#C73E3E',
    dangerSoft: '#F8D7DA',
    info: '#0DCAF0',
    infoSoft: '#E8F8FC',

    // Borders – tons quentes suaves
    border: '#E8DAD4',
    borderLight: '#F0E8E4',

    // Interactive
    tint: '#FA9F85',
    icon: '#6B5B54',
    tabIconDefault: '#9C8A82',
    tabIconSelected: '#FA9F85',
    onPrimary: '#FFFFFF',
    overlay: 'rgba(0,0,0,0.5)',
    shadow: '#000000',
  },
  dark: {
    // Base – fundo escuro com nuance quente
    background: '#1A1512',
    surface: '#2D2420',
    surfaceSecondary: '#3D322C',

    // Text
    text: '#FFF7F2',
    textSecondary: '#C4B5AD',
    textMuted: '#9C8A82',

    // Primary palette – Coral para contraste no escuro
    primary: '#FA9F85',
    primarySoft: '#4D3028',
    primaryDark: '#FFB199',

    // Semantic
    success: '#20C997',
    successSoft: '#1A3D32',
    warning: '#FFCA2C',
    warningSoft: '#3D3A1A',
    danger: '#E35D6A',
    dangerSoft: '#3D1A1E',
    info: '#3DD5F3',
    infoSoft: '#1A3D3D',

    // Borders
    border: '#3D322C',
    borderLight: '#2D2420',

    // Interactive
    tint: '#FA9F85',
    icon: '#C4B5AD',
    tabIconDefault: '#9C8A82',
    tabIconSelected: '#FA9F85',
    onPrimary: '#FFFFFF',
    overlay: 'rgba(0,0,0,0.5)',
    shadow: '#000000',
  },
};

/**
 * Spacing scale (4px base)
 */
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  '3xl': 48,
  '4xl': 64,
} as const;

/**
 * Border radius
 */
export const BorderRadius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 24,
  full: 9999,
} as const;

/**
 * Typography
 */
export const Typography = {
  families: {
    regular: 'System',
    medium: 'System',
    semibold: 'System',
    bold: 'System',
  },
  sizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
  },
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
  lineHeights: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
} as const;

/**
 * Shadows - Minimal for flat design
 */
export const Shadows = {
  light: {
    none: {},
    sm: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 1,
    },
    md: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
      elevation: 2,
    },
  },
  dark: {
    none: {},
    sm: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.2,
      shadowRadius: 2,
      elevation: 1,
    },
    md: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
      elevation: 2,
    },
  },
};

/**
 * Animation durations
 */
export const Animation = {
  fast: 150,
  normal: 250,
  slow: 350,
} as const;

// Legacy exports for compatibility
export const fonts = Typography.families;
