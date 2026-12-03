"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Download, Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { optimizeCloudinaryUrl } from "@/lib/cloudinary-url";
import { DEFAULT_SITE_SETTINGS } from "@/lib/default-data";
import type { NavItemConfig } from "@/types/portfolio";

interface NavbarProps {
  initials: string;
  fullName: string;
  logoUrl?: string;
  cvUrl?: string;
  navigation?: NavItemConfig[];
}

export function Navbar({
  initials,
  fullName,
  logoUrl,
  cvUrl,
  navigation = DEFAULT_SITE_SETTINGS.navigation,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("home");
  const pathname = usePathname();
  const isHome = pathname === "/";

  const visibleNav = navigation
    .filter((item) => item.enabled)
    .sort((a, b) => a.order - b.order);

  const pillLinks = visibleNav.filter(
    (item) => item.id !== "home" && item.id !== "contact"
  );
  const contactNav = visibleNav.find((item) => item.id === "contact");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!isHome) return;

    const sectionIds = [
      "home",
      "about",
      "education",
      "skills",
      "projects",
      "certificates",
      "experience",
      "contact",
    ];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: [0.1, 0.3, 0.6] }
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [isHome]);

  const isNavItemActive = (item: NavItemConfig) => {
    if (!isHome) {
      return pathname === item.href.replace("/#", "/");
    }
    const hashId = item.href.split("#")[1];
    return hashId ? activeSection === hashId : false;
  };

  const cleanInitials = initials.replace(/[<>/]/g, "").trim() || initials;
  const isTransparentHeroBar = isHome && !scrolled;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${isTransparentHeroBar
          ? "bg-transparent py-4"
          : "border-b border-white/10 bg-[#080808]/92 py-3 shadow-xl backdrop-blur-xl"
        }`}
    >
      <nav
        aria-label="Primary navigation"
        className="flex h-12 w-full items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        {/* Left Brand Mark: < INITIALS / > */}
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          {logoUrl ? (
            <div className="relative h-9 w-9 overflow-hidden rounded-xl border border-black/10 bg-white/80 p-1">
              <Image
                src={optimizeCloudinaryUrl(logoUrl, { width: 120, crop: "limit" })}
                alt={fullName}
                fill
                unoptimized={Boolean(logoUrl.startsWith("/uploads/"))}
                sizes="36px"
                className="object-contain"
              />
            </div>
          ) : (
            <span
              className={`font-mono text-lg font-extrabold tracking-tight transition-opacity group-hover:opacity-75 ${isTransparentHeroBar ? "light-selection text-[#080808]" : "text-white"
                }`}
            >
              &lt; {cleanInitials} / &gt;
            </span>
          )}
        </Link>

        {/* Right Desktop Glossy Pill Navigation — evenly spaced across the full width of the black panel */}
        <ul className="hidden items-center justify-between gap-1 lg:flex lg:w-[calc(50vw-3.5rem)]">
          {pillLinks.map((item) => {
            const active = isNavItemActive(item);
            return (
              <li key={item.id} className="shrink-0">
                <Link
                  href={item.href}
                  className={`glass-nav-pill inline-flex h-8 items-center whitespace-nowrap rounded-full px-2 text-[9px] font-semibold uppercase tracking-wide text-white transition-all xl:h-9 xl:px-3 xl:text-[10.5px] 2xl:px-3.5 2xl:text-[11px] ${active ? "border-white/60 ring-1 ring-white/30" : ""
                    }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}

          {contactNav && (
            <li className="shrink-0">
              <Link
                href={contactNav.href}
                style={{ borderRadius: "var(--cms-btn-radius)" }}
                className="inline-flex h-8 shrink-0 items-center whitespace-nowrap bg-white px-2.5 text-[9px] font-bold uppercase tracking-wide text-[#080808] shadow-[0_4px_16px_rgba(255,255,255,0.2)] transition-all hover:bg-zinc-200 xl:h-9 xl:px-4 xl:text-[10.5px] 2xl:px-5 2xl:text-[11px]"
              >
                {contactNav.label === "Contact" ? "Contact Me" : contactNav.label}
              </Link>
            </li>
          )}

          <li className="shrink-0">
            {cvUrl ? (
              <a
                href={cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                download
                aria-label="Download CV"
                title="Download CV"
                className="glass-nav-pill inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white transition-all xl:h-9 xl:w-9"
              >
                <Download className="h-3.5 w-3.5 xl:h-4 xl:w-4" />
              </a>
            ) : (
              <Link
                href="/#contact"
                aria-label="Request CV"
                title="Request CV"
                className="glass-nav-pill inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white transition-all xl:h-9 xl:w-9"
              >
                <Download className="h-3.5 w-3.5 xl:h-4 xl:w-4" />
              </Link>
            )}
          </li>
        </ul>

        {/* Mobile / Tablet Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border transition-colors lg:hidden ${isTransparentHeroBar
              ? "border-black/15 bg-white/85 text-[#080808]"
              : "border-white/15 bg-white/10 text-white"
            }`}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="mx-3 mt-2 overflow-hidden rounded-2xl border border-white/15 bg-[#0A0A0C]/95 p-3 shadow-2xl backdrop-blur-2xl sm:mx-6 lg:hidden"
          >
            <ul className="flex flex-col gap-1">
              {visibleNav.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-11 items-center rounded-xl px-4 text-sm font-semibold uppercase tracking-wide text-zinc-200 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              {cvUrl && (
                <li className="pt-2">
                  <a
                    href={cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-11 items-center justify-center gap-2 rounded-full bg-white px-5 text-xs font-bold uppercase tracking-wider text-[#080808]"
                  >
                    <Download className="h-4 w-4" />
                    Download CV
                  </a>
                </li>
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
