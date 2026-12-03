"use client";

import { ArrowUp, Lock } from "lucide-react";
import Link from "next/link";
import { TechIcon } from "@/components/TechIcon";
import { DEFAULT_SITE_SETTINGS } from "@/lib/default-data";
import type {
  FooterSettings,
  NavItemConfig,
  ProfileDTO,
  SocialLinkDTO,
} from "@/types/portfolio";

interface FooterProps {
  profile: ProfileDTO;
  socialLinks: SocialLinkDTO[];
  navigation?: NavItemConfig[];
  footer?: FooterSettings;
}

export function Footer({
  profile,
  socialLinks,
  navigation = DEFAULT_SITE_SETTINGS.navigation,
  footer = DEFAULT_SITE_SETTINGS.footer,
}: FooterProps) {
  const year = new Date().getFullYear();

  const visibleNav = navigation
    .filter((item) => item.enabled)
    .sort((a, b) => a.order - b.order);

  const cleanInitials =
    (profile.initials || "CD").replace(/[<>/\s]/g, "").trim() || "CD";

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#080808]/90 text-white backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 shrink-0 items-center justify-center whitespace-nowrap rounded-xl border border-[var(--cms-accent)]/40 bg-[var(--cms-accent)]/15 px-3 font-mono text-sm font-extrabold tracking-tight text-[var(--cms-accent-light)] shadow-[0_0_20px_rgba(149,101,255,0.25)]">
                &lt;{cleanInitials}/&gt;
              </span>
              <div>
                <h3 className="text-lg font-bold tracking-tight text-white">
                  {profile.fullName}
                </h3>
                <p className="text-xs font-medium text-[var(--cms-accent-light)]">
                  {profile.title}
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-zinc-400">
              {footer.tagline || profile.shortBio}
            </p>
          </div>

          <div className="md:col-span-4">
            <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
              Quick Navigation
            </h4>
            <ul className="mt-4 grid grid-cols-2 gap-2.5 text-sm">
              {visibleNav.map((link) => (
                <li key={link.id}>
                  <Link
                    href={link.href}
                    className="text-zinc-300 transition-colors hover:text-[var(--cms-accent-light)]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
              Connect
            </h4>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {socialLinks.map((link) => {
                const isExternal = link.url.startsWith("http");
                return (
                  <a
                    key={link._id}
                    href={link.url}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                    aria-label={link.platform}
                    title={link.platform}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-zinc-300 transition-all hover:border-[var(--cms-accent)] hover:bg-[var(--cms-accent)] hover:text-white"
                  >
                    <TechIcon iconKey={link.iconKey} className="h-4 w-4" />
                  </a>
                );
              })}
            </div>

            {footer.showBackToTop && (
              <button
                type="button"
                onClick={scrollToTop}
                style={{ borderRadius: "var(--cms-btn-radius)" }}
                className="mt-6 inline-flex min-h-10 items-center gap-2 border border-white/15 bg-white/5 px-4 text-xs font-semibold text-zinc-200 transition-colors hover:border-[var(--cms-accent)] hover:text-white"
              >
                <ArrowUp className="h-3.5 w-3.5" />
                Back to top
              </button>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>
            &copy; {year} {footer.copyrightName || profile.fullName}. All rights reserved.
          </p>
          {footer.showAdminLink && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 text-zinc-400 transition-colors hover:text-[var(--cms-accent-light)]"
            >
              <Lock className="h-3.5 w-3.5" />
              Admin Dashboard
            </Link>
          )}
        </div>
      </div>
    </footer>
  );
}
