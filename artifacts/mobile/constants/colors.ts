// Souvenir Design System — Brand Color Palette
export const SouvenirColors = {
  blue: {
    primary: "#1A5FA8",
    deep:    "#0B3566",
    light:   "#5B9FD8",
    surface: "#E8F1FA",
    muted:   "#DDE3F0",
  },
  yellow: {
    primary: "#F5C800",
    deep:    "#C9A000",
    surface: "#FEF3B0",
  },
  green: {
    primary: "#2D9E5F",
    deep:    "#1A6B3E",
    surface: "#D4F5E4",
  },
  black: {
    pure:    "#0F1923",
    surface: "#1A2A3A",
    card:    "#243347",
    muted:   "#2E4259",
  },
  white: {
    pure:    "#FFFFFF",
    off:     "#F5F7FA",
    surface: "#EEF2F8",
    muted:   "#DDE3F0",
  },
  error:   "#E53E3E",
  warning: "#F5C800",
  success: "#2D9E5F",
  info:    "#1A5FA8",
};

const colors = {
  light: {
    // Backgrounds
    background:         SouvenirColors.white.off,    // #F5F7FA
    surface:            SouvenirColors.white.surface, // #EEF2F8
    card:               SouvenirColors.white.pure,   // #FFFFFF

    // Text
    foreground:         SouvenirColors.black.pure,   // #0F1923
    mutedForeground:    "#4A6580",

    // Brand
    primary:            SouvenirColors.blue.primary, // #1A5FA8
    primaryForeground:  "#FFFFFF",
    accent:             SouvenirColors.yellow.primary,// #F5C800
    accentForeground:   SouvenirColors.black.pure,   // dark text on yellow
    secondary:          SouvenirColors.green.primary, // #2D9E5F
    secondaryForeground:"#FFFFFF",

    // Header & Nav
    headerBg:           SouvenirColors.blue.primary, // #1A5FA8
    headerText:         "#FFFFFF",
    navbarBg:           SouvenirColors.white.pure,
    navbarActive:       SouvenirColors.blue.primary,
    navbarInactive:     "#AABBD0",

    // UI
    muted:              SouvenirColors.white.surface,  // #EEF2F8
    border:             SouvenirColors.white.muted,    // #DDE3F0
    input:              SouvenirColors.white.muted,
    overlay:            "rgba(15,25,35,0.5)",

    // Semantic
    success:            SouvenirColors.green.primary,
    successSurface:     SouvenirColors.green.surface,
    error:              SouvenirColors.error,
    errorSurface:       "#FEE2E2",
    warning:            SouvenirColors.yellow.primary,
    warningSurface:     SouvenirColors.yellow.surface,

    // Status badges (open/closed/featured)
    badgeOpen:   { bg: SouvenirColors.green.surface, text: SouvenirColors.green.deep },
    badgeClosed: { bg: "#FEE2E2", text: "#B91C1C" },
    badgeFeatured: { bg: SouvenirColors.yellow.surface, text: "#854D0E" },

    // Tint (for tab icon active)
    tint: SouvenirColors.blue.primary,
    text: SouvenirColors.black.pure,
  },

  dark: {
    // Backgrounds
    background:         SouvenirColors.black.pure,    // #0F1923
    surface:            SouvenirColors.black.surface, // #1A2A3A
    card:               SouvenirColors.black.card,    // #243347

    // Text
    foreground:         "#E8F1FA",
    mutedForeground:    "#8AABCC",

    // Brand
    primary:            SouvenirColors.blue.light,    // #5B9FD8 (lighter in dark)
    primaryForeground:  "#FFFFFF",
    accent:             SouvenirColors.yellow.primary, // #F5C800 (yellow active in dark)
    accentForeground:   SouvenirColors.black.pure,
    secondary:          "#4ADE80",
    secondaryForeground:"#0F1923",

    // Header & Nav
    headerBg:           SouvenirColors.blue.deep,     // #0B3566
    headerText:         "#FFFFFF",
    navbarBg:           SouvenirColors.black.surface,
    navbarActive:       SouvenirColors.yellow.primary, // yellow active in dark
    navbarInactive:     "#4A7098",

    // UI
    muted:              SouvenirColors.black.muted,   // #2E4259
    border:             SouvenirColors.black.muted,
    input:              SouvenirColors.black.muted,
    overlay:            "rgba(0,0,0,0.7)",

    // Semantic
    success:            "#4ADE80",
    successSurface:     "#14532D",
    error:              "#FC8181",
    errorSurface:       "#7F1D1D",
    warning:            SouvenirColors.yellow.primary,
    warningSurface:     "#422006",

    // Status badges
    badgeOpen:   { bg: "#14532D", text: "#86EFAC" },
    badgeClosed: { bg: "#7F1D1D", text: "#FCA5A5" },
    badgeFeatured: { bg: "#422006", text: "#FDE047" },

    // Tint
    tint: SouvenirColors.blue.light,
    text: "#E8F1FA",
  },

  radius: 16,
};

export default colors;
