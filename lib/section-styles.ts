import type { AppearanceSettings, SectionLayoutConfig } from "@/types/portfolio";

export function resolveSectionSurface(sectionConfig?: SectionLayoutConfig) {
  const variant = sectionConfig?.styleVariant ?? "dark";
  const customBg = sectionConfig?.backgroundColor?.trim();

  if (customBg && /^#[0-9A-Fa-f]{6}$/.test(customBg)) {
    return { variant, surfaceStyle: { backgroundColor: customBg } };
  }

  const surfaceStyle =
    variant === "light"
      ? { backgroundColor: "rgba(255, 255, 255, 0.03)" }
      : variant === "subtle"
        ? { backgroundColor: "rgba(34, 34, 38, 0.72)" }
        : { backgroundColor: "transparent" };

  return { variant, surfaceStyle };
}

export function resolveGlassCardClass(appearance?: AppearanceSettings): string {
  const style = appearance?.cardStyle ?? "bordered";
  if (style === "elevated") {
    return "glass-card glass-card-hover shadow-2xl";
  }
  if (style === "flat") {
    return "bg-white/[0.03] border border-white/[0.06]";
  }
  return "glass-card glass-card-hover";
}
