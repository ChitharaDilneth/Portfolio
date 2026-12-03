import {
  Atom,
  Award,
  Box,
  CheckCircle2,
  Cloud,
  Code2,
  Cpu,
  Database,
  FileCode2,
  FileText,
  GitBranch,
  Globe,
  Layers,
  Layout,
  Mail,
  Palette,
  Server,
  Shield,
  Sparkles,
  Terminal,
  Wrench,
} from "lucide-react";

interface IconProps {
  className?: string;
}

export function GithubIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

export function GithubMarkIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
      />
    </svg>
  );
}

export function LinkedinIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

export function FigmaIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 5.5A3.5 3.5 0 0 1 8.5 2H12v7H8.5A3.5 3.5 0 0 1 5 5.5z" />
      <path d="M12 2h3.5a3.5 3.5 0 1 1 0 7H12V2z" />
      <path d="M12 12.5a3.5 3.5 0 1 1 7 0 3.5 3.5 0 1 1-7 0z" />
      <path d="M5 19.5A3.5 3.5 0 0 1 8.5 16H12v3.5a3.5 3.5 0 1 1-7 0z" />
      <path d="M5 12.5A3.5 3.5 0 0 1 8.5 9H12v7H8.5A3.5 3.5 0 0 1 5 12.5z" />
    </svg>
  );
}

export function FigmaMarkIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M8.5 2A3.5 3.5 0 0 0 8.5 9H12V2H8.5Zm0 7A3.5 3.5 0 0 0 8.5 16H12V9H8.5Zm0 7A3.5 3.5 0 1 0 12 19.5V16H8.5ZM12 2v7h3.5a3.5 3.5 0 1 0 0-7H12Zm3.5 7A3.5 3.5 0 1 0 15.5 16 3.5 3.5 0 0 0 15.5 9Z" />
    </svg>
  );
}

export function Html5Icon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M3.5 2.5h17l-1.55 17.1L12 21.5l-6.95-1.9L3.5 2.5Zm3.8 4.4.35 4.2h6.8l-.25 2.75-2.2.6-2.2-.6-.15-1.65H7.55l.25 3.25 4.2 1.2 4.2-1.2.55-6.4H9.65l-.2-2.05h7.4l.2-2.1H7.3Z"
      />
    </svg>
  );
}

export function Css3Icon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M3.5 2.5h17l-1.55 17.1L12 21.5l-6.95-1.9L3.5 2.5Zm3.85 4.4.2 2.1h6.9l-.2 2.05H8.3l.2 2.05h5.55l-.25 2.55-1.8.5-1.8-.5-.15-1.4H7.95l.2 2.95L12 18.4l3.85-1.1.75-8.3H9.5l-.2-2.1H7.35Z"
      />
    </svg>
  );
}

export function PythonMarkIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M11.9 2C8.9 2 9.1 3.3 9.1 3.3v1.4h5.8v.6H6.8S3.5 4.9 3.5 8.1v3.7s-.1 3.1 2.9 3.1h1.7v-2.1s-.1-1.9 1.9-1.9h4.6s1.8 0 1.8-1.8V4.8S16.7 2 11.9 2Zm-1.6 1.5a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6Z" />
      <path d="M12.1 22c3 0 2.8-1.3 2.8-1.3v-1.4H9.1v-.6h8.1s3.3.4 3.3-2.8v-3.7s.1-3.1-2.9-3.1h-1.7v2.1s.1 1.9-1.9 1.9H9.4s-1.8 0-1.8 1.8v4.3S7.3 22 12.1 22Zm1.6-1.5a.8.8 0 1 1 0-1.6.8.8 0 0 1 0 1.6Z" />
    </svg>
  );
}

