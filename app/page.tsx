import { About } from "@/components/About";
import { Certificates } from "@/components/Certificates";
import { Contact } from "@/components/Contact";
import { Education } from "@/components/Education";
import { Experience } from "@/components/Experience";
import { Hero } from "@/components/Hero";
import { PortfolioShell } from "@/components/PortfolioShell";
import { Projects } from "@/components/Projects";
import { Skills } from "@/components/Skills";
import { getPortfolioData } from "@/lib/portfolio-data";

export const dynamic = "force-dynamic";

interface HomePageProps {
  searchParams: Promise<{ preview?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const { preview } = await searchParams;
  const data = await getPortfolioData({
    includeDraftPreview: preview === "1",
  });

  const { settings } = data;
  const orderedSections = [...settings.sections]
    .filter((s) => s.enabled)
    .sort((a, b) => a.order - b.order);
  const hasSeparateCertificatesSection = orderedSections.some(
    (s) => s.key === "certificates"
  );

  return (
    <PortfolioShell
      profile={data.profile}
      socialLinks={data.socialLinks}
      settings={settings}
      isPreviewMode={data.isPreviewMode}
    >
      {orderedSections.map((section) => {
        switch (section.key) {
          case "hero":
            return (
              <Hero
                key="hero"
                profile={data.profile}
                socialLinks={data.socialLinks}
                education={data.education}
                skills={data.skills}
                appearance={settings.appearance}
                sectionConfig={section}
              />
            );
          case "about":
            return (
              <About
                key="about"
                profile={data.profile}
                sectionConfig={section}
                appearance={settings.appearance}
              />
            );
          case "education":
            return (
              <Education
                key="education"
                education={data.education}
                certificates={data.certificates}
                sectionConfig={section}
                appearance={settings.appearance}
                attachCertificatesAnchor={!hasSeparateCertificatesSection}
              />
            );
          case "skills":
            return (
              <Skills
                key="skills"
                skills={data.skills}
                sectionConfig={section}
                appearance={settings.appearance}
              />
            );
          case "projects":
            return (
              <Projects
                key="projects"
                projects={data.projects}
                sectionConfig={section}
                appearance={settings.appearance}
              />
            );
          case "certificates":
            return (
              <Certificates
                key="certificates"
                certificates={data.certificates}
                sectionConfig={section}
                appearance={settings.appearance}
              />
            );
          case "experience":
            return (
              <Experience
                key="experience"
                experiences={data.experiences}
                sectionConfig={section}
                appearance={settings.appearance}
              />
            );
          case "contact":
            return (
              <Contact
                key="contact"
                profile={data.profile}
                socialLinks={data.socialLinks}
                sectionConfig={section}
              />
            );
          default:
            return null;
        }
      })}
    </PortfolioShell>
  );
}
