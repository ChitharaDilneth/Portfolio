"use client";

import {
  Award,
  Calendar,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  Hourglass,
} from "lucide-react";
import { useEffect, useState } from "react";
import { EditorialCardFrame, SectionReveal } from "@/components/MotionPrimitives";
import { SectionPurpleBackdrop } from "@/components/SectionDividerBadge";
import { resolveAboutCardIcon, type AboutCardIconKey } from "@/lib/about-icons";
import {
  buildCloudinarySrcSet,
  optimizeCloudinaryUrl,
} from "@/lib/cloudinary-url";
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
  const visibleEducation = education.filter((item) => item.isVisible !== false);
  const visibleCertificates = certificates.filter(
    (cert) => cert.isVisible !== false
  );
  const [activeTab, setActiveTab] = useState<"education" | "certificates">(() =>
    visibleEducation.length === 0 && visibleCertificates.length > 0
      ? "certificates"
      : "education"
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

  if (visibleEducation.length === 0 && visibleCertificates.length === 0) {
    return null;
  }

  const { surfaceStyle } = resolveSectionSurface(sectionConfig);
  const headingText =
    sectionConfig?.heading?.trim() || "Education & Credentials";
  const descriptionText =
    sectionConfig?.description?.trim() ||
    "Academic background and ongoing learning journey.";

  const fixedCardGridClass = "mt-9 flex flex-wrap justify-center gap-5";
  const fixedCardItemClass =
    "w-full md:w-[calc(50%-0.625rem)] lg:w-[calc(33.333%-0.85rem)] max-w-[440px]";

  return (
    <section
      id="education"
      style={{ ...surfaceStyle, paddingBlock: "var(--cms-section-py)" }}
      className="relative overflow-hidden"
    >
      <SectionPurpleBackdrop />
      {attachCertificatesAnchor && (
        <span
          id="certificates"
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-0 h-px w-px"
        />
      )}
      <div className="relative z-10 mx-auto w-full max-w-[1680px] px-4 sm:px-6 lg:px-10">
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
              visibleEducation.length === 0 ? (
                <p className="mt-10 text-center text-sm text-zinc-400">
                  Academic education records added in the Admin Dashboard will appear here.
                </p>
              ) : (
                <div className={fixedCardGridClass}>
                  {visibleEducation.map((item, idx) => {
                    const fallbackKeys: AboutCardIconKey[] = [
                      "graduation-cap",
                      "school",
                      "course",
                    ];
                    const Icon = resolveAboutCardIcon(
                      item.iconKey,
                      fallbackKeys[idx % fallbackKeys.length]
                    );

                    const rawBadge = (item.badgeText || "").toLowerCase();
                    const isCompleted =
                      item.status === "Completed" ||
                      rawBadge.includes("completed") ||
                      rawBadge.includes("graduated");

                    const StatusIcon = isCompleted ? CheckCircle2 : Hourglass;
                    const statusIconClass = isCompleted
                      ? "h-3.5 w-3.5 shrink-0 text-emerald-400"
                      : "h-3.5 w-3.5 shrink-0 text-violet-300";

                    const rawDegree = item.degree?.trim() || "";
                    const isGenericEducation =
                      !rawDegree || rawDegree.toLowerCase() === "education";

                    const shortInstitution = item.institution
                      .replace(/\s*\([^)]*\)/g, "")
                      .trim();
                    const primaryTitle = isGenericEducation
                      ? item.institution
                      : rawDegree;
                    const subtitle = isGenericEducation
                      ? item.fieldOfStudy?.trim() ||
                        item.description?.trim() ||
                        item.location?.trim() ||
                        ""
                      : shortInstitution && shortInstitution !== "-"
                        ? shortInstitution
                        : item.description || item.fieldOfStudy || "";

                    const displayStatus =
                      item.status === "Completed" ? "Completed" : "Ongoing";
                    const start = item.startDate?.trim() || "";
                    const end = item.endDate?.trim() || "";
                    const periodLabel =
                      start && end ? `${start} — ${end}` : start || end;

                    const bottomLabel =
                      item.badgeText?.trim() ||
                      [displayStatus, periodLabel, item.gpaOrGrade?.trim()]
                        .filter(Boolean)
                        .join(" · ");

                    return (
                      <article
                        key={item._id}
                        className={`glass-card-hover ${fixedCardItemClass} flex flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.1] bg-[#151518]/95 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]`}
                      >
                        {item.coverImageUrl ? (
                          <>
                            <div className="relative h-48 w-full overflow-hidden border-b border-white/[0.08] bg-[#0c0c10]">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={optimizeCloudinaryUrl(item.coverImageUrl, {
                                  width: 480,
                                  crop: "limit",
                                })}
                                alt=""
                                aria-hidden="true"
                                loading="lazy"
                                className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-xl"
                              />
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={optimizeCloudinaryUrl(item.coverImageUrl, {
                                  width: 800,
                                  crop: "limit",
                                })}
                                srcSet={buildCloudinarySrcSet(item.coverImageUrl, [400, 640, 960])}
                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 440px"
                                alt={primaryTitle}
                                loading="lazy"
                                className="relative z-[1] h-full w-full object-contain p-3 transition-transform duration-500 hover:scale-[1.03]"
                              />
                            </div>

                            <div className="flex flex-1 flex-col justify-between px-6 pt-5 pb-6">
                              <div className="flex flex-col items-center">
                                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.14] bg-white/[0.06] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]">
                                  <Icon className="h-4.5 w-4.5" />
                                </div>
                                <h3 className="font-editorial text-lg font-bold leading-snug tracking-tight text-white sm:text-xl">
                                  {primaryTitle}
                                </h3>
                                {subtitle && (
                                  <p className="mt-2 text-xs leading-relaxed text-zinc-400 sm:text-[13px]">
                                    {subtitle}
                                  </p>
                                )}
                              </div>

                              <div className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
                                <StatusIcon className={statusIconClass} />
                                <span className="truncate">{bottomLabel}</span>
                              </div>
                            </div>
                          </>
                        ) : (
                          <div className="flex flex-1 flex-col justify-between px-6 py-7">
                            <div className="flex flex-col items-center">
                              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.14] bg-white/[0.06] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]">
                                <Icon className="h-5 w-5" />
                              </div>

                              <h3 className="font-editorial mt-4 text-lg font-bold leading-snug tracking-tight text-white sm:text-xl">
                                {primaryTitle}
                              </h3>

                              {subtitle && (
                                <p className="mt-2 text-xs leading-relaxed text-zinc-400 sm:text-[13px]">
                                  {subtitle}
                                </p>
                              )}
                            </div>

                            <div className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
                              <StatusIcon className={statusIconClass} />
                              <span className="truncate">{bottomLabel}</span>
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )
            ) : visibleCertificates.length === 0 ? (
              <p className="mt-10 text-center text-sm text-zinc-400">
                Certifications and courses added in the Admin Dashboard will appear here.
              </p>
            ) : (
              <div className={fixedCardGridClass}>
                {visibleCertificates.map((cert) => {
                  const hasCertPhoto =
                    cert.fileType !== "pdf" &&
                    Boolean(cert.fileUrl) &&
                    cert.fileUrl !== "/images/certificate-placeholder.svg";
                  return (
                    <article
                      key={cert._id}
                      className={`glass-card-hover ${fixedCardItemClass} flex flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.1] bg-[#151518]/95 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]`}
                    >
                      {hasCertPhoto ? (
                        <>
                          <div className="relative h-48 w-full overflow-hidden border-b border-white/[0.08] bg-[#0c0c10]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={optimizeCloudinaryUrl(cert.fileUrl, {
                                width: 480,
                                crop: "limit",
                              })}
                              alt=""
                              aria-hidden="true"
                              loading="lazy"
                              className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-xl"
                            />
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={optimizeCloudinaryUrl(cert.fileUrl, {
                                width: 800,
                                crop: "limit",
                              })}
                              srcSet={buildCloudinarySrcSet(cert.fileUrl, [400, 640, 960])}
                              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 440px"
                              alt={cert.name}
                              loading="lazy"
                              className="relative z-[1] h-full w-full object-contain p-3 transition-transform duration-500 hover:scale-[1.03]"
                            />
                          </div>

                          <div className="flex flex-1 flex-col justify-between px-6 pt-5 pb-6">
                            <div className="flex flex-col items-center">
                              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.14] bg-white/[0.06] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]">
                                <Award className="h-4.5 w-4.5" />
                              </div>
                              <h3 className="font-editorial text-lg font-bold leading-snug tracking-tight text-white sm:text-xl">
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
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-1 flex-col justify-between px-6 py-7">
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
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </EditorialCardFrame>
        </SectionReveal>
      </div>
    </section>
  );
}