export function JavaIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M10.4 7.6c-.7-.8-.1-1.7.7-2.4.9-.7 1.5-1.4 1.1-2.7 1 .8 1.4 1.8.8 2.9-.5.8-1.5 1.4-2.6 2.2Zm3-.6c-.4-.6 0-1.2.6-1.7.6-.5 1.1-1 .9-1.9.8.6 1.1 1.4.6 2.2-.4.6-1.2 1-2.1 1.4Z" />
      <path d="M6.5 10.2h8.6c1.9 0 3.2.8 3.2 2.3 0 1.4-1.2 2.4-3.1 2.4h-.8c-.5 1.3-1.7 2.1-3.4 2.1-2.5 0-4.5-1.6-4.5-4.3v-2.5Zm8.6 3.5c1.1 0 1.8-.5 1.8-1.2s-.7-1.1-1.8-1.1h-.4v2.3h.4Z" />
      <path d="M5.2 18.2c2.8.8 8.9.8 12.2 0 .5-.1.7.4.2.7-2.6 1.2-9.8 1.3-12.7.1-.4-.2-.2-.9.3-.8Zm1.5 2c2.4.6 7 .6 9.5-.1.4-.1.6.4.1.6-2.1.9-7.5 1-9.8 0-.4-.2-.2-.6.2-.5Z" />
    </svg>
  );
}

export function WindowsIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M3 5.4 10.8 4.3v7.1H3V5.4Zm9-.9L21 3.2v8.2h-9V4.5ZM3 12.6h7.8v7.1L3 18.6v-6Zm9 0h9v8.2l-9-1.3v-6.9Z" />
    </svg>
  );
}

export function PhotoshopIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <text
        x="12"
        y="16.5"
        textAnchor="middle"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="800"
        fontSize="12.5"
        letterSpacing="-0.5"
      >
        Ps
      </text>
    </svg>
  );
}

export function CanvaBadgeIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <text
        x="12"
        y="16.5"
        textAnchor="middle"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="800"
        fontSize="12"
        letterSpacing="-0.4"
      >
        Cv
      </text>
    </svg>
  );
}

export function CapCutBadgeIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <text
        x="12"
        y="16.5"
        textAnchor="middle"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="800"
        fontSize="12"
        letterSpacing="-0.4"
      >
        Cc
      </text>
    </svg>
  );
}

export function JavaScriptBadgeIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <text
        x="12"
        y="16.5"
        textAnchor="middle"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="900"
        fontSize="12.5"
        letterSpacing="-0.5"
      >
        JS
      </text>
    </svg>
  );
}

export function VsCodeIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M17.5 2.8 21 4.5v15l-3.5 1.7-8.3-7.9-4.5 3.4-1.9-.9V8.2l1.9-.9 4.5 3.4L17.5 2.8Zm-1.3 4.3-4.6 4.9 4.6 4.9V7.1Z" />
    </svg>
  );
}

interface TechIconProps {
  iconKey: string;
  className?: string;
}

const ICON_MAP = {
  html5: Html5Icon,
  css3: Css3Icon,
  java: JavaIcon,
  python: PythonMarkIcon,
  github: GithubIcon,
  "github-mark": GithubMarkIcon,
  linkedin: LinkedinIcon,
  figma: FigmaIcon,
  "figma-mark": FigmaMarkIcon,
  code: Code2,
  vscode: VsCodeIcon,
  ps: PhotoshopIcon,
  photoshop: PhotoshopIcon,
  windows: WindowsIcon,
  cv: CanvaBadgeIcon,
  canva: CanvaBadgeIcon,
  cc: CapCutBadgeIcon,
  capcut: CapCutBadgeIcon,
  react: Atom,
  nextjs: Layers,
  typescript: FileCode2,
  javascript: JavaScriptBadgeIcon,
  js: JavaScriptBadgeIcon,
  terminal: Terminal,
  cpu: Cpu,
  tailwind: Palette,
  motion: Sparkles,
  nodejs: Server,
  server: Server,
  shield: Shield,
  mongodb: Database,
  database: Database,
  git: GitBranch,
  mail: Mail,
  globe: Globe,
  cloud: Cloud,
  box: Box,
  layout: Layout,
  check: CheckCircle2,
  file: FileText,
  award: Award,
  wrench: Wrench,
} as const;

export const AVAILABLE_ICON_KEYS = Object.keys(ICON_MAP);

export function TechIcon({ iconKey, className = "h-5 w-5" }: TechIconProps) {
  const normalized = iconKey.toLowerCase().trim() as keyof typeof ICON_MAP;
  const IconComponent = ICON_MAP[normalized] || Code2;
  return <IconComponent className={className} aria-hidden="true" />;
}
