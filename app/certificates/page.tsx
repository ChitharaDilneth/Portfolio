import type { Metadata } from "next";
import { Certificates } from "@/components/Certificates";
import { PortfolioShell } from "@/components/PortfolioShell";
import { getPortfolioData } from "@/lib/portfolio-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Certificates & Achievements",
  description: "Verified technical certifications and academic credentials.",
};

export default async function CertificatesPage() {
  const data = await getPortfolioData();
  const sectionConfig = data.settings.sections.find((s) => s.key === "certificates");
  return (
    <PortfolioShell
      profile={data.profile}
      socialLinks={data.socialLinks}
      settings={data.settings}
      syncToken={data.syncToken}
    >
      <div className="pt-16">
        <Certificates
          certificates={data.certificates}
          sectionConfig={sectionConfig}
          appearance={data.settings.appearance}
        />
      </div>
    </PortfolioShell>
  );
}
