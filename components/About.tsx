"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { EditorialCardFrame, SectionReveal } from "@/components/MotionPrimitives";
import { SectionPurpleBackdrop } from "@/components/SectionDividerBadge";
import { resolveAboutCardIcon, type AboutCardIconKey } from "@/lib/about-icons";
import { optimizeCloudinaryUrl } from "@/lib/cloudinary-url";
import { resolveSectionSurface } from "@/lib/section-styles";
import type {
  AboutCardData,
  AppearanceSettings,
  ProfileDTO,
  SectionLayoutConfig,
} from "@/types/portfolio";

interface AboutProps {
  profile: ProfileDTO;
  sectionConfig?: SectionLayoutConfig;
  appearance?: AppearanceSettings;
}

const GRID_COLS_CLASS: Record<number, string> = {
  1: "md:grid-cols-1",
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-2 lg:grid-cols-4",
};

const BIO_SIZE_CLASS: Record<string, string> = {
  sm: "text-sm leading-[1.75]",
  md: "text-[15px] leading-[1.8] sm:text-base",
  lg: "text-base leading-[1.85] sm:text-lg",
};

const BIO_ALIGN_CLASS: Record<string, string> = {
  center: "text-center",
  left: "text-left",
  right: "text-right",
  justify: "text-justify",
};

