"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Calendar,
  ExternalLink,
  FolderGit2,
  Maximize2,
  Star,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { EditorialCardFrame, SectionReveal } from "@/components/MotionPrimitives";
import { SectionPurpleBackdrop } from "@/components/SectionDividerBadge";
import { GithubIcon } from "@/components/TechIcon";
import { optimizeCloudinaryUrl } from "@/lib/cloudinary-url";
import { resolveSectionSurface } from "@/lib/section-styles";
import type {
  AppearanceSettings,
  ProjectDTO,
  SectionLayoutConfig,
} from "@/types/portfolio";

interface ProjectsProps {
  projects: ProjectDTO[];
  sectionConfig?: SectionLayoutConfig;
  appearance?: AppearanceSettings;
}

export function Projects({ projects, sectionConfig }: ProjectsProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [featuredOnly, setFeaturedOnly] = useState<boolean>(false);
  const [activeProject, setActiveProject] = useState<ProjectDTO | null>(null);
  const { surfaceStyle } = resolveSectionSurface(sectionConfig);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const project of projects) {
      if (project.category) set.add(project.category);
    }
    return ["All", ...Array.from(set)];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const categoryMatch =
        selectedCategory === "All" || project.category === selectedCategory;
      const featuredMatch = !featuredOnly || project.featured;
      return categoryMatch && featuredMatch;
    });
  }, [projects, selectedCategory, featuredOnly]);

  const fixedCardGridClass = "flex flex-wrap justify-center gap-5";
  const fixedCardItemClass =
    "w-full md:w-[calc(50%-0.625rem)] lg:w-[calc(33.333%-0.85rem)] max-w-[440px]";

  return (
    <section
      id="projects"
      style={{ ...surfaceStyle, paddingBlock: "var(--cms-section-py)" }}
      className="relative overflow-hidden"
    >
      <SectionPurpleBackdrop />
      <div className="relative z-10 mx-auto w-full max-w-[1680px] px-4 sm:px-6 lg:px-10">
        <SectionReveal>
          <EditorialCardFrame
            title={sectionConfig?.heading || "Selected builds & experiments"}
            description={
              sectionConfig?.description ||
              "Projects spanning Artificial Intelligence, web applications, and technical exploration."
            }
          >
            {/* Centered Filter Controls & All Projects Link */}
            <div className="mt-8 mb-9 flex flex-wrap items-center justify-center gap-2.5">
              {projects.length > 0 && (
                <>
                  <div
                    className="flex flex-wrap justify-center gap-2"
                    role="tablist"
                    aria-label="Filter projects by category"
                  >
                    {categories.map((cat) => {
                      const active = selectedCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setSelectedCategory(cat)}
                          className={`inline-flex items-center rounded-full px-4 py-2 text-xs transition-all sm:text-[13px] ${
                            active
                              ? "bg-white font-semibold text-[#080808] shadow-[0_0_22px_rgba(255,255,255,0.28)]"
                              : "glass-nav-pill font-medium text-zinc-200 hover:text-white"
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setFeaturedOnly((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs transition-all sm:text-[13px] ${
                      featuredOnly
                        ? "bg-white font-semibold text-[#080808] shadow-[0_0_22px_rgba(255,255,255,0.28)]"
                        : "glass-nav-pill font-medium text-zinc-200 hover:text-white"
                    }`}
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${
                        featuredOnly ? "fill-[#080808] text-[#080808]" : ""
                      }`}
                    />
                    Featured Only
                  </button>
                </>
              )}

              <Link
                href="/projects"
                className="glass-nav-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium text-zinc-200 transition-all hover:text-white sm:text-[13px]"
              >
                All Projects
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Projects Cards Grid */}
            {filteredProjects.length === 0 ? (
              <div className="rounded-2xl border border-white/[0.08] bg-[#141417]/90 p-12 text-center text-sm text-zinc-400">
                {projects.length === 0
                  ? "Projects added through the Admin Dashboard will appear here."
                  : "No projects match the selected filters."}
              </div>
            ) : (
              <div className={fixedCardGridClass}>
                {filteredProjects.map((project, idx) => (
                  <SectionReveal
                    key={project._id}
                    delay={idx * 0.04}
                    className={fixedCardItemClass}
                  >
                    <article className="glass-card-hover group flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-[#141417]/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0a0a0c]">
                        <Image
                          src={optimizeCloudinaryUrl(
                            project.thumbnailUrl || "/images/project-placeholder.svg",
                            { width: 960, crop: "limit" }
                          )}
                          alt={project.title}
                          fill
                          unoptimized={Boolean(project.thumbnailUrl?.startsWith("/uploads/"))}
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#141417] via-black/20 to-transparent" />

                        <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-white/20 bg-black/75 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                            {project.category}
                          </span>
                          {project.featured && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-[#080808] shadow-[0_0_16px_rgba(255,255,255,0.35)]">
                              <Star className="h-3 w-3 fill-[#080808]" />
                              Featured
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => setActiveProject(project)}
                          aria-label={`Quick view ${project.title}`}
                          className="glass-nav-pill absolute bottom-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-xl text-white transition-transform hover:scale-105"
                        >
                          <Maximize2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="flex flex-1 flex-col p-6">
                        <div className="flex items-center justify-between gap-2 text-xs text-zinc-400">
                          <span className="inline-flex items-center gap-1.5 font-mono">
                            <Calendar className="h-3.5 w-3.5 text-zinc-300" />
                            {project.completionDate}
                          </span>
                        </div>

                        <h3 className="font-editorial mt-2.5 text-xl font-bold tracking-tight text-white">
                          <Link
                            href={`/projects/${project.slug}`}
                            className="transition-colors hover:text-zinc-300"
                          >
                            {project.title}
                          </Link>
                        </h3>

                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-400">
                          {project.summary}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {project.technologies.slice(0, 5).map((tech) => (
                            <span
                              key={tech}
                              className="rounded-lg border border-white/[0.09] bg-[#1b1b1f]/90 px-2.5 py-1 font-mono text-[11px] font-medium text-zinc-200"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-5">
                          <div className="flex items-center gap-2">
                            {project.githubUrl && (
                              <a
                                href={project.githubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="glass-nav-pill inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-zinc-200 transition-colors hover:text-white"
                              >
                                <GithubIcon className="h-3.5 w-3.5" />
                                Code
                              </a>
                            )}
                            {project.liveDemoUrl && (
                              <a
                                href={project.liveDemoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="silver-glow-btn inline-flex min-h-9 items-center gap-1.5 rounded-full bg-white px-3.5 text-xs font-semibold text-[#080808] transition-all hover:bg-zinc-200"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                                Live Demo
                              </a>
                            )}
                          </div>

                          <Link
                            href={`/projects/${project.slug}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-200 hover:text-white hover:underline"
                          >
                            Details
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  </SectionReveal>
                ))}
              </div>
            )}
          </EditorialCardFrame>
        </SectionReveal>
      </div>

      {/* Monochrome Glass Project Detail Modal */}
      <AnimatePresence>
        {activeProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-modal-title"
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[28px] border border-white/15 bg-[#0e0e11]/95 p-6 text-white shadow-2xl backdrop-blur-2xl sm:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="rounded-full border border-white/20 bg-white/[0.06] px-3 py-1 text-xs font-semibold text-zinc-200">
                    {activeProject.category} · {activeProject.completionDate}
                  </span>
                  <h3
                    id="project-modal-title"
                    className="font-editorial mt-3 text-2xl font-bold text-white"
                  >
                    {activeProject.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  aria-label="Close project details"
                  className="glass-nav-pill flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-zinc-200 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="relative mt-5 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#080808]">
                <Image
                  src={optimizeCloudinaryUrl(
                    activeProject.thumbnailUrl || "/images/project-placeholder.svg",
                    { width: 1280, crop: "limit" }
                  )}
                  alt={activeProject.title}
                  fill
                  unoptimized={Boolean(activeProject.thumbnailUrl?.startsWith("/uploads/"))}
                  sizes="(max-width: 768px) 95vw, 640px"
                  className="object-cover"
                />
              </div>

              <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-zinc-300 sm:text-base">
                {activeProject.description}
              </p>

              {activeProject.highlights.length > 0 && (
                <div className="mt-5 rounded-2xl border border-white/10 bg-[#141417]/95 p-5">
                  <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-200">
                    <FolderGit2 className="h-4 w-4 text-white" />
                    Key Highlights
                  </h4>
                  <ul className="mt-3 space-y-2 text-sm text-zinc-300">
                    {activeProject.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-white/80" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-5 flex flex-wrap gap-2">
                {activeProject.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-white/[0.09] bg-[#1b1b1f]/90 px-3 py-1 font-mono text-xs font-medium text-zinc-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                <div className="flex flex-wrap gap-3">
                  {activeProject.githubUrl && (
                    <a
                      href={activeProject.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="glass-nav-pill inline-flex min-h-10 items-center gap-2 rounded-full px-5 text-xs font-semibold text-white"
                    >
                      <GithubIcon className="h-4 w-4" />
                      GitHub Repository
                    </a>
                  )}
                  {activeProject.liveDemoUrl && (
                    <a
                      href={activeProject.liveDemoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="silver-glow-btn inline-flex min-h-10 items-center gap-2 rounded-full bg-white px-5 text-xs font-bold text-[#080808] hover:bg-zinc-200"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Open Live Demo
                    </a>
                  )}
                </div>

                <Link
                  href={`/projects/${activeProject.slug}`}
                  className="inline-flex min-h-10 items-center gap-1.5 text-xs font-bold text-zinc-200 hover:text-white hover:underline"
                >
                  Open Full Page
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
