import {
  BookOpen,
  BrainCircuit,
  Code2,
  Compass,
  Cpu,
  GraduationCap,
  Laptop,
  Layers,
  Lightbulb,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export const ABOUT_CARD_ICON_OPTIONS = [
  { key: "laptop", label: "Laptop (Focus / Systems)" },
  { key: "book-open", label: "Book Open (Academics)" },
  { key: "lightbulb", label: "Lightbulb (Philosophy)" },
  { key: "brain-circuit", label: "Brain Circuit (AI & ML)" },
  { key: "cpu", label: "CPU (Architecture)" },
  { key: "graduation-cap", label: "Graduation Cap (Degree)" },
  { key: "compass", label: "Compass (Direction)" },
  { key: "code", label: "Code (Engineering)" },
  { key: "layers", label: "Layers (Stack)" },
  { key: "sparkles", label: "Sparkles (Innovation)" },
] as const;

export type AboutCardIconKey = (typeof ABOUT_CARD_ICON_OPTIONS)[number]["key"];

const ABOUT_ICON_MAP: Record<string, LucideIcon> = {
  laptop: Laptop,
  "book-open": BookOpen,
  lightbulb: Lightbulb,
  "brain-circuit": BrainCircuit,
  cpu: Cpu,
  "graduation-cap": GraduationCap,
  compass: Compass,
  code: Code2,
  layers: Layers,
  sparkles: Sparkles,
};

/** Resolve a CMS-configured icon key for an About Me card with a sensible default. */
export function resolveAboutCardIcon(
  iconKey?: string,
  fallback: AboutCardIconKey = "laptop"
): LucideIcon {
  const normalized = (iconKey || "").trim().toLowerCase();
  return ABOUT_ICON_MAP[normalized] || ABOUT_ICON_MAP[fallback] || Laptop;
}
