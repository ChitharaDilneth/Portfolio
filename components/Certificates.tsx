"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Award, Calendar, ExternalLink, Eye, FileText, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { SectionHeader, SectionReveal } from "@/components/MotionPrimitives";
import { SectionPurpleBackdrop } from "@/components/SectionDividerBadge";
import { optimizeCloudinaryUrl } from "@/lib/cloudinary-url";
import { resolveGlassCardClass, resolveSectionSurface } from "@/lib/section-styles";
import type {
  AppearanceSettings,
  CertificateDTO,
  SectionLayoutConfig,
} from "@/types/portfolio";

interface CertificatesProps {
  certificates: CertificateDTO[];
  sectionConfig?: SectionLayoutConfig;
  appearance?: AppearanceSettings;
}

export function Certificates({
  certificates,
  sectionConfig,
  appearance,
}: CertificatesProps) {
  const [previewCert, setPreviewCert] = useState<CertificateDTO | null>(null);
  const { surfaceStyle } = resolveSectionSurface(sectionConfig);
  const cardCls = resolveGlassCardClass(appearance);

  const visibleCertificates = certificates.filter(
    (cert) => cert.isVisible !== false
  );

  if (visibleCertificates.length === 0) return null;

  return (
    <section
      id="certificates"
      style={{ ...surfaceStyle, paddingBlock: "var(--cms-section-py)" }}
      className="relative overflow-hidden"
    >
      <SectionPurpleBackdrop />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionReveal>
          <SectionHeader
            eyebrow={sectionConfig?.eyebrow || "Certificates & Achievements"}
            title={
              sectionConfig?.heading || "Verified credentials & milestones"
            }
            description={
              sectionConfig?.description ||
              "Courses, certifications, and recognitions managed from the CMS."
            }
          />
        </SectionReveal>

        <div className="flex flex-wrap justify-center gap-6">
          {visibleCertificates.map((cert, idx) => (
            <SectionReveal
              key={cert._id}
              delay={idx * 0.05}
              className="w-full md:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)] max-w-[420px]"
            >
              <article className={`${cardCls} flex h-full flex-col overflow-hidden rounded-3xl`}>
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/10 bg-[#111111]">
                  {cert.fileType === "pdf" ? (
                    <div className="flex h-full flex-col items-center justify-center gap-2 bg-[#111111] p-6 text-center text-white">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--cms-accent)]/40 bg-[var(--cms-accent)]/15 text-[var(--cms-accent-light)]">
                        <FileText className="h-6 w-6" />
                      </div>
                      <span className="text-xs font-semibold text-zinc-300">
                        PDF Credential Document
                      </span>
                    </div>
                  ) : (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={optimizeCloudinaryUrl(
                          cert.fileUrl || "/images/certificate-placeholder.svg",
                          { width: 480, crop: "limit" }
                        )}
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                        className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-xl"
                      />
                      <Image
                        src={optimizeCloudinaryUrl(
                          cert.fileUrl || "/images/certificate-placeholder.svg",
                          { width: 880, crop: "limit" }
                        )}
                        alt={cert.name}
                        fill
                        unoptimized={Boolean(cert.fileUrl?.startsWith("/uploads/"))}
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="relative z-[1] object-contain p-2"
                      />
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setPreviewCert(cert)}
                    aria-label={`Preview ${cert.name}`}
                    className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/80 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:border-[var(--cms-accent)] hover:bg-[var(--cms-accent)]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview
                  </button>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--cms-accent-light)]">
                      <Award className="h-3.5 w-3.5 text-[var(--cms-accent)]" />
                      {cert.issuingOrganization}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-zinc-400">
                      <Calendar className="h-3 w-3" />
                      {cert.issueDate}
                    </span>
                  </div>

                  <h3 className="mt-2.5 text-lg font-bold text-white">
                    {cert.name}
                  </h3>

                  {cert.credentialId && (
                    <p className="mt-1 font-mono text-xs text-zinc-500">
                      ID: {cert.credentialId}
                    </p>
                  )}

                  {cert.description && (
                    <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                      {cert.description}
                    </p>
                  )}

                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                    <button
                      type="button"
                      onClick={() => setPreviewCert(cert)}
                      className="text-xs font-semibold text-zinc-200 transition-colors hover:text-[var(--cms-accent-light)]"
                    >
                      View Certificate
                    </button>

                    {cert.verificationUrl && (
                      <a
                        href={cert.verificationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-bold text-[var(--cms-accent-light)] hover:underline"
                      >
                        Verify Credential
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            </SectionReveal>
          ))}
        </div>
      </div>

      {/* Glass Certificate Preview Modal */}
      <AnimatePresence>
        {previewCert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewCert(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              className="w-full max-w-3xl overflow-hidden rounded-3xl border border-white/15 bg-[#111111]/95 p-6 text-white shadow-2xl backdrop-blur-2xl"
            >
              <div className="flex items-start justify-between gap-4 pb-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--cms-accent-light)]">
                    {previewCert.issuingOrganization} · {previewCert.issueDate}
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-white">
                    {previewCert.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewCert(null)}
                  aria-label="Close certificate preview"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-zinc-300 hover:border-[var(--cms-accent)] hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {previewCert.fileType === "pdf" ? (
                <div className="h-[60vh] w-full overflow-hidden rounded-2xl border border-white/15">
                  <iframe
                    src={previewCert.fileUrl}
                    title={previewCert.name}
                    className="h-full w-full"
                  />
                </div>
              ) : (
                <div className="relative aspect-[16/11] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#080808]">
                  <Image
                    src={optimizeCloudinaryUrl(previewCert.fileUrl, {
                      width: 1400,
                      crop: "limit",
                    })}
                    alt={previewCert.name}
                    fill
                    unoptimized={Boolean(previewCert.fileUrl?.startsWith("/uploads/"))}
                    sizes="(max-width: 768px) 95vw, 760px"
                    className="object-contain"
                  />
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <a
                  href={previewCert.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 text-xs font-semibold text-white hover:border-[var(--cms-accent)]"
                >
                  Open Original File
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                {previewCert.verificationUrl && (
                  <a
                    href={previewCert.verificationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="silver-glow-btn inline-flex min-h-10 items-center gap-2 rounded-full bg-white px-5 text-xs font-bold text-[#080808] hover:bg-zinc-200"
                  >
                    Verify Official Credential
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
