import { Wrench } from "lucide-react";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { GalaxyBackground } from "@/components/GalaxyBackground";
import { LivePortfolioSync } from "@/components/LivePortfolioSync";
import { Navbar } from "@/components/Navbar";
import { DEFAULT_SITE_SETTINGS } from "@/lib/default-data";
import { buildCustomThemeCss } from "@/lib/theme-css";
import type { ProfileDTO, SiteSettingsDTO, SocialLinkDTO } from "@/types/portfolio";

interface PortfolioShellProps {
  profile: ProfileDTO;
  socialLinks: SocialLinkDTO[];
  settings?: SiteSettingsDTO;
  isPreviewMode?: boolean;
  syncToken?: string;
  children: ReactNode;
}

const FONT_VAR_MAP: Record<string, string> = {
  "plus-jakarta": "var(--font-plus-jakarta)",
  inter: "var(--font-inter)",
  "space-grotesk": "var(--font-space-grotesk)",
  "dm-sans": "var(--font-dm-sans)",
};

const MONO_VAR_MAP: Record<string, string> = {
  "jetbrains-mono": "var(--font-jetbrains-mono)",
  "fira-code": "var(--font-fira-code)",
};

const RADIUS_MAP: Record<string, string> = {
  pill: "9999px",
  rounded: "0.75rem",
  sharp: "0.25rem",
};

const SPACING_MAP: Record<string, string> = {
  compact: "3.75rem",
  comfortable: "5.5rem",
  spacious: "7rem",
};

export function PortfolioShell({
  profile,
  socialLinks,
  settings = DEFAULT_SITE_SETTINGS,
  isPreviewMode = false,
  syncToken,
  children,
}: PortfolioShellProps) {
  const { appearance, navigation, seo, footer, visibility } = settings;

  const customRadius =
    typeof appearance.buttonOptions?.borderRadiusPx === "number"
      ? `${appearance.buttonOptions.borderRadiusPx}px`
      : RADIUS_MAP[appearance.buttonStyle] || "9999px";

  const cssVars = {
    "--cms-primary": appearance.primaryColor || "#000000",
    "--cms-secondary": appearance.secondaryColor || "#ECECEC",
    "--cms-surface": appearance.surfaceColor || "#111111",
    "--cms-dark-elevated": appearance.darkElevatedColor || "#222226",
    "--cms-accent": appearance.accentColor || "#3F3F46",
    "--cms-accent-light": appearance.accentLightColor || "#E4E4E7",
    "--cms-font-sans": FONT_VAR_MAP[appearance.fontFamily] || "var(--font-plus-jakarta)",
    "--cms-font-mono": MONO_VAR_MAP[appearance.monoFont] || "var(--font-jetbrains-mono)",
    "--cms-btn-radius": customRadius,
    "--cms-section-py": SPACING_MAP[appearance.sectionSpacing] || "5.5rem",
    fontFamily: FONT_VAR_MAP[appearance.fontFamily] || "var(--font-plus-jakarta)",
  } as CSSProperties;

  const customThemeCss = buildCustomThemeCss(settings);
  const isUnavailable = !visibility.siteVisible || visibility.maintenanceMode;

  if (isUnavailable && !isPreviewMode) {
    return (
      <div
        style={cssVars}
        className="cms-shell-root relative flex min-h-screen flex-col items-center justify-center bg-[#080808] px-6 text-center text-white"
      >
        <GalaxyBackground />
      {!isPreviewMode && <LivePortfolioSync initialSyncToken={syncToken} />}
        <div className="glass-card relative z-10 max-w-md rounded-3xl p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--cms-accent)]/20 text-[var(--cms-accent-light)]">
            <Wrench className="h-7 w-7" />
          </div>
          <h1 className="mt-6 text-2xl font-extrabold tracking-tight sm:text-3xl">
            {visibility.siteVisible
              ? visibility.maintenanceTitle
              : "Portfolio Currently Private"}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400">
            {visibility.siteVisible
              ? visibility.maintenanceMessage
              : "This portfolio is currently set to private by its administrator."}
          </p>
          <Link
            href="/admin"
            className="mt-7 inline-flex h-10 items-center rounded-full border border-white/15 bg-white/5 px-5 text-xs font-semibold text-zinc-200 transition-colors hover:border-[var(--cms-accent)] hover:text-white"
          >
            Administrator Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      style={cssVars}
      className="cms-shell-root relative flex min-h-screen flex-col bg-[#080808] text-white"
    >
      {customThemeCss && (
        <style id="cms-dynamic-theme">{customThemeCss}</style>
      )}
      <div
        aria-hidden="true"
        className="cms-shell-overlay pointer-events-none fixed inset-0 z-[1]"
      />

      <GalaxyBackground />
      {!isPreviewMode && <LivePortfolioSync initialSyncToken={syncToken} />}

      {isPreviewMode && (
        <div className="sticky top-0 z-[60] flex items-center justify-between gap-4 border-b border-white/15 bg-[var(--cms-accent)] px-4 py-2 text-xs font-semibold text-white">
          <span>
            CMS Preview Mode — Viewing draft or historical snapshot before publishing
          </span>
          <Link
            href="/admin"
            className="rounded-full bg-black/30 px-3 py-1 text-[11px] hover:bg-black/50"
          >
            Back to Admin
          </Link>
        </div>
      )}

      <Navbar
        initials={profile.initials}
        fullName={profile.fullName}
        logoUrl={seo.logoUrl}
        cvUrl={profile.cvUrl}
        navigation={navigation}
      />

      <main className="relative z-10 flex-1">{children}</main>

      <Footer
        profile={profile}
        socialLinks={socialLinks}
        navigation={navigation}
        footer={footer}
      />
    </div>
  );
}
