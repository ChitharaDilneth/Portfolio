"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Mail } from "lucide-react";
import Image from "next/image";
import type { CSSProperties } from "react";
import { GithubIcon, LinkedinIcon, TechIcon } from "@/components/TechIcon";
import { optimizeCloudinaryUrl } from "@/lib/cloudinary-url";
import { DEFAULT_PROFILE, DEFAULT_SITE_SETTINGS } from "@/lib/default-data";
import { resolveSectionSurface } from "@/lib/section-styles";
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
  sectionConfig,
}: HeroProps) {
  const prefersReduced = useReducedMotion();

  const primarySocialLinks = socialLinks.filter((s, index, arr) => {
    if (s.isPrimary === false) return false;
    const key = s.iconKey.toLowerCase();
    const platform = s.platform.toLowerCase();
    const url = s.url.toLowerCase();
    if (key === "mail" || platform === "email" || url.startsWith("mailto:")) {
      return false;
    }
    return arr.findIndex((other) => other.url.toLowerCase() === url && other.iconKey.toLowerCase() === key) === index;
  });
  const visibleEducation = education.filter((e) => e.isVisible !== false);

  const currentEducation =
    visibleEducation.find(
      (e) => e.status === "Ongoing" || e.status === "Current"
    ) || visibleEducation[0];
  const shortInstitution = currentEducation?.institution
    .replace(/\s*\([^)]*\)/g, "")
    .trim();

  const customSubtitle = sectionConfig?.subtitle?.trim();
  const hasCustomTitle =
    Boolean(profile.title?.trim()) &&
    profile.title.trim() !== DEFAULT_PROFILE.title;
  const hasCustomAvailability =
    Boolean(profile.availabilityStatus?.trim()) &&
    profile.availabilityStatus.trim() !== DEFAULT_PROFILE.availabilityStatus;

  const subtitleText = customSubtitle
    ? customSubtitle
    : hasCustomTitle
      ? profile.title
      : hasCustomAvailability
        ? profile.availabilityStatus
        : currentEducation
          ? `${currentEducation.degree} @ ${shortInstitution || currentEducation.institution}`
          : profile.title;

  const visibleSkills = skills.filter((s) => s.isVisible !== false);
  const iconTiles: HeroTileItem[] =
    profile.floatingTechIcons && profile.floatingTechIcons.length > 0
      ? profile.floatingTechIcons.slice(0, 14).map((t, i) => ({
        id: `ft-${i}-${t.name}`,
        name: t.name,
        iconKey: t.iconKey,
      }))
      : visibleSkills.slice(0, 10).map((s) => ({
        id: s._id,
        name: s.name,
        iconKey: s.iconKey,
        iconUrl: s.iconUrl,
      }));

  const innerSplit =
    iconTiles.length <= 5 ? iconTiles.length : Math.floor(iconTiles.length * 0.4);
  const innerOrbitItems = iconTiles.slice(0, innerSplit);
  const outerOrbitItems = iconTiles.slice(innerSplit);

  const isDiagonal = appearance.themeMode === "diagonal-split";
  const { surfaceStyle } = resolveSectionSurface(sectionConfig);
  const hasHeroBgOverride = Boolean(
    sectionConfig?.backgroundColor?.trim() ||
    sectionConfig?.backgroundGradient?.trim() ||
    sectionConfig?.backgroundImageUrl?.trim()
  );

  const imgTransform = profile.profileImageTransform;
  const imgTransforms: string[] = [];
  if (imgTransform?.scale && imgTransform.scale !== 1) {
    imgTransforms.push(`scale(${imgTransform.scale})`);
  }
  if (imgTransform?.rotation) {
    imgTransforms.push(`rotate(${imgTransform.rotation}deg)`);
  }
  if (imgTransform?.flipX) {
    imgTransforms.push("scaleX(-1)");
  }
  if (imgTransform?.flipY) {
    imgTransforms.push("scaleY(-1)");
  }
  const hasExplicitFocalShift =
    (typeof imgTransform?.focalX === "number" &&
      Math.abs(imgTransform.focalX - 50) > 4) ||
    (typeof imgTransform?.focalY === "number" &&
      Math.abs(imgTransform.focalY - 50) > 4);

  return (
    <section
      id="home"
      style={{
        ...(hasHeroBgOverride ? surfaceStyle : {}),
        backgroundColor: sectionConfig?.backgroundColor?.trim()
          ? sectionConfig.backgroundColor.trim()
          : isDiagonal
            ? "var(--cms-secondary, #ECECEC)"
            : "var(--cms-primary, #000000)",
      }}
      className="relative flex min-h-screen items-center overflow-hidden pt-20 pb-10 lg:py-8"
    >
      {appearance.heroBackgroundImageUrl && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-12"
        >
          <Image
            src={optimizeCloudinaryUrl(appearance.heroBackgroundImageUrl, {
              width: 1920,
              crop: "limit",
            })}
            alt=""
            fill
            unoptimized={Boolean(
              appearance.heroBackgroundImageUrl.startsWith("/uploads/")
            )}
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

      <div className="relative z-10 mx-auto grid w-full max-w-[1480px] grid-cols-1 items-center gap-6 px-4 sm:px-6 lg:grid-cols-12 lg:gap-4 lg:px-10">
        {/* LEFT COLUMN: Exact Editorial Greeting, Large Serif Name, Subtitle & Light Glass Social Tiles */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className={`flex flex-col items-center text-center lg:col-span-5 lg:items-end lg:pr-10 lg:text-right xl:pr-12 ${
            isDiagonal ? "light-selection text-[#080808]" : "text-white"
          }`}
        >
          <p
            className={`text-2xl font-bold tracking-tight sm:text-3xl xl:text-[2.1rem] ${isDiagonal ? "text-[#333333]" : "text-zinc-300"
              }`}
          >
            {profile.greeting}
          </p>

          <h1
            className={`font-editorial mt-2.5 max-w-none text-6xl font-extrabold leading-[0.94] tracking-tight sm:text-7xl lg:text-[clamp(5.1rem,7.6vw,8rem)] xl:text-[clamp(5.6rem,8vw,8.6rem)] ${isDiagonal ? "text-[#000000]" : "text-white"
              }`}
          >
            {profile.fullName}
          </h1>

          <p
            className={`mt-6 max-w-2xl text-base font-semibold sm:text-lg xl:text-[19px] ${isDiagonal ? "text-[#52525B]" : "text-zinc-400"
              }`}
          >
            {subtitleText}
          </p>

          {/* Elevated Rounded-Square Light Social Buttons */}
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4 lg:justify-end">
            <a
              href={`mailto:${profile.email}`}
              aria-label={`Email ${profile.fullName}`}
              className="light-glass-tile flex h-13 w-13 items-center justify-center rounded-2xl text-[#111111] transition-transform hover:-translate-y-0.5 xl:h-14 xl:w-14"
            >
              <Mail className="h-5 w-5 xl:h-6 xl:w-6" />
            </a>

            {primarySocialLinks.map((link) => {
              const key = link.iconKey.toLowerCase();
              const isExternal = link.url.startsWith("http");
              return (
                <a
                  key={link._id}
                  href={link.url}
                  target={isExternal ? "_blank" : undefined}
                  rel={isExternal ? "noopener noreferrer" : undefined}
                  aria-label={link.label || link.platform}
                  title={link.label || link.platform}
                  className="light-glass-tile flex h-13 w-13 items-center justify-center rounded-2xl text-[#111111] transition-transform hover:-translate-y-0.5 xl:h-14 xl:w-14"
                >
                  {key === "github" ? (
                    <GithubIcon className="h-5 w-5 xl:h-6 xl:w-6" />
                  ) : key === "linkedin" ? (
                    <LinkedinIcon className="h-5 w-5 xl:h-6 xl:w-6" />
                  ) : (
                    <TechIcon iconKey={link.iconKey} className="h-5 w-5 xl:h-6 xl:w-6" />
                  )}
                </a>
              );
            })}
          </div>
        </motion.div>

        {/* RIGHT SIDE HERO AREA: Centered Untouched Portrait Surrounded by Apple-Inspired Dual Circular Orbits */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.08 }}
          className="flex items-center justify-center rounded-3xl bg-[#000000] px-2 py-8 lg:col-span-7 lg:bg-transparent lg:p-0 lg:pl-8 xl:pl-14"
        >
          <div className="hero-orbit-stage relative flex h-[376px] w-[376px] items-center justify-center sm:h-[540px] sm:w-[540px] lg:h-[630px] lg:w-[630px] xl:h-[720px] xl:w-[720px]">
            {/* Subtle Purple Radial Glow Behind Profile Photograph */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-[250px] w-[250px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(168,85,247,0.44)_0%,rgba(139,92,246,0.2)_46%,transparent_74%)] blur-2xl sm:h-[340px] sm:w-[340px] xl:h-[420px] xl:w-[420px]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(124,58,237,0.16)_0%,transparent_70%)] blur-3xl sm:h-[470px] sm:w-[470px] xl:h-[590px] xl:w-[590px]"
            />

            {/* Outer Circular Orbit Track & Apple Colorful Prismatic Halo */}
            {outerOrbitItems.length > 0 && (
              <div
                style={{
                  width: "var(--orbit-outer)",
                  height: "var(--orbit-outer)",
                }}
                className="pointer-events-none absolute left-1/2 top-1/2 z-30 -translate-x-1/2 -translate-y-1/2"
              >
                <div className="hero-orbit-ring-ccw relative h-full w-full rounded-full border border-white/[0.16] shadow-[0_0_26px_rgba(168,85,247,0.18)]">
                  <div
                    aria-hidden="true"
                    className="hero-orbit-apple-glow pointer-events-none absolute inset-0 rounded-full opacity-75"
                  />
                  <div
                    aria-hidden="true"
                    className="hero-orbit-apple-glow pointer-events-none absolute -inset-0.5 rounded-full opacity-45 blur-[6px]"
                  />

                  {outerOrbitItems.map((item, idx) => {
                    const angleDeg = (360 / outerOrbitItems.length) * idx - 90;
                    return (
                      <div
                        key={item.id}
                        style={
                          {
                            "--orbit-angle": `${angleDeg}deg`,
                            transform: `rotate(${angleDeg}deg)`,
                          } as CSSProperties
                        }
                        className="pointer-events-none absolute inset-0"
                      >
                        <div
                          style={{ transform: `translate(-50%, -50%) rotate(${-angleDeg}deg)` }}
                          className="pointer-events-auto absolute left-1/2 top-0"
                        >
                          <div className="hero-orbit-counter-ccw">
                            <div
                              title={item.name}
                              className="hero-orbit-badge group relative flex h-10 w-10 items-center justify-center rounded-xl sm:h-12 sm:w-12 sm:rounded-2xl lg:h-[54px] lg:w-[54px] xl:h-[60px] xl:w-[60px]"
                            >
                              {item.iconUrl ? (
                                <div className="relative h-5 w-5 sm:h-6 sm:w-6 lg:h-[26px] lg:w-[26px] xl:h-7 xl:w-7">
                                  <Image
                                    src={optimizeCloudinaryUrl(item.iconUrl, {
                                      width: 96,
                                      crop: "limit",
                                    })}
                                    alt={item.name}
                                    fill
                                    unoptimized={Boolean(item.iconUrl.startsWith("/uploads/"))}
                                    sizes="28px"
                                    className="object-contain"
                                  />
                                </div>
                              ) : (
                                <TechIcon
                                  iconKey={item.iconKey}
                                  className="h-5 w-5 text-[#09090B] sm:h-6 sm:w-6 lg:h-[26px] lg:w-[26px] xl:h-7 xl:w-7"
                                />
                              )}
                              <span className="pointer-events-none absolute -bottom-7 left-1/2 z-40 -translate-x-1/2 whitespace-nowrap rounded-md border border-purple-300/30 bg-[#120d1d]/95 px-2 py-0.5 text-[10px] font-semibold text-white opacity-0 shadow-lg backdrop-blur-md transition-opacity group-hover:opacity-100">
                                {item.name}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Inner Circular Orbit Track (passes smoothly behind centered photo) */}
            {innerOrbitItems.length > 0 && (
              <div
                style={{
                  width: "var(--orbit-inner)",
                  height: "var(--orbit-inner)",
                }}
                className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2"
              >
                <div className="hero-orbit-ring-cw relative h-full w-full rounded-full border border-purple-300/20 shadow-[0_0_20px_rgba(139,92,246,0.16)]">
                  <div
                    aria-hidden="true"
                    className="hero-orbit-apple-glow pointer-events-none absolute inset-0 rounded-full opacity-55"
                  />

                  {innerOrbitItems.map((item, idx) => {
                    const angleDeg = (360 / innerOrbitItems.length) * idx - 45;
                    return (
                      <div
                        key={item.id}
                        style={
                          {
                            "--orbit-angle": `${angleDeg}deg`,
                            transform: `rotate(${angleDeg}deg)`,
                          } as CSSProperties
                        }
                        className="pointer-events-none absolute inset-0"
                      >
                        <div
                          style={{ transform: `translate(-50%, -50%) rotate(${-angleDeg}deg)` }}
                          className="pointer-events-auto absolute left-1/2 top-0"
                        >
                          <div className="hero-orbit-counter-cw">
                            <div
                              title={item.name}
                              className="hero-orbit-badge group relative flex h-10 w-10 items-center justify-center rounded-xl sm:h-12 sm:w-12 sm:rounded-2xl lg:h-[52px] lg:w-[52px] xl:h-[58px] xl:w-[58px]"
                            >
                              {item.iconUrl ? (
                                <div className="relative h-5 w-5 sm:h-6 sm:w-6 lg:h-[26px] lg:w-[26px] xl:h-7 xl:w-7">
                                  <Image
                                    src={optimizeCloudinaryUrl(item.iconUrl, {
                                      width: 96,
                                      crop: "limit",
                                    })}
                                    alt={item.name}
                                    fill
                                    unoptimized={Boolean(item.iconUrl.startsWith("/uploads/"))}
                                    sizes="28px"
                                    className="object-contain"
                                  />
                                </div>
                              ) : (
                                <TechIcon
                                  iconKey={item.iconKey}
                                  className="h-5 w-5 text-[#09090B] sm:h-6 sm:w-6 lg:h-[26px] lg:w-[26px] xl:h-7 xl:w-7"
                                />
                              )}
                              <span className="pointer-events-none absolute -bottom-7 left-1/2 z-40 -translate-x-1/2 whitespace-nowrap rounded-md border border-purple-300/30 bg-[#120d1d]/95 px-2 py-0.5 text-[10px] font-semibold text-white opacity-0 shadow-lg backdrop-blur-md transition-opacity group-hover:opacity-100">
                                {item.name}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Center Untouched Profile Photograph */}
            <div className="relative z-20 aspect-[3/4] w-[126px] overflow-hidden rounded-[1.5rem] bg-[#000000] ring-1 ring-purple-300/30 shadow-[0_24px_65px_rgba(0,0,0,0.68),0_0_50px_rgba(139,92,246,0.3)] sm:w-[186px] sm:rounded-[1.75rem] lg:w-[224px] xl:w-[264px]">
              <Image
                src={optimizeCloudinaryUrl(
                  profile.profileImageUrl || "/images/profile-placeholder.svg",
                  { width: 900, crop: "limit" }
                )}
                alt={`${profile.fullName} — ${profile.title}`}
                fill
                priority
                unoptimized={Boolean(profile.profileImageUrl?.startsWith("/uploads/"))}
                sizes="(max-width: 640px) 136px, (max-width: 1024px) 204px, 280px"
                style={
                  imgTransform
                    ? {
                      objectFit: imgTransform.objectFit || "cover",
                      objectPosition: hasExplicitFocalShift
                        ? imgTransform.objectPosition || "50% 8%"
                        : "50% 8%",
                      transform:
                        imgTransforms.length > 0
                          ? imgTransforms.join(" ")
                          : undefined,
                    }
                    : undefined
                }
                className="object-cover object-top"
              />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
