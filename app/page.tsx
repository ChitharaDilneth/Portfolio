import type { ReactNode } from "react";
import { About } from "@/components/About";
import { Certificates } from "@/components/Certificates";
import { Contact } from "@/components/Contact";
import { Education } from "@/components/Education";
import { Experience } from "@/components/Experience";
import { Hero } from "@/components/Hero";
import { PortfolioShell } from "@/components/PortfolioShell";
import { Projects } from "@/components/Projects";
import { SectionDividerBadge } from "@/components/SectionDividerBadge";
import { Skills } from "@/components/Skills";
import { getPortfolioData } from "@/lib/portfolio-data";
import type { SectionKey, SectionLayoutConfig } from "@/types/portfolio";

export const dynamic = "force-dynamic";

interface HomePageProps {
  searchParams: Promise<{ preview?: string; previewVersion?: string }>;
}

function resolveFeatureBadgeName(
  section: SectionLayoutConfig,
  aboutHeading?: string
): string {
  const eyebrow = section.eyebrow?.trim();
  switch (section.key) {
    case "hero":
      return eyebrow || "Introduction";
    case "about":
      return aboutHeading?.trim() || eyebrow || "About Me";
    case "education":
      return section.heading?.trim() || eyebrow || "Education & Credentials";
    case "skills":
      return eyebrow || "Technical Skills";
    case "projects":
      return eyebrow && eyebrow.toLowerCase() !== "projects"
        ? eyebrow
        : "Featured Projects";
    case "certificates":
      return eyebrow || "Certificates";
    case "experience":
      return eyebrow || "Experience & Activities";
    case "contact":
      return section.heading?.trim() || eyebrow || "Let's Connect";
    default:
      return eyebrow || section.heading || section.key;
  }
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const { preview, previewVersion } = await searchParams;
  const data = await getPortfolioData({
    includeDraftPreview: preview === "1",
    previewVersionId: previewVersion,
  });

  const { settings } = data;
  const orderedSections = [...settings.sections]
    .filter((s) => s.enabled)
    .sort((a, b) => a.order - b.order);
  const hasSeparateCertificatesSection = orderedSections.some(
    (s) => s.key === "certificates"
  );

  const visibleEducation = data.education.filter((e) => e.isVisible !== false);
  const visibleCertificates = data.certificates.filter(
    (c) => c.isVisible !== false
  );
  const visibleSkills = data.skills.filter((s) => s.isVisible !== false);

  const renderedEntries: Array<{
    key: SectionKey;
    featureLabel: string;
    bgColor: string;
    node: ReactNode;
  }> = [];

  for (const section of orderedSections) {
    const bgColor =
      section.key === "about"
        ? data.profile.aboutConfig?.outerBackground ||
          section.backgroundColor ||
          "#F5F6F7"
        : section.backgroundColor || "#F5F6F7";

    switch (section.key) {
      case "hero":
        renderedEntries.push({
          key: "hero",
          featureLabel: resolveFeatureBadgeName(section, data.profile.aboutHeading),
          bgColor,
          node: (
            <Hero
              key="hero"
              profile={data.profile}
              socialLinks={data.socialLinks}
              education={visibleEducation}
              skills={visibleSkills}
              appearance={settings.appearance}
              sectionConfig={section}
            />
          ),
        });
        break;
      case "about":
        if (data.profile.aboutConfig?.sectionEnabled !== false) {
          renderedEntries.push({
            key: "about",
            featureLabel: resolveFeatureBadgeName(section, data.profile.aboutHeading),
            bgColor,
            node: (
              <About
                key="about"
                profile={data.profile}
                sectionConfig={section}
                appearance={settings.appearance}
              />
            ),
          });
        }
        break;
      case "education":
        if (
          visibleEducation.length > 0 ||
          (!hasSeparateCertificatesSection && visibleCertificates.length > 0)
        ) {
          renderedEntries.push({
            key: "education",
            featureLabel: resolveFeatureBadgeName(section),
            bgColor,
            node: (
              <Education
                key="education"
                education={visibleEducation}
                certificates={visibleCertificates}
                sectionConfig={section}
                appearance={settings.appearance}
                attachCertificatesAnchor={!hasSeparateCertificatesSection}
              />
            ),
          });
        }
        break;
      case "skills":
        if (visibleSkills.length > 0) {
          renderedEntries.push({
            key: "skills",
            featureLabel: resolveFeatureBadgeName(section),
            bgColor,
            node: (
              <Skills
                key="skills"
                skills={visibleSkills}
                sectionConfig={section}
                appearance={settings.appearance}
              />
            ),
          });
        }
        break;
      case "projects":
        renderedEntries.push({
          key: "projects",
          featureLabel: resolveFeatureBadgeName(section),
          bgColor,
          node: (
            <Projects
              key="projects"
              projects={data.projects}
              sectionConfig={section}
              appearance={settings.appearance}
            />
          ),
        });
        break;
      case "certificates":
        if (visibleCertificates.length > 0) {
          renderedEntries.push({
            key: "certificates",
            featureLabel: resolveFeatureBadgeName(section),
            bgColor,
            node: (
              <Certificates
                key="certificates"
                certificates={visibleCertificates}
                sectionConfig={section}
                appearance={settings.appearance}
              />
            ),
          });
        }
        break;
      case "experience":
        if (data.experiences.length > 0) {
          renderedEntries.push({
            key: "experience",
            featureLabel: resolveFeatureBadgeName(section),
            bgColor,
            node: (
              <Experience
                key="experience"
                experiences={data.experiences}
                sectionConfig={section}
                appearance={settings.appearance}
              />
            ),
          });
        }
        break;
      case "contact":
        renderedEntries.push({
          key: "contact",
          featureLabel: resolveFeatureBadgeName(section),
          bgColor,
          node: (
            <Contact
              key="contact"
              profile={data.profile}
              socialLinks={data.socialLinks}
              sectionConfig={section}
            />
          ),
        });
        break;
      default:
        break;
    }
  }

  return (
    <PortfolioShell
      profile={data.profile}
      socialLinks={data.socialLinks}
      settings={settings}
      isPreviewMode={data.isPreviewMode}
      syncToken={data.syncToken}
    >
      {renderedEntries.map((entry, idx) => (
        <div key={`wrap-${entry.key}`}>
          {idx > 0 && (
            <SectionDividerBadge
              sectionKey={entry.key}
              featureName={entry.featureLabel}
              backgroundColor={entry.bgColor}
              isAfterHero={renderedEntries[idx - 1]?.key === "hero"}
            />
          )}
          {entry.node}
        </div>
      ))}
    </PortfolioShell>
  );
}
