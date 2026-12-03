"use client";

import {
  AlertCircle,
  Award,
  Bell,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Code2,
  ExternalLink,
  Eye,
  FolderGit2,
  Globe,
  GraduationCap,
  History,
  Images,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  Link2,
  LogOut,
  Mail,
  Menu,
  Monitor,
  Palette,
  Pencil,
  Send,
  Settings,
  Shield,
  Smartphone,
  Tablet,
  User,
  UserCheck,
  Users,
  X,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { useState } from "react";
import { AboutMeManager } from "@/components/admin/AboutMeManager";
import { AdminModal, ConfirmDialog } from "@/components/admin/AdminModal";
import { AppearanceManager } from "@/components/admin/AppearanceManager";
import {
  CertificatesManager,
  EducationManager,
  ExperienceManager,
  ProjectsManager,
  SkillsManager,
  SocialLinksManager,
} from "@/components/admin/CollectionEditors";
import { LayoutManager } from "@/components/admin/LayoutManager";
import { MediaLibraryManager } from "@/components/admin/MediaLibraryManager";
import { MessagesPanel } from "@/components/admin/MessagesPanel";
import { ProfileAndAboutEditor } from "@/components/admin/ProfileAndAboutEditor";
import { SecurityManager } from "@/components/admin/SecurityManager";
import { SeoManager } from "@/components/admin/SeoManager";
import { SettingsManager } from "@/components/admin/SettingsManager";
import { VersionHistoryManager } from "@/components/admin/VersionHistoryManager";
import type {
  AdminPermission,
  AdminRole,
  AdminUserDTO,
  CertificateDTO,
  DashboardStatsDTO,
  EducationDTO,
  ExperienceDTO,
  MessageDTO,
  ProfileDTO,
  ProjectDTO,
  RecentActivityItem,
  SiteConfigPayload,
  SiteSettingsDTO,
  SkillDTO,
  SocialLinkDTO,
} from "@/types/portfolio";

type AdminTab =
  | "overview"
  | "profile"
  | "about"
  | "education"
  | "skills"
  | "projects"
  | "certificates"
  | "experience"
  | "social"
  | "messages"
  | "appearance"
  | "layout"
  | "media"
  | "seo"
  | "versions"
  | "users"
  | "settings"
  | "security";

const VALID_ADMIN_TABS = new Set<AdminTab>([
  "overview",
  "profile",
  "about",
  "education",
  "skills",
  "projects",
  "certificates",
  "experience",
  "social",
  "messages",
  "appearance",
  "layout",
  "media",
  "seo",
  "versions",
  "users",
  "settings",
  "security",
]);

interface AdminDashboardClientProps {
  adminId: string;
  adminEmail: string;
  adminName: string;
  adminRole: AdminRole;
  adminPermissions: AdminPermission[];
  dbConfigured: boolean;
  dbError?: string | null;
  initialStats: DashboardStatsDTO;
  initialProfile: ProfileDTO;
  initialEducation: EducationDTO[];
  initialSkills: SkillDTO[];
  initialProjects: ProjectDTO[];
  initialCertificates: CertificateDTO[];
  initialExperiences: ExperienceDTO[];
  initialSocialLinks: SocialLinkDTO[];
  initialMessages: MessageDTO[];
  initialSettings: SiteSettingsDTO;
  initialAdmins: AdminUserDTO[];
  initialActivities?: RecentActivityItem[];
  initialTab?: string;
}

export function AdminDashboardClient({
  adminId,
  adminEmail,
  adminName,
  adminRole,
  adminPermissions,
  dbConfigured,
  dbError,
  initialStats,
  initialProfile,
  initialEducation,
  initialSkills,
  initialProjects,
  initialCertificates,
  initialExperiences,
  initialSocialLinks,
  initialMessages,
  initialSettings,
  initialAdmins,
  initialActivities = [],
  initialTab,
}: AdminDashboardClientProps) {
  const resolvedInitialTab: AdminTab =
    initialTab && VALID_ADMIN_TABS.has(initialTab as AdminTab)
      ? (initialTab as AdminTab)
      : "overview";
  const [activeTab, setActiveTabState] = useState<AdminTab>(resolvedInitialTab);
  const [stats, setStats] = useState<DashboardStatsDTO>(initialStats);
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileDTO>(initialProfile);

  const extractLiveConfig = (s: SiteSettingsDTO): SiteConfigPayload => ({
    appearance: s.appearance,
    sections: s.sections,
    navigation: s.navigation,
    seo: s.seo,
    footer: s.footer,
    visibility: s.visibility,
  });

  const [liveConfig, setLiveConfig] = useState<SiteConfigPayload>(
    extractLiveConfig(initialSettings)
  );
  const [siteConfig, setSiteConfig] = useState<SiteConfigPayload>(
    initialSettings.draft ?? extractLiveConfig(initialSettings)
  );
  const [hasDraft, setHasDraft] = useState<boolean>(
    Boolean(initialSettings.hasUnpublishedChanges)
  );
  const [publishedAt, setPublishedAt] = useState<string | undefined>(
    initialSettings.publishedAt
  );
  const [modifiedAt, setModifiedAt] = useState<string | undefined>(
    initialSettings.updatedAt
  );
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsFeedback, setSettingsFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [publishConfirmOpen, setPublishConfirmOpen] = useState(false);
  const [publishNote, setPublishNote] = useState("");
  const [discardConfirmOpen, setDiscardConfirmOpen] = useState(false);

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewViewport, setPreviewViewport] = useState<
    "desktop" | "tablet" | "mobile"
  >("desktop");
  const [previewVersionId, setPreviewVersionId] = useState<string | null>(null);
  const [previewKey, setPreviewKey] = useState(1);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  function openPreview(
    viewport: "desktop" | "tablet" | "mobile" = previewViewport,
    versionId: string | null = null
  ) {
    setPreviewViewport(viewport);
    setPreviewVersionId(versionId);
    setPreviewKey((k) => k + 1);
    setPreviewOpen(true);
  }

  function selectTab(nextTab: AdminTab) {
    setSettingsFeedback(null);
    setActiveTabState(nextTab);
    setMobileNavOpen(false);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (nextTab === "overview") {
        url.searchParams.delete("tab");
      } else {
        url.searchParams.set("tab", nextTab);
      }
      window.history.replaceState(null, "", url.pathname + url.search);
    }
  }

  const can = (perm?: AdminPermission) => {
    if (!perm) return true;
    if (adminRole === "superadmin" || adminRole === "admin") return true;
    return adminPermissions.includes(perm);
  };

  async function refreshStats() {
    try {
      const res = await fetch("/api/admin/stats");
      const json = await res.json();
      if (res.ok && json.success) {
        setStats(json.data);
      }
    } catch {
      // Ignore silent refresh error
    }
  }

  async function executeSettingsAction(
    action: "save_draft" | "publish" | "discard_draft" | "reset_defaults",
    versionDescription?: string
  ) {
    setSettingsSaving(true);
    setSettingsFeedback(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          ...(action === "save_draft" || action === "publish"
            ? { data: siteConfig }
            : {}),
          ...(action === "publish" && versionDescription?.trim()
            ? { versionDescription: versionDescription.trim() }
            : {}),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setSettingsFeedback({
          type: "error",
          text: json.error || "Failed to update settings.",
        });
        return;
      }

      const updated = json.data as SiteSettingsDTO;
      const nextLive = extractLiveConfig(updated);
      setLiveConfig(nextLive);
      setSiteConfig(updated.draft ?? nextLive);
      setHasDraft(Boolean(updated.hasUnpublishedChanges));
      setPublishedAt(updated.publishedAt);
      setModifiedAt(updated.updatedAt);
      setPreviewKey((k) => k + 1);
      await refreshStats();
      router.refresh();

      const messageMap = {
        save_draft: "Draft saved. Open Live Preview to verify before publishing.",
        publish: "Changes published directly to the live Main Portal and archived in Version History!",
        discard_draft: "Unpublished draft discarded. Live configuration restored.",
        reset_defaults: "Website appearance & layout reset to defaults (previous state saved to Version History).",
      };
      setSettingsFeedback({ type: "success", text: messageMap[action] });
    } catch {
      setSettingsFeedback({
        type: "error",
        text: "Network error while saving CMS settings.",
      });
    } finally {
      setSettingsSaving(false);
    }
  }

  async function handleSettingsAction(
    action: "save_draft" | "publish" | "discard_draft" | "reset_defaults"
  ) {
    if (action === "publish") {
      await executeSettingsAction("publish");
      return;
    }
    if (action === "discard_draft") {
      setDiscardConfirmOpen(true);
      return;
    }
    await executeSettingsAction(action);
  }

  const navItems: {
    id: AdminTab;
    label: string;
    group: "Overview" | "Content" | "Design & Media" | "System";
    icon: typeof LayoutDashboard;
    badge?: number;
    permission?: AdminPermission;
  }[] = [
    { id: "overview", label: "Dashboard", group: "Overview", icon: LayoutDashboard },
    { id: "profile", label: "Profile & Hero", group: "Content", icon: User, permission: "profile" },
    { id: "about", label: "About Me", group: "Content", icon: UserCheck, permission: "profile" },
    { id: "education", label: "Education", group: "Content", icon: GraduationCap, badge: stats.educationCount, permission: "content" },
    { id: "certificates", label: "Certificates", group: "Content", icon: Award, badge: stats.certificatesCount, permission: "content" },
    { id: "skills", label: "Technical Skills", group: "Content", icon: Code2, badge: stats.skillsCount, permission: "content" },
    { id: "projects", label: "Projects", group: "Content", icon: FolderGit2, badge: stats.projectsCount, permission: "content" },
    { id: "experience", label: "Experience", group: "Content", icon: Briefcase, badge: stats.experienceCount, permission: "content" },
    { id: "social", label: "Social Links", group: "Content", icon: Link2, badge: stats.socialLinksCount, permission: "content" },
    { id: "messages", label: "Messages", group: "Content", icon: Mail, badge: stats.unreadMessagesCount, permission: "messages" },
    { id: "appearance", label: "Appearance Studio", group: "Design & Media", icon: Palette, permission: "appearance" },
    { id: "layout", label: "Page Builder", group: "Design & Media", icon: LayoutTemplate, permission: "layout" },
    { id: "media", label: "Media Library", group: "Design & Media", icon: Images, badge: stats.mediaAssetsCount, permission: "content" },
    { id: "seo", label: "SEO Manager", group: "Design & Media", icon: Globe, permission: "settings" },
    { id: "versions", label: "Version History", group: "System", icon: History, badge: stats.versionsCount, permission: "settings" },
    { id: "users", label: "Admin Users", group: "System", icon: Users, permission: "security" },
    { id: "settings", label: "Site Settings", group: "System", icon: Settings, permission: "settings" },
    { id: "security", label: "Security", group: "System", icon: Shield },
  ];

  const statCards: {
    label: string;
    value: number;
    sub: string;
    tab: AdminTab;
    icon: typeof FolderGit2;
  }[] = [
    { label: "Total Projects", value: stats.projectsCount, sub: `${stats.featuredProjectsCount} featured`, tab: "projects", icon: FolderGit2 },
    { label: "Technical Skills", value: stats.skillsCount, sub: "Across categories", tab: "skills", icon: Code2 },
    { label: "Certificates", value: stats.certificatesCount, sub: "Verified credentials", tab: "certificates", icon: Award },
    { label: "Education Records", value: stats.educationCount, sub: "Academic history", tab: "education", icon: GraduationCap },
    { label: "Experience Items", value: stats.experienceCount, sub: "Roles & activities", tab: "experience", icon: Briefcase },
    { label: "Contact Messages", value: stats.messagesCount, sub: `${stats.unreadMessagesCount} unread`, tab: "messages", icon: Mail },
    { label: "Media Library", value: stats.mediaAssetsCount ?? 0, sub: "Curated images & PDFs", tab: "media", icon: Images },
    { label: "Version Snapshots", value: stats.versionsCount ?? 0, sub: "Rollback history", tab: "versions", icon: Layers },
  ];

  const primaryNav = navItems.filter(
    (item) => (item.group === "Overview" || item.group === "Content") && can(item.permission)
  );
  const secondaryNav = navItems.filter(
    (item) =>
      (item.group === "Design & Media" || item.group === "System") && can(item.permission)
  );

  function renderSidebarButton(item: (typeof navItems)[number]) {
    const Icon = item.icon;
    const active = activeTab === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => selectTab(item.id)}
        className={`group flex w-full items-center justify-between gap-2.5 rounded-full px-2.5 py-2 text-left text-[13px] font-medium transition-all duration-200 ${
          active
            ? "bg-gradient-to-r from-white via-[#F5F2FF] to-[#DFCEFD] font-semibold text-[#111111] shadow-[0_0_24px_rgba(167,139,250,0.48)]"
            : "text-zinc-300 hover:bg-white/[0.07] hover:text-white"
        }`}
      >
        <span className="flex items-center gap-3">
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
              active
                ? "border-[#C4B5FD] bg-white text-[#7C3AED] shadow-xs"
                : "border-white/10 bg-white/[0.04] text-zinc-400 group-hover:border-[#8B5CF6]/40 group-hover:text-zinc-200"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
          </span>
          <span className="truncate">{item.label}</span>
        </span>
        {typeof item.badge === "number" && item.badge > 0 && (
          <span
            className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
              active
                ? "bg-[#7C3AED] text-white"
                : "bg-white/10 text-zinc-300"
            }`}
          >
            {item.badge}
          </span>
        )}
      </button>
    );
  }

  const cleanInitials =
    (profile.initials || "CD").replace(/[<>/\s]/g, "").trim().slice(0, 4) || "CD";

  return (
    <div className="min-h-screen bg-[#ECEEF2] p-2.5 text-[#111111] sm:p-3.5 lg:flex lg:gap-4">
      {/* Dark Glowing Curved Sidebar Card */}
      <aside className="relative z-30 mb-3 shrink-0 overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-b from-[#0E091B] via-[#0B0714] to-[#130A26] text-white shadow-[0_16px_40px_rgba(17,17,17,0.18)] lg:mb-0 lg:w-[265px] lg:self-start">
        {/* Ambient lavender sidebar glows matching mockup */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-16 -top-12 h-56 w-56 rounded-full bg-[#8B5CF6]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -left-10 h-64 w-64 rounded-full bg-[#7C3AED]/25 blur-3xl"
        />

        {/* Brand Block */}
        <div className="relative flex items-center justify-between gap-3 px-5 py-4 lg:py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#A78BFA]/70 bg-gradient-to-br from-[#2B174D] to-[#120A22] font-mono text-xs font-extrabold tracking-tight whitespace-nowrap text-white shadow-[0_0_20px_rgba(139,92,246,0.45)]">
              {siteConfig.seo.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={siteConfig.seo.logoUrl}
                  alt={profile.fullName || "Portfolio Logo"}
                  className="h-full w-full object-cover"
                />
              ) : (
                cleanInitials
              )}
            </div>
            <div>
              <h1 className="text-[15px] font-bold tracking-tight text-white">
                Portfolio CMS
              </h1>
              <p className="text-[11px] text-zinc-400">
                Portfolio Administration
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-zinc-200 lg:hidden"
          >
            {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        {/* Sidebar Links */}
        <nav
          aria-label="Admin CMS modules"
          className={`relative px-3.5 pb-5 ${
            mobileNavOpen ? "block" : "hidden lg:block"
          }`}
        >
          <div className="space-y-1">{primaryNav.map(renderSidebarButton)}</div>

          {secondaryNav.length > 0 && (
            <>
              <div className="my-3.5 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
              <div className="space-y-1">{secondaryNav.map(renderSidebarButton)}</div>
            </>
          )}
        </nav>
      </aside>

      {/* Right Column: Top Dark Header + Curved Light Lavender Main Card */}
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0E0A18]/90 px-4 text-white backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#8B5CF6]/60 bg-gradient-to-tr from-[#6D28D9] to-[#C084FC] text-[11px] font-bold text-white shadow-[0_0_14px_rgba(139,92,246,0.4)]">
              {(adminName || "A").slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {adminName || "Administrator"}
              </p>
              <p className="truncate text-[11px] text-zinc-400">
                {adminEmail} · <span className="capitalize">{adminRole}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {hasDraft && (
              <button
                type="button"
                disabled={settingsSaving}
                onClick={() => handleSettingsAction("publish")}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#8B5CF6] px-4 text-xs font-semibold text-white shadow-[0_0_18px_rgba(139,92,246,0.45)] transition-colors hover:bg-[#7C3AED]"
              >
                <Send className="h-3.5 w-3.5" />
                Publish Draft
              </button>
            )}
            <button
              type="button"
              onClick={() => openPreview("desktop", null)}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#8B5CF6]/60 bg-[#1B1230] px-4 text-xs font-semibold text-white shadow-[0_0_16px_rgba(139,92,246,0.28)] transition-all hover:bg-[#8B5CF6]"
            >
              <Eye className="h-3.5 w-3.5 text-[#C4B5FD]" />
              <span className="hidden sm:inline">Preview</span>
            </button>
            <Link
              href="/"
              target="_blank"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-4 text-xs font-semibold text-white transition-colors hover:border-[#8B5CF6]/60 hover:bg-[#8B5CF6]/20"
            >
              <span>My Portfolio</span>
              <ExternalLink className="h-3.5 w-3.5 text-[#C4B5FD]" />
            </Link>
            {can("messages") && (
              <button
                type="button"
                onClick={() => selectTab("messages")}
                aria-label="Open messages"
                className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-zinc-300 transition-colors hover:border-[#8B5CF6]/60 hover:text-white"
              >
                <Bell className="h-4 w-4" />
                {stats.unreadMessagesCount > 0 && (
                  <span className="absolute top-1.5 right-2 h-2 w-2 rounded-full bg-[#A855F7] ring-2 ring-[#0E0A18]" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/admin/login" })}
              title="Sign Out"
              aria-label="Sign Out"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-red-500/45 bg-red-600/20 text-red-400 shadow-[0_0_14px_rgba(239,68,68,0.2)] transition-all hover:border-red-500 hover:bg-red-600 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Main Content Panel (Curved Light Lavender Glass Card with dark purple outline) */}
        <main className="light-selection relative flex-1 overflow-hidden rounded-[28px] border-2 border-[#4C1D95]/80 bg-gradient-to-br from-[#FBFBFF] via-[#F5F2FF] to-[#EDE8FC] p-5 shadow-[0_14px_40px_rgba(76,29,149,0.12)] sm:p-7 lg:p-8">
          {/* Decorative Soft Lavender Background Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#C4B5FD]/30 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-[#DDD6FE]/25 blur-3xl"
          />

          <div className="relative mx-auto max-w-7xl">
            {!dbConfigured && (
              <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
                MongoDB Atlas is not configured yet. Set <code>MONGODB_URI</code> in your environment variables to persist CMS changes.
              </div>
            )}

            {dbConfigured && dbError && (
              <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50/95 p-4 text-sm text-red-900 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <div className="space-y-1">
                    <p className="font-semibold">
                      Unable to connect to MongoDB Atlas right now.
                    </p>
                    <p className="text-xs text-red-800/90">
                      {(dbError.toLowerCase().includes("ssl") ||
                        dbError.toLowerCase().includes("whitelist") ||
                        dbError.toLowerCase().includes("serverselection")) && (
                        <>
                          Your current public IP address may not be whitelisted in{" "}
                          <strong>MongoDB Atlas → Network Access</strong> (this commonly causes TLS/SSL alert 80).{" "}
                        </>
                      )}
                      {dbError}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => router.refresh()}
                  className="shrink-0 self-start rounded-xl border border-red-300 bg-white px-3.5 py-2 text-xs font-bold text-red-800 shadow-sm transition-colors hover:bg-red-100 sm:self-center"
                >
                  Retry Connection
                </button>
              </div>
            )}

            {settingsFeedback && (
              <div
                className={`mb-6 flex items-center justify-between gap-3 rounded-2xl border p-4 text-sm backdrop-blur-md ${
                  settingsFeedback.type === "success"
                    ? "border-emerald-200 bg-emerald-50/90 text-emerald-800"
                    : "border-red-200 bg-red-50/90 text-red-800"
                }`}
              >
                <span className="flex items-center gap-2">
                  {settingsFeedback.type === "success" ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0" />
                  )}
                  {settingsFeedback.text}
                </span>
                {hasDraft && (
                  <button
                    type="button"
                    onClick={() => handleSettingsAction("discard_draft")}
                    className="text-xs font-bold underline"
                  >
                    Discard Draft
                  </button>
                )}
              </div>
            )}

            {activeTab === "overview" && (
              <div className="space-y-6">
                {/* Dashboard Title Row */}
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-[#111111] sm:text-3xl">
                      <span className="bg-gradient-to-tr from-[#7C3AED] to-[#A855F7] bg-clip-text text-transparent">
                        &#47;&#47;
                      </span>
                      <span>CMS Dashboard</span>
                    </h2>
                    <p className="mt-1 text-sm text-zinc-500">
                      Manage content, media assets, Appearance Studio, Page Builder, SEO, versions, and security.
                    </p>
                  </div>
                  <div
                    className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold shadow-xs backdrop-blur-xs ${
                      hasDraft
                        ? "border-amber-200 bg-amber-50/90 text-amber-800"
                        : "border-emerald-200 bg-emerald-50/90 text-emerald-700"
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        hasDraft
                          ? "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.7)]"
                          : "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]"
                      }`}
                    />
                    {hasDraft ? "Unpublished Draft Changes" : "Live Portfolio Up to Date"}
                  </div>
                </div>

                {/* Top 2 Glassmorphic Status & Quick Actions Cards */}
                <div className="grid gap-5 xl:grid-cols-12">
                  {/* Left: Website Publishing Status */}
                  <div className="flex flex-col justify-between rounded-2xl border-[1.5px] border-[#8B5CF6]/45 bg-white/85 p-6 shadow-[0_12px_32px_rgba(109,40,217,0.08)] backdrop-blur-md xl:col-span-5">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F3E8FF] text-[#7C3AED]">
                          <Globe className="h-4 w-4" />
                        </span>
                        <h3 className="text-base font-bold text-[#111111]">
                          Website Publishing Status
                        </h3>
                      </div>

                      <div className="mt-5 space-y-3.5 text-sm">
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-2 text-zinc-500">
                            <User className="h-3.5 w-3.5 text-zinc-400" />
                            Live Visibility
                          </span>
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-semibold ${
                              siteConfig.visibility.maintenanceMode
                                ? "bg-amber-100 text-amber-800"
                                : "bg-emerald-50 text-emerald-700"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                siteConfig.visibility.maintenanceMode
                                  ? "bg-amber-500"
                                  : "bg-emerald-500"
                              }`}
                            />
                            {siteConfig.visibility.maintenanceMode
                              ? "Maintenance Mode"
                              : "Public Online"}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-2 text-zinc-500">
                            <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                            Last Published
                          </span>
                          <span className="font-mono text-xs font-medium text-zinc-700">
                            {publishedAt
                              ? new Date(publishedAt).toLocaleString()
                              : "Initial baseline"}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-2 text-zinc-500">
                            <Pencil className="h-3.5 w-3.5 text-zinc-400" />
                            Last Modified
                          </span>
                          <span className="font-mono text-xs font-medium text-zinc-700">
                            {modifiedAt
                              ? new Date(modifiedAt).toLocaleString()
                              : "N/A"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => openPreview("desktop", null)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#C4B5FD]/70 bg-gradient-to-r from-[#EFEAFF] to-[#DFD5FE] px-4 text-xs font-semibold text-[#4C1D95] shadow-xs transition-all hover:shadow-md"
                      >
                        <Eye className="h-3.5 w-3.5 text-[#6D28D9]" />
                        Preview Draft
                      </button>
                      {hasDraft && (
                        <button
                          type="button"
                          onClick={() => handleSettingsAction("publish")}
                          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#8B5CF6] px-4 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#7C3AED]"
                        >
                          <Send className="h-3.5 w-3.5" />
                          Publish Changes
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Right: Quick Actions */}
                  <div className="rounded-2xl border-[1.5px] border-[#8B5CF6]/45 bg-white/85 p-6 shadow-[0_12px_32px_rgba(109,40,217,0.08)] backdrop-blur-md xl:col-span-7">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F3E8FF] text-[#7C3AED]">
                        <Zap className="h-4 w-4" />
                      </span>
                      <h3 className="text-base font-bold text-[#111111]">Quick Actions</h3>
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                      {(
                        [
                          { tab: "appearance", label: "Appearance Studio", icon: Palette, perm: "appearance" },
                          { tab: "layout", label: "Visual Page Builder", icon: LayoutTemplate, perm: "layout" },
                          { tab: "media", label: "Media Library", icon: Images, perm: "content" },
                          { tab: "projects", label: "Manage Projects", icon: FolderGit2, perm: "content" },
                          { tab: "messages", label: `Messages (${stats.unreadMessagesCount})`, icon: Mail, perm: "messages" },
                          { tab: "versions", label: "Version History", icon: History, perm: "settings" },
                        ] as const
                      )
                        .filter((q) => can(q.perm))
                        .map((q) => {
                          const QIcon = q.icon;
                          return (
                            <button
                              key={q.tab}
                              type="button"
                              onClick={() => selectTab(q.tab)}
                              className="group flex items-center gap-3 rounded-xl border border-[#8B5CF6]/20 bg-white/90 p-3.5 text-left text-xs font-semibold text-[#111111] shadow-[0_2px_10px_rgba(17,17,17,0.02)] transition-all hover:border-[#8B5CF6] hover:bg-[#FAF7FF] hover:shadow-md"
                            >
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F3E8FF] text-[#7C3AED] transition-colors group-hover:bg-[#8B5CF6] group-hover:text-white">
                                <QIcon className="h-4 w-4" />
                              </span>
                              <span className="leading-snug">{q.label}</span>
                            </button>
                          );
                        })}
                    </div>
                  </div>
                </div>

                {/* 4x2 Content Statistics Grid */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {statCards.map((card) => {
                    const CardIcon = card.icon;
                    return (
                      <button
                        key={card.label}
                        type="button"
                        onClick={() => selectTab(card.tab)}
                        className="group relative overflow-hidden rounded-2xl border-[1.5px] border-[#8B5CF6]/40 bg-white/90 p-5 text-left shadow-[0_8px_24px_rgba(109,40,217,0.07)] transition-all hover:-translate-y-0.5 hover:border-[#7C3AED] hover:shadow-[0_14px_30px_rgba(109,40,217,0.12)]"
                      >
                        {/* Subtle translucent purple corner wave matching screenshot */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -bottom-6 -right-6 h-20 w-28 rounded-tl-[48px] bg-gradient-to-tl from-[#DDD6FE]/55 to-transparent transition-transform duration-300 group-hover:scale-110"
                        />
                        <div className="relative flex items-center gap-2.5">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F3E8FF] text-[#7C3AED]">
                            <CardIcon className="h-3.5 w-3.5" />
                          </span>
                          <p className="text-xs font-semibold text-zinc-700">
                            {card.label}
                          </p>
                        </div>
                        <p className="relative mt-3 font-mono text-3xl font-extrabold text-[#111111]">
                          {card.value}
                        </p>
                        <p className="relative mt-1 text-xs font-medium text-[#7C3AED]">
                          {card.sub}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Recent Portfolio & CMS Activity */}
                <div className="rounded-2xl border-[1.5px] border-[#8B5CF6]/45 bg-white/85 p-6 shadow-[0_10px_28px_rgba(109,40,217,0.08)] backdrop-blur-md">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                      Recent Portfolio &amp; CMS Activity
                    </h3>
                    <span className="rounded-full bg-[#F3E8FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#7C3AED]">
                      Latest {initialActivities.length} updates
                    </span>
                  </div>
                  {initialActivities.length === 0 ? (
                    <p className="mt-4 text-sm text-zinc-500">
                      No recent activity recorded yet. Changes you save or publish will appear here.
                    </p>
                  ) : (
                    <ul className="mt-4 divide-y divide-zinc-100">
                      {initialActivities.map((act) => (
                        <li
                          key={`${act.kind}-${act.id}`}
                          className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                        >
                          <div className="flex items-center gap-3">
                            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F3E8FF] text-[#7C3AED]">
                              <Clock className="h-4 w-4" />
                            </span>
                            <div>
                              <p className="font-semibold text-[#111111]">{act.title}</p>
                              <p className="text-xs text-zinc-500">{act.detail}</p>
                            </div>
                          </div>
                          <span className="font-mono text-xs text-zinc-400">
                            {new Date(act.timestamp).toLocaleString()}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

          {activeTab === "profile" && (
            <ProfileAndAboutEditor
              mode="profile"
              profile={profile}
              onSaved={(updated) => setProfile(updated)}
            />
          )}

          {activeTab === "about" && (
            <AboutMeManager
              profile={profile}
              onSaved={(updated) => setProfile(updated)}
            />
          )}

          {activeTab === "education" && (
            <EducationManager
              initialItems={initialEducation}
              onStatsRefresh={refreshStats}
            />
          )}

          {activeTab === "skills" && (
            <SkillsManager
              initialItems={initialSkills}
              onStatsRefresh={refreshStats}
            />
          )}

          {activeTab === "projects" && (
            <ProjectsManager
              initialItems={initialProjects}
              onStatsRefresh={refreshStats}
            />
          )}

          {activeTab === "certificates" && (
            <CertificatesManager
              initialItems={initialCertificates}
              onStatsRefresh={refreshStats}
            />
          )}

          {activeTab === "experience" && (
            <ExperienceManager
              initialItems={initialExperiences}
              onStatsRefresh={refreshStats}
            />
          )}

          {activeTab === "social" && (
            <SocialLinksManager
              initialItems={initialSocialLinks}
              onStatsRefresh={refreshStats}
            />
          )}

          {activeTab === "messages" && (
            <MessagesPanel
              initialMessages={initialMessages}
              onStatsRefresh={refreshStats}
            />
          )}

          {activeTab === "appearance" && (
            <AppearanceManager
              config={siteConfig}
              saving={settingsSaving}
              onChange={setSiteConfig}
              onAction={handleSettingsAction}
              onOpenPreview={() => openPreview("desktop", null)}
            />
          )}

          {activeTab === "layout" && (
            <LayoutManager
              config={siteConfig}
              saving={settingsSaving}
              onChange={setSiteConfig}
              onAction={handleSettingsAction}
              onOpenPreview={(vp) => openPreview(vp ?? "desktop", null)}
            />
          )}

          {activeTab === "media" && <MediaLibraryManager />}

          {activeTab === "seo" && (
            <SeoManager
              config={siteConfig}
              saving={settingsSaving}
              onChange={setSiteConfig}
              onAction={handleSettingsAction}
              onOpenPreview={() => openPreview("desktop", null)}
            />
          )}

          {activeTab === "versions" && (
            <VersionHistoryManager
              currentLiveConfig={liveConfig}
              onRestoredToDraft={(nextDraft, versionNumber) => {
                setSiteConfig(nextDraft);
                setHasDraft(true);
                refreshStats();
                setSettingsFeedback({
                  type: "success",
                  text: `Restored v${versionNumber} into Draft. Preview and click Publish to go live.`,
                });
              }}
              onPreviewVersion={(versionId) => openPreview("desktop", versionId)}
            />
          )}

          {activeTab === "users" && (
            <SecurityManager
              mode="users"
              currentAdminId={adminId}
              currentRole={adminRole}
              initialAdmins={initialAdmins}
            />
          )}

          {activeTab === "settings" && (
            <SettingsManager
              config={siteConfig}
              saving={settingsSaving}
              onChange={setSiteConfig}
              onAction={handleSettingsAction}
              onOpenPreview={() => openPreview("desktop", null)}
            />
          )}

          {activeTab === "security" && (
            <SecurityManager
              mode="security"
              currentAdminId={adminId}
              currentRole={adminRole}
              initialAdmins={initialAdmins}
            />
          )}
          </div>
        </main>
      </div>

      {/* Live Preview Modal */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-black/85 p-3 backdrop-blur-xs sm:p-6"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="mx-auto flex h-full w-full max-w-7xl flex-col overflow-hidden rounded-3xl border border-[#292929] bg-[#111111] shadow-2xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#292929] px-5 py-3 text-white">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm font-bold">
                  {previewVersionId ? "Historical Snapshot Preview" : "Live Draft Preview"}
                </span>
                <div className="flex rounded-full border border-[#292929] bg-[#1a1a1a] p-0.5">
                  <button
                    type="button"
                    onClick={() => setPreviewViewport("desktop")}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                      previewViewport === "desktop"
                        ? "bg-[#8B5CF6] text-white"
                        : "text-zinc-400"
                    }`}
                  >
                    <Monitor className="h-3.5 w-3.5" /> Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewViewport("tablet")}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                      previewViewport === "tablet"
                        ? "bg-[#8B5CF6] text-white"
                        : "text-zinc-400"
                    }`}
                  >
                    <Tablet className="h-3.5 w-3.5" /> Tablet
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewViewport("mobile")}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                      previewViewport === "mobile"
                        ? "bg-[#8B5CF6] text-white"
                        : "text-zinc-400"
                    }`}
                  >
                    <Smartphone className="h-3.5 w-3.5" /> Mobile
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={
                    previewVersionId
                      ? `/?previewVersion=${encodeURIComponent(previewVersionId)}`
                      : "/?preview=1"
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#292929] px-3.5 text-xs font-semibold text-zinc-200 hover:border-[#8B5CF6]"
                >
                  Open in New Tab
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                {!previewVersionId && (
                  <button
                    type="button"
                    disabled={settingsSaving}
                    onClick={() => {
                      setPreviewOpen(false);
                      void executeSettingsAction("publish");
                    }}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#8B5CF6] px-4 text-xs font-semibold text-white hover:bg-[#7C3AED]"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Publish Live
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  aria-label="Close preview"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#292929] text-zinc-300 hover:bg-[#292929]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-1 items-center justify-center overflow-auto bg-[#18181B] p-4">
              <iframe
                key={`${previewKey}-${previewVersionId ?? "draft"}`}
                src={
                  previewVersionId
                    ? `/?previewVersion=${encodeURIComponent(previewVersionId)}`
                    : "/?preview=1"
                }
                title="Portfolio Live Preview"
                className={`h-full rounded-2xl border border-[#292929] bg-white transition-all ${
                  previewViewport === "mobile"
                    ? "w-[390px]"
                    : previewViewport === "tablet"
                    ? "w-[768px]"
                    : "w-full"
                }`}
              />
            </div>
          </div>
        </div>
      )}

      {/* Confirmation before Publishing */}
      <AdminModal
        open={publishConfirmOpen}
        title="Publish Portfolio Changes?"
        subtitle="Publishing updates the live public website and automatically archives a snapshot in Version History."
        onClose={() => setPublishConfirmOpen(false)}
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Version Snapshot Note (Optional)
            </label>
            <input
              type="text"
              value={publishNote}
              onChange={(e) => setPublishNote(e.target.value)}
              placeholder="e.g., Updated hero accent color and reordered sections"
              className="h-10 w-full rounded-xl border border-zinc-300 px-3 text-sm outline-none focus:border-[#8B5CF6]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setPublishConfirmOpen(false)}
              className="inline-flex h-10 items-center rounded-full border border-zinc-200 px-4 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={settingsSaving}
              onClick={async () => {
                setPublishConfirmOpen(false);
                await executeSettingsAction("publish", publishNote);
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#8B5CF6] px-5 text-xs font-semibold text-white hover:bg-[#7C3AED]"
            >
              <Send className="h-3.5 w-3.5" />
              Confirm &amp; Publish
            </button>
          </div>
        </div>
      </AdminModal>

      <ConfirmDialog
        open={discardConfirmOpen}
        title="Discard Unpublished Draft?"
        description="Your draft changes in Appearance Studio, Page Builder, SEO, and Site Settings will be reverted to match the current live site."
        confirmLabel="Discard Draft"
        loading={settingsSaving}
        onCancel={() => setDiscardConfirmOpen(false)}
        onConfirm={async () => {
          setDiscardConfirmOpen(false);
          await executeSettingsAction("discard_draft");
        }}
      />
    </div>
  );
}
