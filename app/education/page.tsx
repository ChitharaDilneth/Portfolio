import type { Metadata } from "next";
import { Education } from "@/components/Education";
import { PortfolioShell } from "@/components/PortfolioShell";
import { getPortfolioData } from "@/lib/portfolio-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Education",
  description: "Academic qualifications, degree programmes, and academic achievements.",
};

export default async function EducationPage() {
  const data = await getPortfolioData();
  const sectionConfig = data.settings.sections.find((s) => s.key === "education");
  return (
    <PortfolioShell
      profile={data.profile}
      socialLinks={data.socialLinks}
      settings={data.settings}
      syncToken={data.syncToken}
    >
      <div className="pt-16">
        <Education
          education={data.education}
          certificates={data.certificates}
          sectionConfig={sectionConfig}
          appearance={data.settings.appearance}
        />
      </div>
    </PortfolioShell>
  );
}
