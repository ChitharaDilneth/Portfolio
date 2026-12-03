import { ArrowLeft, Calendar, ExternalLink, FolderGit2, Star } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PortfolioShell } from "@/components/PortfolioShell";
import { GithubIcon } from "@/components/TechIcon";
import { optimizeCloudinaryUrl } from "@/lib/cloudinary-url";
import { getPortfolioData, getProjectBySlugOrId } from "@/lib/portfolio-data";

export const dynamic = "force-dynamic";

interface ProjectDetailProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProjectDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlugOrId(slug);
  if (!project) {
    return { title: "Project Not Found" };
  }
  return {
    title: project.title,
    description: project.summary,
    openGraph: {
      title: project.title,
      description: project.summary,
      images: project.thumbnailUrl ? [project.thumbnailUrl] : undefined,
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectDetailProps) {
  const { slug } = await params;
  const [data, project] = await Promise.all([
    getPortfolioData(),
    getProjectBySlugOrId(slug),
  ]);

  if (!project) {
    notFound();
  }

  return (
    <PortfolioShell
      profile={data.profile}
      socialLinks={data.socialLinks}
      settings={data.settings}
      syncToken={data.syncToken}
    >
      <article className="pt-28 pb-16 sm:pt-32 sm:pb-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-400 transition-colors hover:text-[var(--cms-accent-light)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Projects
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-xs font-semibold text-white">
              {project.category}
            </span>
            {project.featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--cms-accent)] px-3 py-1 text-xs font-semibold text-white">
                <Star className="h-3 w-3 fill-white" />
                Featured Project
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-400">
              <Calendar className="h-3.5 w-3.5 text-[var(--cms-accent)]" />
              Completed {project.completionDate}
            </span>
          </div>

          <h1 className="mt-4 bg-gradient-to-b from-white via-white to-zinc-400 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-5xl">
            {project.title}
          </h1>

          <p className="mt-4 text-lg leading-relaxed text-zinc-400">
            {project.summary}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 text-sm font-semibold text-white transition-colors hover:border-[var(--cms-accent)]"
              >
                <GithubIcon className="h-4 w-4" />
                View Source on GitHub
              </a>
            )}
            {project.liveDemoUrl && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="silver-glow-btn inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-bold text-[#080808] transition-all hover:bg-zinc-200"
              >
                <ExternalLink className="h-4 w-4" />
                Launch Live Demo
              </a>
            )}
          </div>

          <div className="relative mt-10 aspect-[16/9] w-full overflow-hidden rounded-3xl border border-white/10 bg-[#111111] shadow-2xl">
            <Image
              src={optimizeCloudinaryUrl(
                project.thumbnailUrl || "/images/project-placeholder.svg",
                { width: 1400, crop: "limit" }
              )}
              alt={project.title}
              fill
              priority
              unoptimized={Boolean(project.thumbnailUrl?.startsWith("/uploads/"))}
              sizes="(max-width: 1024px) 95vw, 896px"
              className="object-cover"
            />
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-12">
            <div className="space-y-6 md:col-span-8">
              <section className="glass-card rounded-3xl p-6 sm:p-8">
                <h2 className="text-xl font-bold text-white">Project Overview</h2>
                <div className="mt-3 whitespace-pre-line leading-relaxed text-zinc-300">
                  {project.description}
                </div>
              </section>

              {project.highlights.length > 0 && (
                <section className="glass-card rounded-3xl p-6">
                  <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--cms-accent-light)]">
                    <FolderGit2 className="h-4 w-4 text-[var(--cms-accent)]" />
                    Key Highlights
                  </h2>
                  <ul className="mt-4 space-y-2.5 text-sm text-zinc-300">
                    {project.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--cms-accent)]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            <aside className="md:col-span-4">
              <div className="glass-card rounded-3xl p-6">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--cms-accent-light)]">
                  Technologies Used
                </h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-xs text-zinc-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </article>
    </PortfolioShell>
  );
}
