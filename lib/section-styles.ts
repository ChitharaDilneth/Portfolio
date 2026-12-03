import type { CSSProperties } from "react";
import type { AppearanceSettings, SectionLayoutConfig } from "@/types/portfolio";

export function resolveSectionSurface(sectionConfig?: SectionLayoutConfig) {
  const variant = sectionConfig?.styleVariant ?? "dark";
  const customBg = sectionConfig?.backgroundColor?.trim();
  const gradient = sectionConfig?.backgroundGradient?.trim();
  const bgImage = sectionConfig?.backgroundImageUrl?.trim();

  const surfaceStyle: CSSProperties & Record<string, string | number | undefined> = {};

  if (customBg && /^#[0-9A-Fa-f]{6}$/.test(customBg)) {
    surfaceStyle.backgroundColor = customBg;
  } else {
    surfaceStyle.backgroundColor =
      variant === "light"
        ? "rgba(255, 255, 255, 0.03)"
        : variant === "subtle"
          ? "rgba(34, 34, 38, 0.72)"
          : "transparent";
  }

  const customAccent = sectionConfig?.accentColor?.trim();
  if (customAccent && /^#[0-9A-Fa-f]{6}$/.test(customAccent)) {
    surfaceStyle["--cms-accent"] = customAccent;
  }

  if (bgImage) {
    const safeUrl = bgImage.replace(/["'()<>]/g, "");
    const overlayAlpha =
      typeof sectionConfig?.overlayOpacity === "number"
        ? Math.max(0, Math.min(1, sectionConfig.overlayOpacity / 100))
        : 0;
    const overlayHex = sectionConfig?.overlayColor?.trim();
    if (overlayAlpha > 0 && overlayHex && /^#[0-9A-Fa-f]{6}$/.test(overlayHex)) {
      const r = parseInt(overlayHex.slice(1, 3), 16);
      const g = parseInt(overlayHex.slice(3, 5), 16);
      const b = parseInt(overlayHex.slice(5, 7), 16);
      surfaceStyle.backgroundImage = `linear-gradient(rgba(${r},${g},${b},${overlayAlpha}), rgba(${r},${g},${b},${overlayAlpha})), url("${safeUrl}")`;
    } else {
      surfaceStyle.backgroundImage = `url("${safeUrl}")`;
    }
    surfaceStyle.backgroundPosition = sectionConfig?.backgroundPosition || "center center";
    surfaceStyle.backgroundSize = sectionConfig?.backgroundSize || "cover";
    surfaceStyle.backgroundRepeat = sectionConfig?.backgroundRepeat || "no-repeat";
  } else if (gradient) {
    surfaceStyle.backgroundImage = gradient.replace(/[{};<>]/g, "");
  }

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
