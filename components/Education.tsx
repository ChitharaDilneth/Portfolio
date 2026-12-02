"use client";

import {
  Award,
  Calendar,
  ExternalLink,
  GraduationCap,
  Landmark,
  Layers,
  Target,
} from "lucide-react";
import { useEffect, useState } from "react";
import { EditorialCardFrame, SectionReveal } from "@/components/MotionPrimitives";
import { resolveAboutCardIcon, type AboutCardIconKey } from "@/lib/about-icons";
import { resolveSectionSurface } from "@/lib/section-styles";
import type {
  AppearanceSettings,
  CertificateDTO,
  EducationDTO,
  SectionLayoutConfig,
} from "@/types/portfolio";

interface EducationProps {
  education: EducationDTO[];
  certificates?: CertificateDTO[];
  sectionConfig?: SectionLayoutConfig;
  appearance?: AppearanceSettings;
  attachCertificatesAnchor?: boolean;
}

export function Education({
  education,
  certificates = [],
  sectionConfig,
  attachCertificatesAnchor = false,
}: EducationProps) {
  const [activeTab, setActiveTab] = useState<"education" | "certificates">(
    "education"
  );

  useEffect(() => {
    const syncFromHash = () => {
      if (window.location.hash === "#certificates") {
        setActiveTab("certificates");
      } else if (window.location.hash === "#education") {
        setActiveTab("education");
      }
    };
    const handleAnchorClick = (e: MouseEvent) => {
      const link = (e.target as HTMLElement | null)?.closest("a[href]");
      const href = link?.getAttribute("href") || "";
      if (href.endsWith("#certificates")) {
        setActiveTab("certificates");
      } else if (href.endsWith("#education")) {
        setActiveTab("education");
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    document.addEventListener("click", handleAnchorClick);
    return () => {
      window.removeEventListener("hashchange", syncFromHash);
      document.removeEventListener("click", handleAnchorClick);
    };
  }, []);

  if (education.length === 0 && certificates.length === 0) return null;

  const { surfaceStyle } = resolveSectionSurface(sectionConfig);
  const headingText =
    sectionConfig?.heading?.trim() || "Education & Credentials";
  const descriptionText =
    sectionConfig?.description?.trim() ||
    "Academic background and ongoing learning journey.";

  const eduGridClass =
    education.length === 1
      ? "w-full grid-cols-1"
      : education.length === 2
        ? "w-full grid-cols-1 md:grid-cols-2"
        : "w-full grid-cols-1 md:grid-cols-3";

  const certGridClass =
    certificates.length === 1
      ? "w-full grid-cols-1"
      : certificates.length === 2
        ? "w-full grid-cols-1 md:grid-cols-2"
        : "w-full grid-cols-1 md:grid-cols-3";

  return (
    <section
      id="education"
      style={{ ...surfaceStyle, paddingBlock: "var(--cms-section-py)" }}
      className="relative border-b border-black/[0.06]"
    >
      {attachCertificatesAnchor && (
        <span
          id="certificates"
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-0 h-px w-px"
        />
      )}
      <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-6 lg:px-10">
        <SectionReveal>
          <EditorialCardFrame title={headingText} description={descriptionText}>
            {/* Tab Switcher Capsule */}
            <div className="mt-8 flex justify-center">
              <div
                role="tablist"
                aria-label="Education and credentials tabs"
                className="inline-flex flex-wrap items-center justify-center rounded-full border border-white/[0.12] bg-[#141417] p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "education"}
                  onClick={() => setActiveTab("education")}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs transition-all sm:text-sm ${activeTab === "education"
                    ? "bg-white font-semibold text-[#080808] shadow-[0_0_24px_rgba(255,255,255,0.28)]"
                    : "font-medium text-zinc-300 hover:text-white"
                    }`}
                >
                  <GraduationCap className="h-4 w-4" />
                  Academic Education
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "certificates"}
                  onClick={() => setActiveTab("certificates")}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs transition-all sm:text-sm ${activeTab === "certificates"
                    ? "bg-white font-semibold text-[#080808] shadow-[0_0_24px_rgba(255,255,255,0.28)]"
                    : "font-medium text-zinc-300 hover:text-white"
                    }`}
                >
                  <Award className="h-4 w-4" />
                  Certifications &amp; Courses
                </button>
              </div>
            </div>

            {/* Active Tab Cards */}
            {activeTab === "education" ? (
              education.length === 0 ? (
                <p className="mt-10 text-center text-sm text-zinc-400">
                  Academic education records added in the Admin Dashboard will appear here.
                </p>
              ) : (
                <div className={`mt-9 grid gap-5 ${eduGridClass}`}>
                  {education.map((item, idx) => {
                    const fallbackKeys: AboutCardIconKey[] = [
                      "graduation-cap",
                      "laptop",
                      "book-open",
                    ];
                    const Icon = resolveAboutCardIcon(
                      item.iconKey,
                      fallbackKeys[idx % fallbackKeys.length]
                    );
                    const BadgeIcon =
                      idx === 0 ? Landmark : idx === 1 ? Target : Layers;

                    const shortInstitution = item.institution
                      .replace(/\s*\([^)]*\)/g, "")
                      .trim();
                    const subtitle =
                      shortInstitution && shortInstitution !== "-"
                        ? shortInstitution
                        : item.description || item.fieldOfStudy || "";
                    const bottomLabel =
                      item.badgeText?.trim() ||
                      (item.gpaOrGrade?.trim()
                        ? `${item.status} · ${item.gpaOrGrade.trim()}`
                        : item.startDate && item.endDate
                          ? `${item.status} · ${item.startDate} — ${item.endDate}`
                          : item.status);

                    return (
                      <article
                        key={item._id}
                        className="glass-card-hover flex h-full flex-col items-center justify-between rounded-2xl border border-white/[0.1] bg-[#151518]/95 px-6 py-7 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                      >
                        <div className="flex flex-col items-center">
                          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.14] bg-white/[0.06] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]">
                            <Icon className="h-5 w-5" />
                          </div>

                          <h3 className="font-editorial mt-4 text-lg font-bold leading-snug tracking-tight text-white sm:text-xl">
                            {item.degree}
                          </h3>

                          {subtitle && (
                            <p className="mt-2 text-xs leading-relaxed text-zinc-400 sm:text-[13px]">
                              {subtitle}
                            </p>
                          )}
                        </div>

                        <div className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
                          <BadgeIcon className="h-3.5 w-3.5 shrink-0 text-zinc-300" />
                          <span className="truncate">{bottomLabel}</span>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )
            ) : certificates.length === 0 ? (
              <p className="mt-10 text-center text-sm text-zinc-400">
                Certifications and courses added in the Admin Dashboard will appear here.
              </p>
            ) : (
              <div className={`mt-9 grid gap-5 ${certGridClass}`}>
                {certificates.map((cert) => (
                  <article
                    key={cert._id}
                    className="glass-card-hover flex h-full flex-col items-center justify-between rounded-2xl border border-white/[0.1] bg-[#151518]/95 px-6 py-7 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                  >
                    <div className="flex flex-col items-center">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.14] bg-white/[0.06] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]">
                        <Award className="h-5 w-5" />
                      </div>

                      <h3 className="font-editorial mt-4 text-lg font-bold leading-snug tracking-tight text-white sm:text-xl">
                        {cert.name}
                      </h3>

                      <p className="mt-2 text-xs leading-relaxed text-zinc-400 sm:text-[13px]">
                        {cert.issuingOrganization}
                      </p>
                    </div>

                    <div className="mt-6 flex w-full items-center justify-between gap-2 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
                      <span className="inline-flex items-center gap-1.5 truncate">
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-zinc-300" />
                        <span>{cert.issueDate}</span>
                      </span>
                      {cert.verificationUrl ? (
                        <a
                          href={cert.verificationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex shrink-0 items-center gap-1 font-semibold text-white hover:underline"
                        >
                          Verify
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : cert.fileUrl ? (
                        <a
                          href={cert.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex shrink-0 items-center gap-1 font-semibold text-white hover:underline"
                        >
                          View
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </EditorialCardFrame>
        </SectionReveal>
      </div>
    </section>
  );
}