export function About({ profile, sectionConfig, appearance }: AboutProps) {
  const cfg = profile.aboutConfig;
  if (cfg?.sectionEnabled === false) {
    return null;
  }

  const { surfaceStyle } = resolveSectionSurface(sectionConfig);
  const showExtended = Boolean(profile.aboutShowExtendedDetails);
  const headingText =
    profile.aboutHeading?.trim() || sectionConfig?.eyebrow?.trim() || "About Me";

  const paddingMap: Record<string, string> = {
    compact: "3.5rem",
    spacious: "7.5rem",
  };

  const resolvedSectionStyle: CSSProperties = {
    ...surfaceStyle,
    paddingBlock:
      (cfg?.outerPaddingY && paddingMap[cfg.outerPaddingY]) ||
      "var(--cms-section-py)",
    ...(cfg?.outerBackground ? { backgroundColor: cfg.outerBackground } : {}),
  };

  const containerStyle: CSSProperties = {
    ...(cfg?.containerBackground
      ? { backgroundColor: cfg.containerBackground }
      : {}),
    ...(cfg?.containerBorderColor
      ? { borderColor: cfg.containerBorderColor }
      : {}),
    ...(typeof cfg?.containerRadiusPx === "number"
      ? { borderRadius: `${cfg.containerRadiusPx}px` }
      : {}),
  };

  const rawCards: Array<{
    key: string;
    fallbackIcon: AboutCardIconKey;
    data: AboutCardData;
  }> =
    profile.aboutCards && profile.aboutCards.length > 0
      ? profile.aboutCards.map((card, i) => ({
          key: `about-card-${i}-${card.title}`,
          fallbackIcon:
            (["laptop", "book-open", "lightbulb"][i % 3] as AboutCardIconKey) ||
            "laptop",
          data: card,
        }))
      : [
          { key: "focus", fallbackIcon: "laptop", data: profile.focusAreasCard },
          { key: "academics", fallbackIcon: "book-open", data: profile.academicsCard },
          {
            key: "philosophy",
            fallbackIcon: "lightbulb",
            data: profile.careerPhilosophyCard,
          },
        ];

  const cards = rawCards.filter((c) => c.data.isVisible !== false);
  const gridColsCls = GRID_COLS_CLASS[cfg?.gridColumns || 3] || "md:grid-cols-3";
  const bioAlignCls = BIO_ALIGN_CLASS[cfg?.bioAlign || "justify"] || "text-justify";
  const bioSizeCls = BIO_SIZE_CLASS[cfg?.bioSize || "md"] || BIO_SIZE_CLASS.md;
  const cardAlignCenter = cfg?.cardAlign !== "left";
  const activeBannerUrl = cfg?.aboutImageUrl || appearance?.aboutImageUrl || "";
  const activeBannerTransform =
    cfg?.aboutImageTransform || appearance?.layoutOptions?.aboutImageTransform;
  const subDesc = cfg?.subtitleText || sectionConfig?.description || "";

  return (
    <section
      id="about"
      style={resolvedSectionStyle}
      className="relative overflow-hidden"
    >
      <SectionPurpleBackdrop />
      <div className="relative z-10 mx-auto w-full max-w-[1680px] px-4 sm:px-6 lg:px-10">
        <SectionReveal>
          <EditorialCardFrame
            title={headingText}
            containerStyle={
              Object.keys(containerStyle).length > 0 ? containerStyle : undefined
            }
            headingColor={cfg?.headingColor}
            showDivider={cfg?.showDivider ?? true}
            dividerColor={cfg?.dividerColor}
            showCornerGlows={cfg?.showCornerGlows ?? true}
          >
            {activeBannerUrl && (
              <div className="relative mx-auto mt-7 aspect-[16/6] max-w-3xl overflow-hidden rounded-2xl border border-white/10">
                <Image
                  src={optimizeCloudinaryUrl(activeBannerUrl, {
                    width: 1400,
                    crop: "limit",
                  })}
                  alt={profile.fullName}
                  fill
                  sizes="(max-width: 768px) 95vw, 768px"
                  unoptimized={Boolean(activeBannerUrl.startsWith("/uploads/"))}
                  style={(() => {
                    if (!activeBannerTransform) return undefined;
                    const tf: string[] = [];
                    if (
                      activeBannerTransform.scale &&
                      activeBannerTransform.scale !== 1
                    ) {
                      tf.push(`scale(${activeBannerTransform.scale})`);
                    }
                    if (activeBannerTransform.rotation) {
                      tf.push(`rotate(${activeBannerTransform.rotation}deg)`);
                    }
                    if (activeBannerTransform.flipX) tf.push("scaleX(-1)");
                    if (activeBannerTransform.flipY) tf.push("scaleY(-1)");
                    return {
                      objectFit: activeBannerTransform.objectFit || "cover",
                      objectPosition:
                        activeBannerTransform.objectPosition || "50% 50%",
                      transform: tf.length > 0 ? tf.join(" ") : undefined,
                    };
                  })()}
                  className="object-cover"
                />
              </div>
            )}

            {/* Biography Paragraph */}
            <p
              style={cfg?.bioColor ? { color: cfg.bioColor } : undefined}
              className={`mx-auto mt-7 max-w-5xl whitespace-pre-line ${bioAlignCls} ${bioSizeCls} text-zinc-300`}
            >
              {profile.aboutBio}
            </p>

            {subDesc && (
              <p
                className={`mx-auto mt-3 max-w-5xl whitespace-pre-line ${bioAlignCls} text-sm leading-relaxed text-zinc-400`}
              >
                {subDesc}
              </p>
            )}

            {/* Feature Cards Grid */}
            <div
              className={
                cards.length < (cfg?.gridColumns || 3)
                  ? "mt-10 flex flex-wrap justify-center gap-4 md:gap-5"
                  : `mt-10 grid gap-4 ${gridColsCls} md:gap-5`
              }
            >
              {cards.map((card, index) => {
                const Icon = resolveAboutCardIcon(
                  card.data.iconKey,
                  card.fallbackIcon
                );
                return (
                  <SectionReveal
                    key={card.key}
                    delay={index * 0.06}
                    className={
                      cards.length < (cfg?.gridColumns || 3)
                        ? "w-full md:w-[calc(50%-0.625rem)] lg:w-[calc(33.333%-0.85rem)] max-w-[440px]"
                        : ""
                    }
                  >
                    <article
                      style={{
                        ...(cfg?.cardBackground
                          ? { backgroundColor: cfg.cardBackground }
                          : {}),
                        ...(cfg?.cardBorderColor
                          ? { borderColor: cfg.cardBorderColor }
                          : {}),
                        ...(typeof cfg?.cardRadiusPx === "number"
                          ? { borderRadius: `${cfg.cardRadiusPx}px` }
                          : {}),
                      }}
                      className={`glass-card-hover flex h-full flex-col ${
                        cardAlignCenter
                          ? "items-center text-center"
                          : "items-start text-left"
                      } rounded-2xl border border-white/[0.08] bg-[#161619]/90 px-6 py-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]`}
                    >
                      <div
                        style={{
                          ...(cfg?.cardIconBg
                            ? { backgroundColor: cfg.cardIconBg }
                            : {}),
                          ...(cfg?.cardIconColor
                            ? { color: cfg.cardIconColor }
                            : {}),
                        }}
                        className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.05] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]"
                      >
                        <Icon className="h-5 w-5" />
                      </div>

                      <h3
                        style={
                          cfg?.cardTitleColor
                            ? { color: cfg.cardTitleColor }
                            : undefined
                        }
                        className="mt-4 text-base font-bold tracking-tight text-white"
                      >
                        {card.data.title}
                      </h3>

                      <p
                        style={
                          cfg?.cardTextColor
                            ? { color: cfg.cardTextColor }
                            : undefined
                        }
                        className="mt-2 text-xs leading-relaxed text-zinc-400 sm:text-[13px]"
                      >
                        {card.data.description}
                      </p>

                      {card.data.highlights.length > 0 && (
                        <ul className="mt-4 w-full space-y-1.5 border-t border-white/[0.08] pt-3.5 text-left text-xs text-zinc-300">
                          {card.data.highlights.map((item) => (
                            <li key={item} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white/75" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </article>
                  </SectionReveal>
                );
              })}
            </div>

            {/* Optional Extended Biography Details (controlled from Admin Portal) */}
            {showExtended && (
              <div className="mt-6 grid gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6 sm:grid-cols-2">
                {(profile.aboutAmbitions ||
                  profile.aboutGoals ||
                  profile.aboutEducationSummary) && (
                    <div className="space-y-4">
                      {profile.aboutEducationSummary && (
                        <div>
                          <h4 className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-300">
                            Academic Summary
                          </h4>
                          <p className="mt-1.5 text-xs leading-relaxed text-zinc-400 sm:text-sm">
                            {profile.aboutEducationSummary}
                          </p>
                        </div>
                      )}
                      {profile.aboutAmbitions && (
                        <div>
                          <h4 className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-300">
                            Future Ambitions
                          </h4>
                          <p className="mt-1.5 text-xs leading-relaxed text-zinc-400 sm:text-sm">
                            {profile.aboutAmbitions}
                          </p>
                        </div>
                      )}
                      {profile.aboutGoals && (
                        <div>
                          <h4 className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-300">
                            Academic &amp; Career Goals
                          </h4>
                          <p className="mt-1.5 text-xs leading-relaxed text-zinc-400 sm:text-sm">
                            {profile.aboutGoals}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                {(profile.aboutInterests.length > 0 ||
                  profile.aboutStrengths.length > 0) && (
                    <div className="space-y-5">
                      {profile.aboutInterests.length > 0 && (
                        <div>
                          <h4 className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-300">
                            Interests
                          </h4>
                          <div className="mt-2.5 flex flex-wrap gap-2">
                            {profile.aboutInterests.map((interest) => (
                              <span
                                key={interest}
                                className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-xs font-medium text-zinc-200"
                              >
                                {interest}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {profile.aboutStrengths.length > 0 && (
                        <div>
                          <h4 className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-300">
                            Personal Strengths
                          </h4>
                          <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
                            {profile.aboutStrengths.map((strength) => (
                              <li
                                key={strength}
                                className="flex items-center gap-2 text-xs text-zinc-300 sm:text-sm"
                              >
                                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-white/80" />
                                <span>{strength}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
              </div>
            )}
          </EditorialCardFrame>
        </SectionReveal>
      </div>
    </section>
  );
}
