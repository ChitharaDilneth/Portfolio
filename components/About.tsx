"use client";

import Image from "next/image";
import { EditorialCardFrame, SectionReveal } from "@/components/MotionPrimitives";
import { resolveAboutCardIcon, type AboutCardIconKey } from "@/lib/about-icons";
import { resolveSectionSurface } from "@/lib/section-styles";
import type {
  AppearanceSettings,
  ProfileDTO,
  SectionLayoutConfig,
} from "@/types/portfolio";

interface AboutProps {
  profile: ProfileDTO;
  sectionConfig?: SectionLayoutConfig;
  appearance?: AppearanceSettings;
}

export function About({ profile, sectionConfig, appearance }: AboutProps) {
  const { surfaceStyle } = resolveSectionSurface(sectionConfig);
  const showExtended = Boolean(profile.aboutShowExtendedDetails);
  const headingText =
    profile.aboutHeading?.trim() || sectionConfig?.eyebrow?.trim() || "About Me";

  const cards: Array<{
    key: string;
    fallbackIcon: AboutCardIconKey;
    data: ProfileDTO["focusAreasCard"];
  }> = [
      { key: "focus", fallbackIcon: "laptop", data: profile.focusAreasCard },
      { key: "academics", fallbackIcon: "book-open", data: profile.academicsCard },
      { key: "philosophy", fallbackIcon: "lightbulb", data: profile.careerPhilosophyCard },
    ];

  return (
    <section
      id="about"
      style={{ ...surfaceStyle, paddingBlock: "var(--cms-section-py)" }}
      className="border-b border-black/[0.06]"
    >
      <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-6 lg:px-10">
        <SectionReveal>
          <EditorialCardFrame title={headingText}>
            {appearance?.aboutImageUrl && (
              <div className="relative mx-auto mt-7 aspect-[16/6] max-w-3xl overflow-hidden rounded-2xl border border-white/10">
                <Image
                  src={appearance.aboutImageUrl}
                  alt={profile.fullName}
                  fill
                  className="object-cover"
                />
              </div>
            )}

            {/* Centered Biography Paragraph */}
            <p className="mx-auto mt-7 max-w-3xl text-center text-[15px] leading-[1.8] text-zinc-300 sm:text-base">
              {profile.aboutBio}
            </p>

            {sectionConfig?.description && (
              <p className="mx-auto mt-3 max-w-2xl text-center text-sm leading-relaxed text-zinc-400">
                {sectionConfig.description}
              </p>
            )}

            {/* Three Equal-Width Centered Feature Cards */}
            <div className="mt-10 grid gap-4 md:grid-cols-3 md:gap-5">
              {cards.map((card, index) => {
                const Icon = resolveAboutCardIcon(
                  card.data.iconKey,
                  card.fallbackIcon
                );
                return (
                  <SectionReveal key={card.key} delay={index * 0.06}>
                    <article className="glass-card-hover flex h-full flex-col items-center rounded-2xl border border-white/[0.08] bg-[#161619]/90 px-6 py-7 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.05] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
                        <Icon className="h-5 w-5" />
                      </div>

                      <h3 className="mt-4 text-base font-bold tracking-tight text-white">
                        {card.data.title}
                      </h3>

                      <p className="mt-2 text-xs leading-relaxed text-zinc-400 sm:text-[13px]">
                        {card.data.description}
                      </p>

                      {showExtended && card.data.highlights.length > 0 && (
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
