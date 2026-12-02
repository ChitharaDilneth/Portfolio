"use client";

import {
  AlertCircle,
  Award,
  Briefcase,
  CheckCircle2,
  Code2,
  ExternalLink,
  Eye,
  FolderGit2,
  GraduationCap,
  LayoutDashboard,
  LayoutTemplate,
  Link2,
  LogOut,
  Mail,
  Monitor,
  Palette,
  Send,
  Settings,
  Shield,
  Smartphone,
  User,
  UserCheck,
  X,
} from "lucide-react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { useState } from "react";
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
import { MessagesPanel } from "@/components/admin/MessagesPanel";
import { ProfileAndAboutEditor } from "@/components/admin/ProfileAndAboutEditor";
import { SecurityManager } from "@/components/admin/SecurityManager";
import { SettingsManager } from "@/components/admin/SettingsManager";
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
  | "settings"
  | "security";

interface AdminDashboardClientProps {
  adminId: string;
  adminEmail: string;
  adminName: string;
  adminRole: AdminRole;
  adminPermissions: AdminPermission[];
  dbConfigured: boolean;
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
}

export function AdminDashboardClient({
  adminId,
  adminEmail,
  adminName,
  adminRole,
  adminPermissions,
  dbConfigured,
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
}: AdminDashboardClientProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [stats, setStats] = useState<DashboardStatsDTO>(initialStats);
  const [profile, setProfile] = useState<ProfileDTO>(initialProfile);

  const startingConfig: SiteConfigPayload = initialSettings.draft ?? {
    appearance: initialSettings.appearance,
    sections: initialSettings.sections,
    navigation: initialSettings.navigation,
    seo: initialSettings.seo,
    footer: initialSettings.footer,
    visibility: initialSettings.visibility,
  };

  const [siteConfig, setSiteConfig] = useState<SiteConfigPayload>(startingConfig);
  const [hasDraft, setHasDraft] = useState<boolean>(
    Boolean(initialSettings.hasUnpublishedChanges)
  );
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsFeedback, setSettingsFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewViewport, setPreviewViewport] = useState<"desktop" | "mobile">("desktop");
  const [previewKey, setPreviewKey] = useState(1);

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

  async function handleSettingsAction(
    action: "save_draft" | "publish" | "discard_draft" | "reset_defaults"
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
      const activeConfig = updated.draft ?? {
        appearance: updated.appearance,
        sections: updated.sections,
        navigation: updated.navigation,
        seo: updated.seo,
        footer: updated.footer,
        visibility: updated.visibility,
      };
      setSiteConfig(activeConfig);
      setHasDraft(Boolean(updated.hasUnpublishedChanges));
      setPreviewKey((k) => k + 1);

      const messageMap = {
        save_draft: "Draft saved. Open Live Preview to verify before publishing.",
        publish: "Changes published to the live portfolio!",
        discard_draft: "Unpublished draft discarded.",
        reset_defaults: "Website appearance & layout reset to defaults.",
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

  const navItems: {
    id: AdminTab;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
    permission?: AdminPermission;
  }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "profile", label: "Profile & Hero", icon: User, permission: "profile" },
    { id: "about", label: "About Me", icon: UserCheck, permission: "profile" },
    { id: "education", label: "Education", icon: GraduationCap, badge: stats.educationCount, permission: "content" },
    { id: "skills", label: "Technical Skills", icon: Code2, badge: stats.skillsCount, permission: "content" },
    { id: "projects", label: "Projects", icon: FolderGit2, badge: stats.projectsCount, permission: "content" },
    { id: "certificates", label: "Certificates", icon: Award, badge: stats.certificatesCount, permission: "content" },
    { id: "experience", label: "Experience", icon: Briefcase, badge: stats.experienceCount, permission: "content" },
    { id: "social", label: "Social Links", icon: Link2, badge: stats.socialLinksCount, permission: "content" },
    { id: "messages", label: "Messages", icon: Mail, badge: stats.unreadMessagesCount, permission: "messages" },
    { id: "appearance", label: "Appearance", icon: Palette, permission: "appearance" },
    { id: "layout", label: "Layout & Nav", icon: LayoutTemplate, permission: "layout" },
    { id: "settings", label: "Site Settings", icon: Settings, permission: "settings" },
    { id: "security", label: "Security", icon: Shield },
  ];

  const statCards = [
    { label: "Total Projects", value: stats.projectsCount, sub: `${stats.featuredProjectsCount} featured` },
    { label: "Technical Skills", value: stats.skillsCount, sub: "Across 7 categories" },
    { label: "Certificates", value: stats.certificatesCount, sub: "Verified credentials" },
    { label: "Education Records", value: stats.educationCount, sub: "Academic history" },
    { label: "Experience Items", value: stats.experienceCount, sub: "Roles & activities" },
    { label: "Contact Messages", value: stats.messagesCount, sub: `${stats.unreadMessagesCount} unread` },
  ];

  return (
    <div className="min-h-screen bg-[#F8F8FA] text-[#111111]">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#292929] bg-[#111111] text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#8B5CF6] font-mono text-xs font-bold text-white">
              {profile.initials}
            </span>
            <div className="hidden sm:block">
              <h1 className="text-sm font-bold tracking-tight">Portfolio CMS</h1>
              <p className="text-xs text-zinc-400">
                {adminName} · {adminRole} ({adminEmail})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {hasDraft && (
              <button
                type="button"
                disabled={settingsSaving}
                onClick={() => handleSettingsAction("publish")}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#8B5CF6] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#7C3AED]"
              >
                <Send className="h-3.5 w-3.5" />
                Publish Draft
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setPreviewKey((k) => k + 1);
                setPreviewOpen(true);
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#8B5CF6]/50 bg-[#8B5CF6]/15 px-3.5 text-xs font-semibold text-[#C4B5FD] transition-colors hover:bg-[#8B5CF6] hover:text-white"
            >
              <Eye className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Preview</span>
            </button>
            <Link
              href="/"
              target="_blank"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#292929] bg-[#1a1a1a] px-3.5 text-xs font-semibold text-zinc-200 transition-colors hover:border-[#8B5CF6] hover:text-white"
            >
              <span className="hidden sm:inline">Live Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/admin/login" })}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#292929] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-red-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="light-selection mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <nav
            aria-label="Admin CMS modules"
            className="flex gap-1.5 overflow-x-auto rounded-3xl border border-zinc-200 bg-white p-2 lg:flex-col"
          >
            {navItems
              .filter((item) => can(item.permission))
              .map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSettingsFeedback(null);
                      setActiveTab(item.id);
                    }}
                    className={`flex shrink-0 items-center justify-between gap-2 rounded-2xl px-4 py-2.5 text-left text-xs font-semibold transition-all sm:text-sm ${
                      active
                        ? "bg-[#111111] text-white"
                        : "text-zinc-600 hover:bg-zinc-100 hover:text-[#111111]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon
                        className={`h-4 w-4 ${active ? "text-[#C4B5FD]" : "text-zinc-400"}`}
                      />
                      {item.label}
                    </span>
                    {typeof item.badge === "number" && (
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[11px] ${
                          active
                            ? "bg-[#8B5CF6] text-white"
                            : "bg-zinc-100 text-zinc-600"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="lg:col-span-9">
          {!dbConfigured && (
            <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
              MongoDB Atlas is not configured yet. Set <code>MONGODB_URI</code> in your environment variables to persist CMS changes.
            </div>
          )}

          {settingsFeedback && (
            <div
              className={`mb-6 flex items-center justify-between gap-3 rounded-2xl border p-4 text-sm ${
                settingsFeedback.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-red-200 bg-red-50 text-red-800"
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
              <div>
                <h2 className="text-2xl font-bold text-[#111111]">CMS Overview</h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Manage content, appearance, section layout, SEO, and security from one dashboard.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {statCards.map((card) => (
                  <div
                    key={card.label}
                    className="rounded-3xl border border-zinc-200 bg-white p-6"
                  >
                    <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                      {card.label}
                    </p>
                    <p className="mt-2 font-mono text-3xl font-extrabold text-[#111111]">
                      {card.value}
                    </p>
                    <p className="mt-1 text-xs font-medium text-[#8B5CF6]">{card.sub}</p>
                  </div>
                ))}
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
            <ProfileAndAboutEditor
              mode="about"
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
              onOpenPreview={() => {
                setPreviewKey((k) => k + 1);
                setPreviewOpen(true);
              }}
            />
          )}

          {activeTab === "layout" && (
            <LayoutManager
              config={siteConfig}
              saving={settingsSaving}
              onChange={setSiteConfig}
              onAction={handleSettingsAction}
              onOpenPreview={() => {
                setPreviewKey((k) => k + 1);
                setPreviewOpen(true);
              }}
            />
          )}

          {activeTab === "settings" && (
            <SettingsManager
              config={siteConfig}
              saving={settingsSaving}
              onChange={setSiteConfig}
              onAction={handleSettingsAction}
              onOpenPreview={() => {
                setPreviewKey((k) => k + 1);
                setPreviewOpen(true);
              }}
            />
          )}

          {activeTab === "security" && (
            <SecurityManager
              currentAdminId={adminId}
              currentRole={adminRole}
              initialAdmins={initialAdmins}
            />
          )}
        </main>
      </div>

      {/* Live Preview Before Publishing Modal */}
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
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold">Live Portfolio Preview</span>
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
                  href="/?preview=1"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#292929] px-3.5 text-xs font-semibold text-zinc-200 hover:border-[#8B5CF6]"
                >
                  Open in New Tab
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  disabled={settingsSaving}
                  onClick={async () => {
                    await handleSettingsAction("publish");
                    setPreviewOpen(false);
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#8B5CF6] px-4 text-xs font-semibold text-white hover:bg-[#7C3AED]"
                >
                  <Send className="h-3.5 w-3.5" />
                  Publish Live
                </button>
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
                key={previewKey}
                src="/?preview=1"
                title="Portfolio Live Preview"
                className={`h-full rounded-2xl border border-[#292929] bg-white transition-all ${
                  previewViewport === "mobile" ? "w-[390px]" : "w-full"
                }`}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
