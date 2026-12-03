import { redirect } from "next/navigation";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { getAdminSession, hasAdminPermission } from "@/lib/auth";
import { DEFAULT_PROFILE, DEFAULT_SITE_SETTINGS } from "@/lib/default-data";
import { dbConnect, isDatabaseConfigured } from "@/lib/mongodb";
import {
  getDashboardStats,
  getRecentAdminActivity,
  mergeProfile,
  mergeSettings,
} from "@/lib/portfolio-data";
import { Admin } from "@/models/Admin";
import { Certificate } from "@/models/Certificate";
import { Education } from "@/models/Education";
import { Experience } from "@/models/Experience";
import { Message } from "@/models/Message";
import { Profile } from "@/models/Profile";
import { Project } from "@/models/Project";
import { SiteSettings } from "@/models/SiteSettings";
import { Skill } from "@/models/Skill";
import { SocialLink } from "@/models/SocialLink";
import type {
  AdminUserDTO,
  CertificateDTO,
  DashboardStatsDTO,
  EducationDTO,
  ExperienceDTO,
  MessageDTO,
  ProfileDTO,
  ProjectDTO,
  RecentActivityItem,
  SiteSettingsDTO,
  SkillDTO,
  SocialLinkDTO,
} from "@/types/portfolio";

export const dynamic = "force-dynamic";

function serialize<T>(value: unknown): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  const { tab } = await searchParams;

  const dbConfigured = isDatabaseConfigured();
  let stats: DashboardStatsDTO = {
    projectsCount: 0,
    featuredProjectsCount: 0,
    skillsCount: 0,
    educationCount: 0,
    certificatesCount: 0,
    experienceCount: 0,
    messagesCount: 0,
    unreadMessagesCount: 0,
    socialLinksCount: 0,
    mediaAssetsCount: 0,
    versionsCount: 0,
  };
  let activities: RecentActivityItem[] = [];
  let profile: ProfileDTO = DEFAULT_PROFILE;
  let education: EducationDTO[] = [];
  let skills: SkillDTO[] = [];
  let projects: ProjectDTO[] = [];
  let certificates: CertificateDTO[] = [];
  let experiences: ExperienceDTO[] = [];
  let socialLinks: SocialLinkDTO[] = [];
  let messages: MessageDTO[] = [];
  let settings: SiteSettingsDTO = DEFAULT_SITE_SETTINGS;
  let admins: AdminUserDTO[] = [];
  let dbError: string | null = null;

  if (dbConfigured) {
    try {
      await dbConnect();
      const [
        fetchedStats,
        profileDoc,
        eduDocs,
        skillDocs,
        projectDocs,
        certDocs,
        expDocs,
        socialDocs,
        msgDocs,
        settingsDoc,
        adminDocs,
        activityDocs,
      ] = await Promise.all([
        getDashboardStats(),
        Profile.findOne().sort({ updatedAt: -1 }).lean(),
        Education.find().sort({ order: 1, createdAt: -1 }).lean(),
        Skill.find().sort({ category: 1, order: 1, name: 1 }).lean(),
        Project.find().sort({ featured: -1, order: 1, createdAt: -1 }).lean(),
        Certificate.find().sort({ order: 1, createdAt: -1 }).lean(),
        Experience.find().sort({ order: 1, createdAt: -1 }).lean(),
        SocialLink.find().sort({ order: 1, createdAt: -1 }).lean(),
        Message.find().sort({ createdAt: -1 }).lean(),
        SiteSettings.findOne().sort({ updatedAt: -1 }).lean(),
        hasAdminPermission(session, "security")
          ? Admin.find().select("-passwordHash").sort({ createdAt: 1 }).lean()
          : Promise.resolve([]),
        getRecentAdminActivity(),
      ]);

      stats = fetchedStats;
      if (profileDoc) profile = mergeProfile(profileDoc);
      education = serialize<EducationDTO[]>(eduDocs);
      skills = serialize<SkillDTO[]>(skillDocs);
      projects = serialize<ProjectDTO[]>(projectDocs);
      certificates = serialize<CertificateDTO[]>(certDocs);
      experiences = serialize<ExperienceDTO[]>(expDocs);
      socialLinks = serialize<SocialLinkDTO[]>(socialDocs);
      messages = serialize<MessageDTO[]>(msgDocs);
      if (settingsDoc) settings = mergeSettings(settingsDoc, false);
      admins = serialize<AdminUserDTO[]>(adminDocs);
      activities = activityDocs;
    } catch (error) {
      console.warn(
        "[Admin Page DB Fallback]",
        error instanceof Error ? error.message : "Unable to reach database."
      );
      const rawMessage =
        error instanceof Error
          ? error.message
          : "Unable to connect to MongoDB Atlas.";
      dbError = rawMessage.replace(
        /mongodb(\+srv)?:\/\/[^@\s]+@/gi,
        "mongodb$1://***:***@"
      );
    }
  }

  return (
    <AdminDashboardClient
      adminId={session.user.id}
      adminEmail={session.user.email || ""}
      adminName={session.user.name || "Admin"}
      adminRole={session.user.role}
      adminPermissions={session.user.permissions}
      dbConfigured={dbConfigured}
      dbError={dbError}
      initialStats={stats}
      initialProfile={profile}
      initialEducation={education}
      initialSkills={skills}
      initialProjects={projects}
      initialCertificates={certificates}
      initialExperiences={experiences}
      initialSocialLinks={socialLinks}
      initialMessages={messages}
      initialSettings={settings}
      initialAdmins={admins}
      initialActivities={activities}
      initialTab={tab}
    />
  );
}
