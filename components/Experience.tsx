"use client";

import { Briefcase, Calendar, MapPin } from "lucide-react";
import { EditorialCardFrame, SectionReveal } from "@/components/MotionPrimitives";
import { PortfolioImage } from "@/components/PortfolioImage";
import { SectionPurpleBackdrop } from "@/components/SectionDividerBadge";
import { resolveSectionSurface } from "@/lib/section-styles";
import type {
  AppearanceSettings,
  ExperienceDTO,
  SectionLayoutConfig,
} from "@/types/portfolio";

interface ExperienceProps {
  experiences: ExperienceDTO[];
  sectionConfig?: SectionLayoutConfig;
  appearance?: AppearanceSettings;
}

export function Experience({
  experiences,
  sectionConfig,
}: ExperienceProps) {
  if (experiences.length === 0) {
    return null;
  }

  const { surfaceStyle } = resolveSectionSurface(sectionConfig);

  return (
    <section
      id="experience"
      style={{ ...surfaceStyle, paddingBlock: "var(--cms-section-py)" }}
      className="relative overflow-hidden"
    >
      <SectionPurpleBackdrop />
      <div className="relative z-10 mx-auto w-full max-w-[1680px] px-4 sm:px-6 lg:px-10">
        <SectionReveal>
          <EditorialCardFrame
            title={sectionConfig?.heading || "Roles, hackathons & initiatives"}
            description={
              sectionConfig?.description ||
              "Academic activities, workshops, and practical experience."
            }
          >
            <div className="mt-10 flex flex-wrap justify-center gap-5">
              {experiences.map((exp, idx) => (
                <SectionReveal
                  key={exp._id}
                  delay={idx * 0.05}
                  className="w-full md:w-[calc(50%-0.625rem)] lg:w-[calc(33.333%-0.85rem)] max-w-[440px]"
                >
                  <article className="glass-card-hover flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.1] bg-[#141417]/95 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                    <div>
                      {exp.imageUrl && (
                        <div className="relative mb-5 aspect-[16/9] w-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#0c0c10]">
                          <PortfolioImage
                            src={exp.imageUrl}
                            alt={`${exp.title} — ${exp.organization}`}
                            fill
                            hideOnError
                            optimize={{ width: 800, crop: "limit" }}
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 400px"
                            className="object-cover"
                          />
                        </div>
                      )}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.14] bg-white/[0.06] text-white">
                          <Briefcase className="h-4 w-4" />
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-xs font-semibold text-zinc-200">
                            {exp.type}
                          </span>
                          {exp.isCurrent && (
                            <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#080808]">
                              Current
                            </span>
                          )}
                        </div>
                      </div>

                      <h3 className="font-editorial mt-4 text-xl font-bold text-white">
                        {exp.title}
                      </h3>
                      <p className="mt-1 text-sm font-semibold text-zinc-300">
                        {exp.organization}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-zinc-400">
                        <span className="inline-flex items-center gap-1.5 font-mono text-zinc-300">
                          <Calendar className="h-3.5 w-3.5" />
                          {exp.startDate} — {exp.isCurrent ? "Present" : exp.endDate}
                        </span>
                        {exp.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" />
                            {exp.location}
                          </span>
                        )}
                      </div>

                      <p className="mt-4 text-sm leading-relaxed text-zinc-300">
                        {exp.description}
                      </p>
                    </div>

                    {exp.highlights.length > 0 && (
                      <ul className="mt-5 space-y-2 border-t border-white/[0.08] pt-4 text-sm text-zinc-300">
                        {exp.highlights.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-white/80" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>
                </SectionReveal>
              ))}
            </div>
          </EditorialCardFrame>
        </SectionReveal>
      </div>
    </section>
  );
}
