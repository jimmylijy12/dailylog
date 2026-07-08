import { AccentId } from "./accent";

export interface ThemePreset {
  id: string;
  label: string;
  mode: "light" | "dark";
  accent: AccentId;
  /** Approximate swatch colors for the picker UI. */
  bg: string;
  dot: string;
}

/** One-click bundles of appearance mode + accent color. */
export const THEME_PRESETS: ThemePreset[] = [
  { id: "cream", label: "Cream", mode: "light", accent: "orange", bg: "#fdfcfa", dot: "#d9640f" },
  { id: "rose", label: "Rose", mode: "light", accent: "red", bg: "#fdfcfa", dot: "#dc4c3e" },
  { id: "forest", label: "Forest", mode: "light", accent: "green", bg: "#fdfcfa", dot: "#16a34a" },
  { id: "ocean", label: "Ocean", mode: "light", accent: "blue", bg: "#fdfcfa", dot: "#2563eb" },
  { id: "orchid", label: "Orchid", mode: "light", accent: "purple", bg: "#fdfcfa", dot: "#7c3aed" },
  { id: "ember", label: "Ember", mode: "dark", accent: "orange", bg: "#1f1e1c", dot: "#ef7d24" },
  { id: "midnight", label: "Midnight", mode: "dark", accent: "indigo", bg: "#1f1e1c", dot: "#8b85f3" },
  { id: "lagoon", label: "Lagoon", mode: "dark", accent: "teal", bg: "#1f1e1c", dot: "#37c2b3" },
];
