import type { Metadata } from "next";
import { Contact } from "@/components/Contact";
import { PortfolioShell } from "@/components/PortfolioShell";
import { getPortfolioData } from "@/lib/portfolio-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact form and direct channels for recruiters and engineering teams.",
};

export default async function ContactPage() {
  const data = await getPortfolioData();
  const sectionConfig = data.settings.sections.find((s) => s.key === "contact");
  return (
    <PortfolioShell
      profile={data.profile}
      socialLinks={data.socialLinks}
      settings={data.settings}
      syncToken={data.syncToken}
    >
      <div className="pt-16">
        <Contact
          profile={data.profile}
          socialLinks={data.socialLinks}
          sectionConfig={sectionConfig}
        />
      </div>
    </PortfolioShell>
  );
}
