import {
  Award,
  BookOpen,
  BookOpenCheck,
  BrainCircuit,
  Code2,
  Compass,
  Cpu,
  Globe,
  GraduationCap,
  Landmark,
  Languages,
  Laptop,
  Layers,
  Lightbulb,
  Rocket,
  School,
  ScrollText,
  Sparkles,
  Target,
  Terminal,
  type LucideIcon,
} from "lucide-react";

export const ABOUT_CARD_ICON_OPTIONS = [
  { key: "graduation-cap", label: "Degree / University" },
  { key: "school", label: "School / College" },
  { key: "university", label: "Institute / Campus" },
  { key: "course", label: "Course / Academy" },
  { key: "languages", label: "Language Academy" },
  { key: "diploma", label: "Diploma / Programme" },
  { key: "book-open", label: "Book / Academics" },
  { key: "award", label: "Award / Honours" },
  { key: "brain-circuit", label: "AI & Machine Learning" },
  { key: "laptop", label: "Laptop / Computing" },
  { key: "cpu", label: "CPU / Engineering" },
  { key: "code", label: "Code / Development" },
  { key: "layers", label: "Layers / Full-Stack" },
  { key: "lightbulb", label: "Lightbulb / Research" },
  { key: "compass", label: "Compass / Direction" },
  { key: "target", label: "Target / Goals" },
  { key: "rocket", label: "Rocket / Launch" },
  { key: "terminal", label: "Terminal / CLI" },
  { key: "sparkles", label: "Sparkles / Innovation" },
  { key: "globe", label: "Globe / Online" },
] as const;

export type AboutCardIconKey = (typeof ABOUT_CARD_ICON_OPTIONS)[number]["key"];

const ABOUT_ICON_MAP: Record<string, LucideIcon> = {
  laptop: Laptop,
  "book-open": BookOpen,
  course: BookOpenCheck,
  lightbulb: Lightbulb,
  "brain-circuit": BrainCircuit,
  cpu: Cpu,
  "graduation-cap": GraduationCap,
  school: School,
  university: Landmark,
  languages: Languages,
  diploma: ScrollText,
  compass: Compass,
  code: Code2,
  layers: Layers,
  sparkles: Sparkles,
  target: Target,
  rocket: Rocket,
  terminal: Terminal,
  award: Award,
  globe: Globe,
};

/** Resolve a CMS-configured icon key for a card with a sensible default. */
export function resolveAboutCardIcon(
  iconKey?: string,
  fallback: AboutCardIconKey = "laptop"
): LucideIcon {
  const normalized = (iconKey || "").trim().toLowerCase();
  return ABOUT_ICON_MAP[normalized] || ABOUT_ICON_MAP[fallback] || Laptop;
}
