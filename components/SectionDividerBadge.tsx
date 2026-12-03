import {
  Award,
  Briefcase,
  Code2,
  Cpu,
  GraduationCap,
  Mail,
  Sparkles,
  User,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import type { SectionKey } from "@/types/portfolio";

interface SectionDividerBadgeProps {
  sectionKey: SectionKey;
  featureName: string;
  backgroundColor?: string;
  isAfterHero?: boolean;
}

const SECTION_ICON_MAP: Record<SectionKey, LucideIcon> = {
  hero: Sparkles,
  about: User,
  education: GraduationCap,
  skills: Cpu,
  projects: Code2,
  certificates: Award,
  experience: Briefcase,
  contact: Mail,
};

/**
 * Shared atmospheric purple orbital glow backdrop accents used on light section wraps.
 */
export function SectionPurpleBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Top-left subtle translucent purple arc + ambient haze */}
      <div className=" -left-24 -top-24 absolute h-64 w-64 rounded-full bg-[#C4B5FD]/25 blur-3xl" />
      <div className=" -bottom-24 -right-24 absolute h-64 w-64 rounded-full bg-[#A78BFA]/20 blur-3xl" />
    </div>
  );
}

/**
 * Renders the visual section-break divider between consecutive portfolio sections:
 * curved top-left & bottom-right purple glows on the light backdrop, tapering hairline,
 * glowing dot nodes, and a frosted glass feature pill naming & linking to the next section.
 */
export function SectionDividerBadge({
  sectionKey,
  featureName,
  backgroundColor = "#F5F6F7",
  isAfterHero = false,
}: SectionDividerBadgeProps) {
  const Icon = SECTION_ICON_MAP[sectionKey] || Code2;

  return (
    <div
      style={{ backgroundColor }}
      className={`relative z-20 overflow-hidden ${
        isAfterHero
          ? "-mb-11 pt-10 pb-8 sm:-mb-12 sm:pt-12 sm:pb-9"
          : "-my-11 py-10 sm:-my-12 sm:py-11"
      }`}
    >
      {/* Ambient Curved Purple Edge Orbs Matching Reference Break Effect */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* Top-left curved purple ring & bloom */}
        <div className="absolute -left-20 -top-28 h-52 w-64 rounded-full border border-white/75 bg-[radial-gradient(circle_at_70%_70%,rgba(168,85,247,0.22),rgba(196,181,253,0.1)_48%,transparent_75%)] shadow-[0_0_40px_rgba(167,139,250,0.25)] blur-[1px]" />
        {/* Bottom-right curved purple ring & bloom */}
        <div className="absolute -bottom-28 -right-20 h-52 w-64 rounded-full border border-white/75 bg-[radial-gradient(circle_at_30%_30%,rgba(168,85,247,0.22),rgba(196,181,253,0.1)_48%,transparent_75%)] shadow-[0_0_40px_rgba(167,139,250,0.25)] blur-[1px]" />
        {/* Center soft lavender atmospheric aura behind button */}
        <div className="absolute left-1/2 top-1/2 h-24 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C4B5FD]/25 blur-2xl" />
      </div>

      {/* Horizontal Line + Glowing Nodes + Feature Pill Button */}
      <div className="relative mx-auto flex w-full max-w-[1680px] items-center justify-center px-4 sm:px-6 lg:px-10">
        {/* Left tapering line */}
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-zinc-300/80 to-[#C4B5FD]/90" />

        {/* Left glowing purple-white dot */}
        <span
          aria-hidden="true"
          className="mx-3 h-1.5 w-1.5 shrink-0 rounded-full bg-white ring-2 ring-[#C4B5FD]/60 shadow-[0_0_10px_3px_rgba(167,139,250,0.75)] sm:mx-4"
        />

        {/* Center Glass Feature Pill Button */}
        <Link
          href={`/#${sectionKey}`}
          className="group inline-flex shrink-0 items-center gap-2.5 rounded-full border border-white/90 bg-white/75 py-1.5 pl-2 pr-4 backdrop-blur-md shadow-[0_8px_28px_rgba(139,92,246,0.16),inset_0_1px_1px_rgba(255,255,255,0.95)] transition-all duration-200 hover:scale-[1.03] hover:border-[#C4B5FD] hover:bg-white/90 hover:shadow-[0_10px_32px_rgba(139,92,246,0.28)]"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#F3E8FF] to-[#E2D4FD] text-[#6D28D9] ring-1 ring-[#C4B5FD]/80 shadow-[0_0_12px_rgba(139,92,246,0.24)] transition-transform duration-200 group-hover:scale-105">
            <Icon className="h-3.5 w-3.5" />
          </span>
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-700 transition-colors group-hover:text-[#4C1D95]">
            {featureName}
          </span>
        </Link>

        {/* Right glowing purple-white dot */}
        <span
          aria-hidden="true"
          className="mx-3 h-1.5 w-1.5 shrink-0 rounded-full bg-white ring-2 ring-[#C4B5FD]/60 shadow-[0_0_10px_3px_rgba(167,139,250,0.75)] sm:mx-4"
        />

        {/* Right tapering line */}
        <div className="h-px flex-1 bg-gradient-to-l from-transparent via-zinc-300/80 to-[#C4B5FD]/90" />
      </div>
    </div>
  );
}
