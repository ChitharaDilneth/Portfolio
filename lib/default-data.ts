import type {
  CertificateDTO,
  EducationDTO,
  ExperienceDTO,
  PortfolioDataDTO,
  ProfileDTO,
  ProjectDTO,
  SiteSettingsDTO,
  SkillDTO,
  SocialLinkDTO,
} from "@/types/portfolio";

export const DEFAULT_PROFILE: ProfileDTO = {
  fullName: "Chithara Dilneth",
  initials: "CD",
  title: "Artificial Intelligence Undergraduate",
  greeting: "Hello, I'm",
  shortBio:
    "Artificial Intelligence undergraduate at SLIIT exploring machine learning, intelligent systems, and modern web technologies.",
  profileImageUrl: "/images/profile-placeholder.svg",
  cvUrl: "",
  location: "Sri Lanka",
  availabilityStatus: "B.Sc. (Hons) in Artificial Intelligence · SLIIT",
  email: "contact@example.com",
  aboutHeading: "About Me",
  aboutBio:
    "I am an undergraduate student pursuing an Artificial Intelligence degree at SLIIT, passionate about understanding how intelligent models, data pipelines, and thoughtful interfaces come together to solve real-world problems.",
  aboutShowExtendedDetails: false,
  aboutEducationSummary:
    "Currently pursuing an Artificial Intelligence undergraduate degree at SLIIT with a focus on machine learning fundamentals, mathematics for AI, and practical system development.",
  aboutAmbitions:
    "Grow as an Artificial Intelligence practitioner capable of designing, evaluating, and deploying trustworthy AI-driven solutions.",
  aboutInterests: [
    "Artificial Intelligence",
    "Machine Learning",
    "Neural Networks",
    "Data Science",
    "Modern Web Systems",
  ],
  aboutStrengths: [
    "Analytical Thinking",
    "Continuous Learning",
    "Structured Problem Solving",
    "Attention to Detail",
  ],
  aboutGoals:
    "Deepen expertise in Artificial Intelligence and Machine Learning through hands-on research, academic projects, and real-world experimentation.",
  focusAreasCard: {
    title: "Focus Areas",
    iconKey: "laptop",
    description:
      "Building strong foundations in Artificial Intelligence, Machine Learning models, and interactive full-stack interfaces.",
    highlights: [
      "Artificial Intelligence & ML Foundations",
      "Data Processing & Experimentation",
      "Modern Web Applications",
    ],
  },
  academicsCard: {
    title: "Academics",
    iconKey: "book-open",
    description:
      "Pursuing a BSc (Hons) in Artificial Intelligence at SLIIT, combining theoretical foundations with applied coursework.",
    highlights: [
      "SLIIT — Artificial Intelligence Degree",
      "Mathematics & Algorithmic Thinking",
      "Collaborative Academic Projects",
    ],
  },
  careerPhilosophyCard: {
    title: "Philosophy",
    iconKey: "lightbulb",
    description:
      "Learn from first principles, build practical high-impact systems, and iterate with clarity and curiosity.",
    highlights: [
      "First-Principles Understanding",
      "Hands-On Experimentation",
      "Clean & Purposeful Craft",
    ],
  },
  floatingTechIcons: [
    { name: "HTML5", iconKey: "html5" },
    { name: "CSS3", iconKey: "css3" },
    { name: "JavaScript", iconKey: "javascript" },
    { name: "Python", iconKey: "python" },
    { name: "GitHub", iconKey: "github-mark" },
    { name: "Figma", iconKey: "figma-mark" },
    { name: "Photoshop", iconKey: "ps" },
    { name: "Windows", iconKey: "windows" },
    { name: "VS Code", iconKey: "vscode" },
    { name: "Canva", iconKey: "cv" },
  ],
};

