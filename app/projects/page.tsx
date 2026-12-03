import type { Metadata } from "next";
import { PortfolioShell } from "@/components/PortfolioShell";
import { Projects } from "@/components/Projects";
import { getPortfolioData } from "@/lib/portfolio-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Projects",
  description: "Full-stack web applications, backend tools, and software engineering projects.",
};

export default async function ProjectsPage() {
  const data = await getPortfolioData();
  const sectionConfig = data.settings.sections.find((s) => s.key === "projects");
  return (
    <PortfolioShell
      profile={data.profile}
      socialLinks={data.socialLinks}
      settings={data.settings}
      syncToken={data.syncToken}
    >
      <div className="pt-16">
        <Projects
          projects={data.projects}
          sectionConfig={sectionConfig}
          appearance={data.settings.appearance}
        />
      </div>
    </PortfolioShell>
  );
}
