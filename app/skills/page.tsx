import type { Metadata } from "next";
import { PortfolioShell } from "@/components/PortfolioShell";
import { Skills } from "@/components/Skills";
import { getPortfolioData } from "@/lib/portfolio-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Technical Skills",
  description: "Programming languages, frontend, backend, databases, and engineering tools.",
};

export default async function SkillsPage() {
  const data = await getPortfolioData();
  const sectionConfig = data.settings.sections.find((s) => s.key === "skills");
  return (
    <PortfolioShell
      profile={data.profile}
      socialLinks={data.socialLinks}
      settings={data.settings}
      syncToken={data.syncToken}
    >
      <div className="pt-16">
        <Skills
          skills={data.skills}
          sectionConfig={sectionConfig}
          appearance={data.settings.appearance}
        />
      </div>
    </PortfolioShell>
  );
}
