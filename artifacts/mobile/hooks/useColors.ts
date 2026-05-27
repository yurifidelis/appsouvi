import { useTheme } from "@/context/ThemeContext";

/**
 * Returns the active Souvenir design tokens for the current theme mode.
 * Reads from ThemeContext (light / dark / system).
 */
export function useColors() {
  const { theme } = useTheme();
  return theme;
}