export const DEFAULT_EDUCATION: EducationDTO[] = [
  {
    _id: "demo-edu-1",
    institution: "SLIIT (Sri Lanka Institute of Information Technology)",
    degree: "B.Sc. (Hons) in Artificial Intelligence",
    fieldOfStudy: "Artificial Intelligence",
    startDate: "Present",
    endDate: "Ongoing",
    status: "Ongoing",
    gpaOrGrade: "",
    location: "Sri Lanka",
    badgeText: "Undergraduate",
    iconKey: "graduation-cap",
    achievements: [],
    description:
      "Undergraduate studies focused on Artificial Intelligence, Machine Learning, data structures, and applied intelligent systems.",
    order: 0,
  },
  {
    _id: "demo-edu-2",
    institution: "Artificial Intelligence, Machine Learning & Data Systems",
    degree: "Academic Focus",
    fieldOfStudy: "Machine Learning & Applied AI",
    startDate: "",
    endDate: "",
    status: "Ongoing",
    gpaOrGrade: "",
    location: "SLIIT",
    badgeText: "Applied AI & System Design",
    iconKey: "code",
    achievements: [],
    description:
      "Core focus on machine learning algorithms, mathematical foundations, and modern full-stack software architectures.",
    order: 1,
  },
  {
    _id: "demo-edu-3",
    institution: "AI Research, Projects & Technical Certifications",
    degree: "Ongoing Learning",
    fieldOfStudy: "Continuous Development",
    startDate: "Present",
    endDate: "Ongoing",
    status: "Ongoing",
    gpaOrGrade: "",
    location: "SLIIT",
    badgeText: "SLIIT · Present — Ongoing",
    iconKey: "book-open",
    achievements: [],
    description:
      "Hands-on experimentation across intelligent applications, academic coursework, and technical credentials.",
    order: 2,
  },
];

// Only minimal starter defaults; admin controls all skills and visibility in MongoDB.
export const DEFAULT_SKILLS: SkillDTO[] = [
  { _id: "demo-sk-1", name: "Python", category: "Programming Languages", iconKey: "python", iconUrl: "", isVisible: true, order: 0 },
  { _id: "demo-sk-2", name: "Machine Learning", category: "AI & Machine Learning", iconKey: "java", iconUrl: "", isVisible: true, order: 0 },
  { _id: "demo-sk-3", name: "React / Next.js", category: "Frontend Development", iconKey: "nextjs", iconUrl: "", isVisible: true, order: 0 },
  { _id: "demo-sk-4", name: "MongoDB", category: "Database Technologies", iconKey: "mongodb", iconUrl: "", isVisible: true, order: 0 },
];

export const DEFAULT_PROJECTS: ProjectDTO[] = [];

export const DEFAULT_CERTIFICATES: CertificateDTO[] = [];

export const DEFAULT_EXPERIENCES: ExperienceDTO[] = [];

export const DEFAULT_SOCIAL_LINKS: SocialLinkDTO[] = [
  {
    _id: "demo-soc-1",
    platform: "Email",
    label: "contact@example.com",
    url: "mailto:contact@example.com",
    iconKey: "mail",
    isPrimary: true,
    order: 0,
  },
  {
    _id: "demo-soc-2",
    platform: "GitHub",
    label: "github.com",
    url: "https://github.com",
    iconKey: "github",
    isPrimary: true,
    order: 1,
  },
  {
    _id: "demo-soc-3",
    platform: "LinkedIn",
    label: "linkedin.com",
    url: "https://linkedin.com",
    iconKey: "linkedin",
    isPrimary: true,
    order: 2,
  },
];

