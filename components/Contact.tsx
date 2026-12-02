"use client";

import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  Send,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { SectionReveal } from "@/components/MotionPrimitives";
import { GithubIcon, LinkedinIcon } from "@/components/TechIcon";
import { resolveSectionSurface } from "@/lib/section-styles";
import type {
  ProfileDTO,
  SectionLayoutConfig,
  SocialLinkDTO,
} from "@/types/portfolio";

interface ContactProps {
  profile: ProfileDTO;
  socialLinks: SocialLinkDTO[];
  sectionConfig?: SectionLayoutConfig;
}

export function Contact({ profile, socialLinks, sectionConfig }: ContactProps) {
  const [formMountTime] = useState<number>(() => Date.now());
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const { surfaceStyle } = resolveSectionSurface(sectionConfig);

  const githubLink = socialLinks.find(
    (s) => s.platform.toLowerCase().includes("github") || s.iconKey === "github"
  );
  const linkedinLink = socialLinks.find(
    (s) => s.platform.toLowerCase().includes("linkedin") || s.iconKey === "linkedin"
  );

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus(null);

    if (fullName.trim().length < 2) {
      setStatus({ type: "error", text: "Please enter your full name (at least 2 characters)." });
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setStatus({ type: "error", text: "Please enter a valid email address." });
      return;
    }
    if (subject.trim().length < 3) {
      setStatus({ type: "error", text: "Please enter a subject (at least 3 characters)." });
      return;
    }
    if (message.trim().length < 10) {
      setStatus({ type: "error", text: "Message must be at least 10 characters." });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
          website,
          submittedAt: formMountTime,
        }),
      });

      const payload = await res.json();
      if (!res.ok || !payload.success) {
        setStatus({
          type: "error",
          text: payload.error || "Unable to send message right now. Please try again.",
        });
        return;
      }

      setStatus({
        type: "success",
        text: payload.data?.message || "Your message has been sent successfully!",
      });
      setFullName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch {
      setStatus({
        type: "error",
        text: "Network error while sending your message. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="contact"
      style={{ ...surfaceStyle, paddingBlock: "var(--cms-section-py)" }}
    >
      <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-6 lg:px-10">
        <SectionReveal>
          <div className="relative overflow-hidden rounded-[28px] border border-white/[0.09] bg-[#0e0e11] px-6 py-11 shadow-[0_24px_70px_rgba(0,0,0,0.22)] sm:px-10 sm:py-14 lg:px-12 lg:py-14">
            {/* Subtle corner metallic sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden"
            >
              <div className="absolute -left-24 -top-28 h-72 w-80 rotate-[-24deg] rounded-[100%] bg-gradient-to-b from-white/[0.08] via-white/[0.02] to-transparent blur-2xl" />
              <div className="absolute -bottom-28 -right-24 h-72 w-80 rotate-[-24deg] rounded-[100%] bg-gradient-to-t from-white/[0.07] via-white/[0.02] to-transparent blur-2xl" />
            </div>

            <div className="relative z-10 grid items-stretch gap-8 lg:grid-cols-12">
              {/* LEFT SIDE: Let's Connect Heading Block */}
              <div className="flex flex-col justify-center lg:col-span-3">
                <h2 className="font-editorial bg-gradient-to-b from-white via-white to-zinc-400 bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl lg:text-[2.6rem]">
                  {sectionConfig?.heading || "Let's connect"}
                </h2>

                <div className="mt-3.5 h-[2px] w-11 rounded-full bg-white/95" />

                <p className="mt-5 text-sm leading-relaxed text-zinc-400 sm:text-base">
                  {sectionConfig?.description ||
                    "Reach out for collaborations, Artificial Intelligence projects, or opportunities."}
                </p>
              </div>

              {/* RIGHT SIDE: Two Equal-Size Boxes */}
              <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 lg:col-span-9">
                {/* Box 1: Contact Form */}
                <SectionReveal className="h-full">
                  <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="flex h-full flex-col justify-between rounded-2xl border border-white/[0.1] bg-[#141417]/95 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] sm:p-7"
                  >
                    <div>
                      <div className="hidden" aria-hidden="true">
                        <label htmlFor="contact-website">Website</label>
                        <input
                          id="contact-website"
                          name="website"
                          type="text"
                          tabIndex={-1}
                          autoComplete="off"
                          value={website}
                          onChange={(e) => setWebsite(e.target.value)}
                        />
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="fullName"
                            className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-300"
                          >
                            Name
                          </label>
                          <input
                            id="fullName"
                            name="fullName"
                            type="text"
                            required
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Your full name"
                            className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-white placeholder-zinc-500 outline-none transition-colors focus:border-white/50"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="email"
                            className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-300"
                          >
                            Email
                          </label>
                          <input
                            id="email"
                            name="email"
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@domain.com"
                            className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-white placeholder-zinc-500 outline-none transition-colors focus:border-white/50"
                          />
                        </div>
                      </div>

                      <div className="mt-4">
                        <label
                          htmlFor="subject"
                          className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-300"
                        >
                          Subject
                        </label>
                        <input
                          id="subject"
                          name="subject"
                          type="text"
                          required
                          value={subject}
                          onChange={(e) => setSubject(e.target.value)}
                          placeholder="Collaboration or inquiry subject"
                          className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-white placeholder-zinc-500 outline-none transition-colors focus:border-white/50"
                        />
                      </div>

                      <div className="mt-4">
                        <label
                          htmlFor="message"
                          className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-300"
                        >
                          Message
                        </label>
                        <textarea
                          id="message"
                          name="message"
                          rows={5}
                          required
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="Write your message here..."
                          className="w-full rounded-xl border border-white/15 bg-white/[0.04] p-3.5 text-sm text-white placeholder-zinc-500 outline-none transition-colors focus:border-white/50"
                        />
                      </div>

                      {status && (
                        <div
                          role="alert"
                          className={`mt-4 flex items-start gap-3 rounded-2xl border p-3.5 text-sm ${
                            status.type === "success"
                              ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
                              : "border-red-500/35 bg-red-500/10 text-red-300"
                          }`}
                        >
                          {status.type === "success" ? (
                            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                          ) : (
                            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                          )}
                          <span>{status.text}</span>
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      style={{ borderRadius: "var(--cms-btn-radius)" }}
                      className="silver-glow-btn mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 bg-white px-7 text-sm font-bold text-[#080808] transition-all hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-60 sm:w-fit"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Sending Message...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" />
                          Send Message
                        </>
                      )}
                    </button>
                  </form>
                </SectionReveal>

                {/* Box 2: Direct Channels */}
                <SectionReveal delay={0.08} className="h-full">
                  <div className="flex h-full flex-col justify-between rounded-2xl border border-white/[0.1] bg-[#141417]/95 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] sm:p-7">
                    <div>
                      <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.05] px-3.5 py-1 text-xs font-semibold text-zinc-200">
                        <Sparkles className="h-3.5 w-3.5 text-white" />
                        Direct Channels
                      </span>

                      <h3 className="mt-4 text-xl font-bold tracking-tight text-white sm:text-2xl">
                        Get in touch directly
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                        Prefer direct email or professional networks? Reach out through any of the channels below.
                      </p>

                      <div className="mt-6 space-y-3">
                        <a
                          href={`mailto:${profile.email}`}
                          className="flex items-start gap-3.5 rounded-xl border border-white/[0.09] bg-[#1b1b1f]/90 p-3.5 transition-colors hover:border-white/30"
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.05] text-white">
                            <Mail className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                              Email
                            </p>
                            <p className="mt-0.5 truncate text-sm font-semibold text-white">
                              {profile.email}
                            </p>
                          </div>
                        </a>

                        {linkedinLink && (
                          <a
                            href={linkedinLink.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-start gap-3.5 rounded-xl border border-white/[0.09] bg-[#1b1b1f]/90 p-3.5 transition-colors hover:border-white/30"
                          >
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.05] text-white">
                              <LinkedinIcon className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                                LinkedIn
                              </p>
                              <p className="mt-0.5 truncate text-sm font-semibold text-white">
                                {linkedinLink.label}
                              </p>
                            </div>
                          </a>
                        )}

                        {githubLink && (
                          <a
                            href={githubLink.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-start gap-3.5 rounded-xl border border-white/[0.09] bg-[#1b1b1f]/90 p-3.5 transition-colors hover:border-white/30"
                          >
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.05] text-white">
                              <GithubIcon className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                                GitHub
                              </p>
                              <p className="mt-0.5 truncate text-sm font-semibold text-white">
                                {githubLink.label}
                              </p>
                            </div>
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="mt-6 space-y-2.5 border-t border-white/[0.08] pt-5 text-sm">
                      <div className="flex items-center gap-2.5 text-zinc-300">
                        <MapPin className="h-4 w-4 shrink-0 text-zinc-400" />
                        <span>{profile.location}</span>
                      </div>
                      <div className="flex items-center gap-2.5 text-zinc-300">
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.6)]" />
                        <span>{profile.availabilityStatus}</span>
                      </div>
                    </div>
                  </div>
                </SectionReveal>
              </div>
            </div>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
