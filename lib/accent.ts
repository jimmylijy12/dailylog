export const ACCENTS = [
  { id: "orange", label: "Orange", swatch: "#d9640f" },
  { id: "red", label: "Red", swatch: "#dc4c3e" },
  { id: "amber", label: "Amber", swatch: "#d69e2e" },
  { id: "green", label: "Green", swatch: "#16a34a" },
  { id: "teal", label: "Teal", swatch: "#0d9488" },
  { id: "blue", label: "Blue", swatch: "#2563eb" },
  { id: "indigo", label: "Indigo", swatch: "#4f46e5" },
  { id: "purple", label: "Purple", swatch: "#7c3aed" },
  { id: "pink", label: "Pink", swatch: "#db4a83" },
] as const;

export type AccentId = (typeof ACCENTS)[number]["id"];

export const ACCENT_STORAGE_KEY = "journal-app-accent";
