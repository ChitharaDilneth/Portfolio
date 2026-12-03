"use client";

import {
  Box,
  BrainCircuit,
  Code2,
  Database,
  Layers,
  Monitor,
  Palette,
  Server,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { EditorialCardFrame, SectionReveal } from "@/components/MotionPrimitives";
import { SectionPurpleBackdrop } from "@/components/SectionDividerBadge";
import { TechIcon } from "@/components/TechIcon";
import { optimizeCloudinaryUrl } from "@/lib/cloudinary-url";
import { resolveSectionSurface } from "@/lib/section-styles";
import {
  SKILL_CATEGORIES,
  type AppearanceSettings,
  type SectionLayoutConfig,
  type SkillCategory,
  type SkillDTO,
} from "@/types/portfolio";

interface SkillsProps {
  skills: SkillDTO[];
  sectionConfig?: SectionLayoutConfig;
  appearance?: AppearanceSettings;
}

const CATEGORY_ICON_MAP: Record<SkillCategory, LucideIcon> = {
  "Programming Languages": Code2,
  "AI & Machine Learning": BrainCircuit,
  "Frontend Development": Monitor,
  "Backend Development": Server,
  "Database Technologies": Database,
  "Development Tools": Box,
  "Design Tools": Palette,
  "Other Technical Skills": Layers,
};

export function Skills({ skills, sectionConfig }: SkillsProps) {
  const [selectedCategory, setSelectedCategory] = useState<"All" | SkillCategory>("All");
  const { surfaceStyle } = resolveSectionSurface(sectionConfig);

  const visibleSkills = useMemo(
    () => skills.filter((s) => s.isVisible !== false),
    [skills]
  );

  const grouped = useMemo(() => {
    const map = new Map<SkillCategory, SkillDTO[]>();
    for (const category of SKILL_CATEGORIES) {
      map.set(category, []);
    }
    for (const skill of visibleSkills) {
      const list = map.get(skill.category) ?? [];
      list.push(skill);
      map.set(skill.category, list);
    }
    return map;
  }, [visibleSkills]);

  const visibleCategories =
    selectedCategory === "All"
      ? SKILL_CATEGORIES.filter((cat) => (grouped.get(cat)?.length ?? 0) > 0)
      : [selectedCategory].filter((cat) => (grouped.get(cat)?.length ?? 0) > 0);

  if (visibleSkills.length === 0) return null;

  return (
    <section
      id="skills"
      style={{ ...surfaceStyle, paddingBlock: "var(--cms-section-py)" }}
      className="relative overflow-hidden"
    >
      <SectionPurpleBackdrop />
      <div className="relative z-10 mx-auto w-full max-w-[1680px] px-4 sm:px-6 lg:px-10">
        <SectionReveal>
          <EditorialCardFrame
            title={sectionConfig?.heading || "Technologies & tools in my stack"}
            description={
              sectionConfig?.description ||
              "Categorised skills managed dynamically through the Admin Dashboard."
            }
          >
            {/* Centered Filter Tabs */}
            <div
              role="tablist"
              aria-label="Filter skills by category"
              className="mt-8 mb-9 flex flex-wrap justify-center gap-2.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === "All"}
                onClick={() => setSelectedCategory("All")}
                className={`inline-flex items-center rounded-full px-4 py-2 text-xs transition-all sm:text-[13px] ${
                  selectedCategory === "All"
                    ? "bg-white font-semibold text-[#080808] shadow-[0_0_22px_rgba(255,255,255,0.28)]"
                    : "glass-nav-pill font-medium text-zinc-200 hover:text-white"
                }`}
              >
                All Categories
              </button>

              {SKILL_CATEGORIES.map((category) => {
                const count = grouped.get(category)?.length ?? 0;
                if (count === 0) return null;
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(category)}
                    className={`inline-flex items-center rounded-full px-4 py-2 text-xs transition-all sm:text-[13px] ${
                      active
                        ? "bg-white font-semibold text-[#080808] shadow-[0_0_22px_rgba(255,255,255,0.28)]"
                        : "glass-nav-pill font-medium text-zinc-200 hover:text-white"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {/* Categorized Cards Grid */}
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {visibleCategories.map((category, idx) => {
                const categorySkills = grouped.get(category) ?? [];
                const CategoryIcon = CATEGORY_ICON_MAP[category] || Code2;
                return (
                  <SectionReveal key={category} delay={idx * 0.04}>
                    <div className="flex h-full flex-col rounded-2xl border border-white/[0.1] bg-[#141417]/95 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all hover:border-white/25 sm:p-6">
                      <div className="flex items-center justify-between gap-3 pb-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.14] bg-white/[0.06] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
                            <CategoryIcon className="h-4 w-4" />
                          </span>
                          <h3 className="text-sm font-bold tracking-tight text-white sm:text-base">
                            {category}
                          </h3>
                        </div>

                        <span className="flex h-7 min-w-7 items-center justify-center rounded-full border border-white/[0.14] bg-white/[0.06] px-2 font-mono text-xs font-semibold text-zinc-200">
                          {categorySkills.length}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {categorySkills.map((skill) => (
                          <div
                            key={skill._id}
                            className="group flex items-center gap-2.5 rounded-xl border border-white/[0.09] bg-[#1b1b1f]/90 px-3.5 py-2.5 transition-all hover:border-white/25 hover:bg-white/[0.07]"
                          >
                            <span className="relative flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden text-zinc-200 transition-transform group-hover:scale-105">
                              {skill.iconUrl ? (
                                <Image
                                  src={optimizeCloudinaryUrl(skill.iconUrl, {
                                    width: 64,
                                    crop: "limit",
                                  })}
                                  alt={skill.name}
                                  fill
                                  unoptimized={Boolean(skill.iconUrl.startsWith("/uploads/"))}
                                  sizes="20px"
                                  className="object-contain"
                                />
                              ) : (
                                <TechIcon
                                  iconKey={skill.iconKey}
                                  className="h-4 w-4 text-zinc-200"
                                />
                              )}
                            </span>
                            <span className="truncate text-xs font-medium text-zinc-100 sm:text-[13px]">
                              {skill.name}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </SectionReveal>
                );
              })}
            </div>
          </EditorialCardFrame>
        </SectionReveal>
      </div>
    </section>
  );
}