export const DEFAULT_SITE_SETTINGS: SiteSettingsDTO = {
  appearance: {
    themeMode: "diagonal-split",
    primaryColor: "#000000",
    secondaryColor: "#ECECEC",
    surfaceColor: "#111111",
    darkElevatedColor: "#222226",
    accentColor: "#3F3F46",
    accentLightColor: "#E4E4E7",
    fontFamily: "plus-jakarta",
    monoFont: "jetbrains-mono",
    buttonStyle: "pill",
    cardStyle: "bordered",
    sectionSpacing: "comfortable",
    heroBackgroundImageUrl: "",
    aboutImageUrl: "",
  },
  sections: [
    {
      key: "hero",
      enabled: true,
      order: 0,
      eyebrow: "Introduction",
      heading: "",
      description: "",
      styleVariant: "light",
    },
    {
      key: "about",
      enabled: true,
      order: 1,
      eyebrow: "About Me",
      heading: "Exploring Artificial Intelligence & building for the future",
      description: "",
      styleVariant: "dark",
      backgroundColor: "#F5F6F7",
    },
    {
      key: "education",
      enabled: true,
      order: 2,
      eyebrow: "Education",
      heading: "Education & Credentials",
      description: "Academic background and ongoing learning journey.",
      styleVariant: "dark",
      backgroundColor: "#F5F6F7",
    },
    {
      key: "skills",
      enabled: true,
      order: 3,
      eyebrow: "Technical Skills",
      heading: "Technologies & tools in my stack",
      description: "Categorised skills managed dynamically through the Admin Dashboard.",
      styleVariant: "dark",
      backgroundColor: "#F5F6F7",
    },
    {
      key: "projects",
      enabled: true,
      order: 4,
      eyebrow: "Projects",
      heading: "Selected builds & experiments",
      description: "Projects spanning Artificial Intelligence, web applications, and technical exploration.",
      styleVariant: "subtle",
      backgroundColor: "#F5F6F7",
    },
    {
      key: "certificates",
      enabled: false,
      order: 5,
      eyebrow: "Certificates & Achievements",
      heading: "Verified credentials & milestones",
      description: "Courses, certifications, and recognitions managed from the CMS.",
      styleVariant: "dark",
      backgroundColor: "#F5F6F7",
    },
    {
      key: "experience",
      enabled: true,
      order: 6,
      eyebrow: "Experience & Activities",
      heading: "Roles, hackathons & initiatives",
      description: "Academic activities, workshops, and practical experience.",
      styleVariant: "subtle",
      backgroundColor: "#F5F6F7",
    },
    {
      key: "contact",
      enabled: true,
      order: 7,
      eyebrow: "Contact",
      heading: "Let's connect",
      description: "Reach out for collaborations, Artificial Intelligence projects, or opportunities.",
      styleVariant: "dark",
      backgroundColor: "#F5F6F7",
    },
  ],
  navigation: [
    { id: "home", label: "Home", href: "/", enabled: true, order: 0 },
    { id: "about", label: "About", href: "/#about", enabled: true, order: 1 },
    { id: "education", label: "Education", href: "/#education", enabled: true, order: 2 },
    { id: "certificates", label: "Certificates", href: "/#certificates", enabled: true, order: 3 },
    { id: "skills", label: "Skills", href: "/#skills", enabled: true, order: 4 },
    { id: "projects", label: "Projects", href: "/#projects", enabled: true, order: 5 },
    { id: "contact", label: "Contact", href: "/#contact", enabled: true, order: 6 },
  ],
  seo: {
    siteTitle: "Chithara Dilneth | Artificial Intelligence Portfolio",
    siteDescription:
      "Personal portfolio of an Artificial Intelligence undergraduate at SLIIT showcasing AI & Machine Learning projects, technical skills, education, and achievements.",
    keywords: [
      "Artificial Intelligence",
      "SLIIT",
      "Machine Learning",
      "Portfolio",
      "Next.js",
      "TypeScript",
    ],
    ogImageUrl: "",
    faviconUrl: "",
    logoUrl: "",
  },
  footer: {
    tagline: "",
    copyrightName: "",
    showAdminLink: true,
    showBackToTop: true,
  },
  visibility: {
    siteVisible: true,
    maintenanceMode: false,
    maintenanceTitle: "Portfolio Currently Updating",
    maintenanceMessage:
      "This portfolio is undergoing scheduled content updates. Please check back shortly.",
  },
  draft: null,
  hasUnpublishedChanges: false,
};

export const DEFAULT_PORTFOLIO_DATA: PortfolioDataDTO = {
  profile: DEFAULT_PROFILE,
  education: DEFAULT_EDUCATION,
  skills: DEFAULT_SKILLS,
  projects: DEFAULT_PROJECTS,
  certificates: DEFAULT_CERTIFICATES,
  experiences: DEFAULT_EXPERIENCES,
  socialLinks: DEFAULT_SOCIAL_LINKS,
  settings: DEFAULT_SITE_SETTINGS,
  isDemoData: true,
};
