"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Mail } from "lucide-react";
import Image from "next/image";
import { GithubIcon, LinkedinIcon, TechIcon } from "@/components/TechIcon";
import { DEFAULT_SITE_SETTINGS } from "@/lib/default-data";
import type {
  AppearanceSettings,
  EducationDTO,
  ProfileDTO,
  SectionLayoutConfig,
  SkillDTO,
  SocialLinkDTO,
} from "@/types/portfolio";

interface HeroProps {
  profile: ProfileDTO;
  socialLinks: SocialLinkDTO[];
  education?: EducationDTO[];
  skills?: SkillDTO[];
  appearance?: AppearanceSettings;
  sectionConfig?: SectionLayoutConfig;
}

interface HeroTileItem {
  id: string;
  name: string;
  iconKey: string;
  iconUrl?: string;
}

export function Hero({
  profile,
  socialLinks,
  education = [],
  skills = [],
  appearance = DEFAULT_SITE_SETTINGS.appearance,
}: HeroProps) {
  const prefersReduced = useReducedMotion();

  const githubLink = socialLinks.find(
    (s) => s.platform.toLowerCase().includes("github") || s.iconKey === "github"
  );
  const linkedinLink = socialLinks.find(
    (s) => s.platform.toLowerCase().includes("linkedin") || s.iconKey === "linkedin"
  );

  const currentEducation =
    education.find((e) => e.status === "Current") || education[0];
  const shortInstitution = currentEducation?.institution
    .replace(/\s*\([^)]*\)/g, "")
    .trim();
  const subtitleText = currentEducation
    ? `${currentEducation.degree} @ ${shortInstitution || currentEducation.institution}`
    : profile.title;

  const visibleSkills = skills.filter((s) => s.isVisible !== false);
  const iconTiles: HeroTileItem[] =
    visibleSkills.length > 0
      ? visibleSkills.slice(0, 12).map((s) => ({
          id: s._id,
          name: s.name,
          iconKey: s.iconKey,
          iconUrl: s.iconUrl,
        }))
      : profile.floatingTechIcons.slice(0, 12).map((t, i) => ({
          id: `ft-${i}`,
          name: t.name,
          iconKey: t.iconKey,
        }));

  const staggeredRows: { type: "pair" | "center"; items: HeroTileItem[] }[] = [];
  let cursor = 0;
  while (cursor < iconTiles.length) {
    if (cursor + 1 < iconTiles.length) {
      staggeredRows.push({
        type: "pair",
        items: [iconTiles[cursor], iconTiles[cursor + 1]],
      });
      cursor += 2;
    } else {
      staggeredRows.push({ type: "pair", items: [iconTiles[cursor]] });
      cursor += 1;
    }
    if (cursor < iconTiles.length) {
      staggeredRows.push({ type: "center", items: [iconTiles[cursor]] });
      cursor += 1;
    }
  }

  const isDiagonal = appearance.themeMode === "diagonal-split";

  return (
    <section
      id="home"
      style={{
        backgroundColor: isDiagonal
          ? "var(--cms-secondary, #ECECEC)"
          : "var(--cms-primary, #000000)",
      }}
      className="relative flex min-h-screen items-center overflow-hidden pt-20 pb-14 lg:py-20"
    >
      {appearance.heroBackgroundImageUrl && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-12"
        >
          <Image
            src={appearance.heroBackgroundImageUrl}
            alt=""
            fill
            className="object-cover"
          />
        </div>
      )}

      {/* Exact Diagonal Split Black Right Panel */}
      {isDiagonal && (
        <div
          aria-hidden="true"
          style={{ backgroundColor: "var(--cms-primary, #000000)" }}
          className="hero-split-black pointer-events-none absolute inset-0 hidden lg:block"
        />
      )}

      <div className="relative z-10 mx-auto grid w-full max-w-[1400px] grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-6 lg:px-10">
        {/* LEFT COLUMN: Exact Editorial Greeting, Large Serif Name, Subtitle & Light Glass Social Tiles */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className={`flex flex-col items-center text-center lg:col-span-5 lg:items-end lg:pr-4 lg:text-right ${
            isDiagonal ? "light-selection text-[#080808]" : "text-white"
          }`}
        >
          <p
            className={`text-xl font-bold tracking-tight sm:text-2xl ${
              isDiagonal ? "text-[#333333]" : "text-zinc-300"
            }`}
          >
            {profile.greeting}
          </p>

          <h1
            className={`font-editorial mt-2 max-w-none text-5xl font-extrabold leading-[0.96] tracking-tight sm:text-7xl lg:text-[clamp(4.4rem,6.8vw,6.85rem)] ${
              isDiagonal ? "text-[#000000]" : "text-white"
            }`}
          >
            {profile.fullName}
          </h1>

          <p
            className={`mt-5 max-w-xl text-sm font-semibold sm:text-base xl:text-[17px] ${
              isDiagonal ? "text-[#52525B]" : "text-zinc-400"
            }`}
          >
            {subtitleText}
          </p>

          {/* Elevated Rounded-Square Light Social Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5 lg:justify-end">
            <a
              href={`mailto:${profile.email}`}
              aria-label={`Email ${profile.fullName}`}
              className="light-glass-tile flex h-12 w-12 items-center justify-center rounded-xl text-[#111111] transition-transform hover:-translate-y-0.5"
            >
              <Mail className="h-5 w-5" />
            </a>

            {githubLink && (
              <a
                href={githubLink.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="light-glass-tile flex h-12 w-12 items-center justify-center rounded-xl text-[#111111] transition-transform hover:-translate-y-0.5"
              >
                <GithubIcon className="h-5 w-5" />
              </a>
            )}

            {linkedinLink && (
              <a
                href={linkedinLink.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="light-glass-tile flex h-12 w-12 items-center justify-center rounded-xl text-[#111111] transition-transform hover:-translate-y-0.5"
              >
                <LinkedinIcon className="h-5 w-5" />
              </a>
            )}
          </div>
        </motion.div>

        {/* CENTER COLUMN: Rounded-Rectangle Portrait Straddling the Diagonal Seam */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="flex justify-center lg:col-span-4"
        >
          <div className="relative aspect-[3/4] w-full max-w-[320px] overflow-hidden rounded-[1.75rem] bg-[#000000] shadow-[0_28px_70px_rgba(0,0,0,0.5)] sm:max-w-[360px]">
            <Image
              src={profile.profileImageUrl || "/images/profile-placeholder.svg"}
              alt={`${profile.fullName} — ${profile.title}`}
              fill
              priority
              sizes="(max-width: 768px) 85vw, 360px"
              className="object-cover object-top"
            />
          </div>
        </motion.div>

        {/* RIGHT COLUMN: Staggered Frosted Silver-Grey Tech Icon Matrix */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.14 }}
          className="flex flex-col items-center justify-center rounded-3xl bg-[#000000] p-6 lg:col-span-3 lg:bg-transparent lg:p-0"
        >
          <div className="hidden w-full max-w-[230px] flex-col gap-3.5 lg:flex">
            {staggeredRows.map((row, rowIdx) => (
              <div
                key={`row-${rowIdx}`}
                className={
                  row.type === "center"
                    ? "flex justify-center"
                    : "flex justify-between px-1"
                }
              >
                {row.items.map((item) => (
                  <div
                    key={item.id}
                    title={item.name}
                    className="silver-glass-tile group relative flex h-12 w-12 items-center justify-center rounded-xl text-[#111111] transition-all hover:-translate-y-0.5"
                  >
                    {item.iconUrl ? (
                      <div className="relative h-6 w-6">
                        <Image
                          src={item.iconUrl}
                          alt={item.name}
                          fill
                          sizes="24px"
                          className="object-contain"
                        />
                      </div>
                    ) : (
                      <TechIcon iconKey={item.iconKey} className="h-5 w-5" />
                    )}
                    <span className="pointer-events-none absolute -bottom-7 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-md border border-white/15 bg-[#111111] px-2 py-0.5 text-[10px] font-semibold text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100">
                      {item.name}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* Mobile / Tablet Clean Grid */}
          <div className="flex flex-wrap justify-center gap-3 lg:hidden">
            {iconTiles.map((item) => (
              <div
                key={`${item.id}-mob`}
                title={item.name}
                className="silver-glass-tile flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#111111]"
              >
                {item.iconUrl ? (
                  <div className="relative h-4 w-4">
                    <Image
                      src={item.iconUrl}
                      alt={item.name}
                      fill
                      sizes="16px"
                      className="object-contain"
                    />
                  </div>
                ) : (
                  <TechIcon iconKey={item.iconKey} className="h-4 w-4 text-[#111111]" />
                )}
                <span>{item.name}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
