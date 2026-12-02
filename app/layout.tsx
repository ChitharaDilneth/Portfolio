import type { Metadata } from "next";
import {
  DM_Sans,
  Fira_Code,
  Inter,
  JetBrains_Mono,
  Playfair_Display,
  Plus_Jakarta_Sans,
  Space_Grotesk,
} from "next/font/google";
import { Providers } from "@/components/Providers";
import { getSiteSettingsForMetadata } from "@/lib/portfolio-data";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-playfair",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const firaCode = Fira_Code({
  subsets: ["latin"],
  variable: "--font-fira-code",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettingsForMetadata();
  const { seo } = settings;

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: seo.siteTitle || "Personal Career Portfolio",
      template: `%s | ${seo.siteTitle || "Personal Career Portfolio"}`,
    },
    description: seo.siteDescription,
    keywords: seo.keywords,
    icons: seo.faviconUrl ? { icon: seo.faviconUrl } : undefined,
    openGraph: {
      type: "website",
      locale: "en_US",
      url: siteUrl,
      title: seo.siteTitle,
      description: seo.siteDescription,
      siteName: seo.siteTitle,
      images: seo.ogImageUrl ? [{ url: seo.ogImageUrl }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: seo.siteTitle,
      description: seo.siteDescription,
      images: seo.ogImageUrl ? [seo.ogImageUrl] : undefined,
    },
    robots: {
      index: settings.visibility.siteVisible && !settings.visibility.maintenanceMode,
      follow: settings.visibility.siteVisible && !settings.visibility.maintenanceMode,
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${inter.variable} ${spaceGrotesk.variable} ${dmSans.variable} ${playfairDisplay.variable} ${jetbrainsMono.variable} ${firaCode.variable} h-full scroll-smooth`}
    >
      <body className="flex min-h-full flex-col bg-[#080808] font-sans text-white antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
