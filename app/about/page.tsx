import type { Metadata } from "next";
import { About } from "@/components/About";
import { PortfolioShell } from "@/components/PortfolioShell";
import { getPortfolioData } from "@/lib/portfolio-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Me",
  description: "Personal biography, academic focus areas, and career philosophy.",
};

export default async function AboutPage() {
  const data = await getPortfolioData();
  const sectionConfig = data.settings.sections.find((s) => s.key === "about");
  return (
    <PortfolioShell
      profile={data.profile}
      socialLinks={data.socialLinks}
      settings={data.settings}
      syncToken={data.syncToken}
    >
      <div className="pt-16">
        <About
          profile={data.profile}
          sectionConfig={sectionConfig}
          appearance={data.settings.appearance}
        />
      </div>
    </PortfolioShell>
  );
}
