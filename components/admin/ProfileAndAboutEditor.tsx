"use client";

import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  Cpu,
  FileText,
  GraduationCap,
  ImageIcon,
  Layers,
  Loader2,
  MapPin,
  RotateCcw,
  Save,
  Sparkles,
  User,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FileUploadField } from "@/components/admin/FileUploadField";
import { getCloudinaryPreviewUrl } from "@/lib/cloudinary-url";
import type { ProfileDTO } from "@/types/portfolio";

interface ProfileAndAboutEditorProps {
  mode?: "profile";
  profile: ProfileDTO;
  onSaved: (updated: ProfileDTO) => void;
}

const inputCls =
  "h-10 w-full rounded-xl border border-[#DDD6FE]/90 bg-white px-3.5 text-sm text-[#111111] shadow-[inset_0_1px_2px_rgba(17,17,17,0.02)] outline-none transition-colors focus:border-[#7C3AED] focus:ring-2 focus:ring-[#8B5CF6]/15";

const labelCls =
  "mb-1.5 block text-xs font-semibold text-zinc-700";

const AVAILABILITY_SUGGESTIONS = [
  "B.Sc. (Hons) in Artificial Intelligence · SLIIT",
  "B.Sc. (Hons) in Data Science · SLIIT",
  "Open for AI & ML Internships",
  "Available for Software Engineering Roles",
];

export function ProfileAndAboutEditor({
  profile,
  onSaved,
}: ProfileAndAboutEditorProps) {
  const router = useRouter();
  const [form, setForm] = useState<ProfileDTO>(profile);
  const [floatingInput, setFloatingInput] = useState(
    profile.floatingTechIcons.map((t) => `${t.name}:${t.iconKey}`).join(", ")
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const splitComma = (text: string) =>
    text
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

  function parseFloatingTech() {
    return splitComma(floatingInput).map((pair) => {
      const [name, iconKey] = pair.split(":");
      return {
        name: (name || "Code").trim(),
        iconKey: (iconKey || name || "code").trim().toLowerCase(),
      };
    });
  }

  function handleReset() {
    setForm(profile);
    setFloatingInput(
      profile.floatingTechIcons.map((t) => `${t.name}:${t.iconKey}`).join(", ")
    );
    setFeedback(null);
  }

  async function persistProfileToDb(candidate: ProfileDTO, successText: string) {
    setSaving(true);
    setFeedback(null);
    const payload: ProfileDTO = {
      ...candidate,
      floatingTechIcons: parseFloatingTech(),
    };

    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({
          type: "error",
          text: json.error || "Failed to save profile.",
        });
        return;
      }
      onSaved(json.data);
      setForm(json.data);
      setFeedback({ type: "success", text: successText });
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await persistProfileToDb(form, "Profile & Hero changes saved to MongoDB.");
  }

  const parsedTechPreview = splitComma(floatingInput).map((pair) => {
    const [name] = pair.split(":");
    return (name || "").trim();
  }).filter(Boolean);

  return (
    <form onSubmit={handleSubmit}>
      {/* Flush Dark Purple Gradient Silk-Wave Header Banner fitted directly inside <main> */}
      <div className="relative -mx-5 -mt-5 mb-6 overflow-hidden border-b border-[#8B5CF6]/25 bg-gradient-to-r from-[#1A0D33] via-[#2B1554] to-[#431B7A] px-6 py-5 text-white sm:-mx-7 sm:-mt-7 sm:px-8 sm:py-6 lg:-mx-8 lg:-mt-8">
        {/* Layered SVG flowing silk wave ribbons matching reference */}
        <svg
          aria-hidden="true"
          viewBox="0 0 900 160"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="profile-wave-1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7C3AED" stopOpacity="0" />
              <stop offset="45%" stopColor="#A855F7" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#E9D5FF" stopOpacity="0.42" />
            </linearGradient>
            <linearGradient id="profile-wave-2" x1="15%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#6D28D9" stopOpacity="0" />
              <stop offset="55%" stopColor="#C084FC" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#F5F3FF" stopOpacity="0.45" />
            </linearGradient>
          </defs>
          <path
            d="M280,160 C430,150 560,72 720,40 C795,25 855,10 900,0 L900,160 Z"
            fill="url(#profile-wave-1)"
          />
          <path
            d="M390,160 C540,120 660,128 780,68 C835,40 875,20 900,8"
            fill="none"
            stroke="#E9D5FF"
            strokeOpacity="0.42"
            strokeWidth="2"
          />
          <path
            d="M460,160 C600,98 710,145 835,54 C862,34 884,18 900,12 L900,160 Z"
            fill="url(#profile-wave-2)"
          />
          <path
            d="M520,160 C650,92 750,115 900,26"
            fill="none"
            stroke="#C084FC"
            strokeOpacity="0.55"
            strokeWidth="1.5"
          />
        </svg>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-12 h-44 w-72 rounded-full bg-[#A855F7]/30 blur-3xl"
        />

        <div className="relative z-10 flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-[#E9D5FF] shadow-[0_0_20px_rgba(167,139,250,0.4)]">
            <User className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-white sm:text-xl">
              Profile &amp; Hero Settings
            </h2>
            <p className="text-xs text-purple-200/85">
              Manage your personal details, professional information, and hero section content.
            </p>
          </div>
        </div>
      </div>

      {/* Form Body Cards sitting cleanly directly inside <main> */}
      <div className="space-y-5">
          {feedback && (
            <div
              className={`flex items-center gap-2.5 rounded-2xl border p-4 text-sm ${
                feedback.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-red-200 bg-red-50 text-red-800"
              }`}
            >
              {feedback.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          {/* Row 1: Personal Info & Professional Info */}
          <div className="grid gap-5 lg:grid-cols-2">
            {/* Personal Information Card */}
            <div className="overflow-hidden rounded-2xl border border-[#C4B5FD]/60 bg-white/85 shadow-[0_6px_22px_rgba(109,40,217,0.05)] backdrop-blur-sm">
              <div className="flex items-center gap-3 border-b border-[#EDE9FE] bg-[#F7F4FF]/90 px-5 py-3.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EDE9FE] text-[#6D28D9]">
                  <User className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#111111]">
                    Personal Information
                  </h3>
                  <p className="text-[11px] text-zinc-500">
                    Your basic identity and contact details.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 p-5 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>
                    Logo Initials <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={8}
                    value={form.initials}
                    onChange={(e) => setForm({ ...form, initials: e.target.value })}
                    className={`${inputCls} font-mono`}
                  />
                </div>

                <div>
                  <label className={labelCls}>Greeting Line</label>
                  <input
                    type="text"
                    value={form.greeting}
                    onChange={(e) => setForm({ ...form, greeting: e.target.value })}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>
                    Contact Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>
            </div>

            {/* Professional Information Card */}
            <div className="overflow-hidden rounded-2xl border border-[#C4B5FD]/60 bg-white/85 shadow-[0_6px_22px_rgba(109,40,217,0.05)] backdrop-blur-sm">
              <div className="flex items-center gap-3 border-b border-[#EDE9FE] bg-[#F7F4FF]/90 px-5 py-3.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EDE9FE] text-[#6D28D9]">
                  <Briefcase className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#111111]">
                    Professional Information
                  </h3>
                  <p className="text-[11px] text-zinc-500">
                    Your professional title and location.
                  </p>
                </div>
              </div>

              <div className="space-y-4 p-5">
                <div>
                  <label className={labelCls}>
                    Professional Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>
                    Location <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7C3AED]" />
                    <input
                      type="text"
                      required
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      className={`${inputCls} pl-9`}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Availability & Program + Hero Introduction */}
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Availability & Program */}
            <div className="overflow-hidden rounded-2xl border border-[#C4B5FD]/60 bg-white/85 shadow-[0_6px_22px_rgba(109,40,217,0.05)] backdrop-blur-sm lg:col-span-5">
              <div className="flex items-center gap-3 border-b border-[#EDE9FE] bg-[#F7F4FF]/90 px-5 py-3.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EDE9FE] text-[#6D28D9]">
                  <Layers className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#111111]">
                    Availability &amp; Program
                  </h3>
                  <p className="text-[11px] text-zinc-500">
                    Your current academic status and program.
                  </p>
                </div>
              </div>

              <div className="space-y-3 p-5">
                <div>
                  <label className={labelCls}>
                    Availability Status <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <GraduationCap className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7C3AED]" />
                    <input
                      type="text"
                      required
                      list="availability-presets"
                      value={form.availabilityStatus}
                      onChange={(e) =>
                        setForm({ ...form, availabilityStatus: e.target.value })
                      }
                      className={`${inputCls} pl-9`}
                    />
                    <datalist id="availability-presets">
                      {AVAILABILITY_SUGGESTIONS.map((s) => (
                        <option key={s} value={s} />
                      ))}
                    </datalist>
                  </div>
                </div>
              </div>
            </div>

            {/* Hero Introduction */}
            <div className="overflow-hidden rounded-2xl border border-[#C4B5FD]/60 bg-white/85 shadow-[0_6px_22px_rgba(109,40,217,0.05)] backdrop-blur-sm lg:col-span-7">
              <div className="flex items-center gap-3 border-b border-[#EDE9FE] bg-[#F7F4FF]/90 px-5 py-3.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EDE9FE] text-[#6D28D9]">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#111111]">
                    Hero Introduction
                  </h3>
                  <p className="text-[11px] text-zinc-500">
                    A short introduction for your portfolio&apos;s hero section.
                  </p>
                </div>
              </div>

              <div className="p-5">
                <label className={labelCls}>
                  Short Hero Introduction <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.shortBio}
                  onChange={(e) => setForm({ ...form, shortBio: e.target.value })}
                  className="w-full rounded-xl border border-[#DDD6FE]/90 bg-white p-3.5 text-sm text-[#111111] outline-none transition-colors focus:border-[#7C3AED] focus:ring-2 focus:ring-[#8B5CF6]/15"
                />
              </div>
            </div>
          </div>

          {/* Row 3: Left = Square Profile Photograph Card | Right = Stacked CV & Floating Tech Icons */}
          <div className="grid items-stretch gap-5 lg:grid-cols-12">
            {/* LEFT: Profile Photograph Square Card */}
            <div className="flex flex-col overflow-hidden rounded-2xl border border-[#C4B5FD]/60 bg-white/85 shadow-[0_6px_22px_rgba(109,40,217,0.05)] backdrop-blur-sm lg:col-span-5">
              <div className="flex items-center gap-3 border-b border-[#EDE9FE] bg-[#F7F4FF]/90 px-5 py-3.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EDE9FE] text-[#6D28D9]">
                  <ImageIcon className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#111111]">
                    Profile Photograph
                  </h3>
                  <p className="text-[11px] text-zinc-500">
                    Your profile photo for the portfolio.
                  </p>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                <div className="mx-auto flex aspect-square w-44 items-center justify-center overflow-hidden rounded-2xl border-2 border-white bg-[#141417] p-1.5 ring-2 ring-[#8B5CF6]/40 shadow-md sm:w-48">
                  {form.profileImageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={getCloudinaryPreviewUrl(form.profileImageUrl, 600)}
                      alt={form.fullName || "Profile Portrait"}
                      style={{
                        objectFit:
                          form.profileImageTransform?.objectFit === "fill"
                            ? "fill"
                            : "contain",
                        objectPosition:
                          form.profileImageTransform?.objectPosition || "50% 50%",
                      }}
                      className="h-full w-full rounded-xl"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-zinc-400">
                      <User className="h-10 w-10" />
                    </div>
                  )}
                </div>

                <FileUploadField
                  stackedActions
                  label="Profile Photograph (JPEG, PNG, WebP, AVIF)"
                  folder="profile"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  value={form.profileImageUrl}
                  transformValue={form.profileImageTransform}
                  onTransformChange={(t) =>
                    setForm((prev) => ({ ...prev, profileImageTransform: t }))
                  }
                  onChangeUrl={(url) =>
                    setForm((prev) => ({ ...prev, profileImageUrl: url }))
                  }
                  onUploaded={async ({ url, publicId, transformSettings }) => {
                    const nextProfile: ProfileDTO = {
                      ...form,
                      profileImageUrl: url,
                      profileImagePublicId: publicId,
                      ...(transformSettings
                        ? { profileImageTransform: transformSettings }
                        : {}),
                    };
                    setForm(nextProfile);
                    await persistProfileToDb(
                      nextProfile,
                      "Profile photograph updated and synced to your live portfolio."
                    );
                  }}
                />
              </div>
            </div>

            {/* RIGHT: Resume / CV Document above Floating Tech Icons */}
            <div className="flex flex-col justify-between gap-5 lg:col-span-7">
              <div className="overflow-hidden rounded-2xl border border-[#C4B5FD]/60 bg-white/85 shadow-[0_6px_22px_rgba(109,40,217,0.05)] backdrop-blur-sm">
                <div className="flex items-center gap-3 border-b border-[#EDE9FE] bg-[#F7F4FF]/90 px-5 py-3.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EDE9FE] text-[#6D28D9]">
                    <FileText className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#111111]">
                      Resume / CV Document
                    </h3>
                    <p className="text-[11px] text-zinc-500">
                      Optional downloadable PDF linked from navigation.
                    </p>
                  </div>
                </div>
                <div className="p-5">
                  <FileUploadField
                    label="Resume / CV Document (PDF)"
                    folder="cv"
                    accept="application/pdf"
                    value={form.cvUrl}
                    onChangeUrl={(url) => setForm({ ...form, cvUrl: url })}
                    onUploaded={({ url }) => setForm({ ...form, cvUrl: url })}
                  />
                </div>
              </div>

              <div className="flex-1 overflow-hidden rounded-2xl border border-[#C4B5FD]/60 bg-white/85 shadow-[0_6px_22px_rgba(109,40,217,0.05)] backdrop-blur-sm">
                <div className="flex items-center gap-3 border-b border-[#EDE9FE] bg-[#F7F4FF]/90 px-5 py-3.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EDE9FE] text-[#6D28D9]">
                    <Cpu className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#111111]">
                      Floating Hero Tech Icons
                    </h3>
                    <p className="text-[11px] text-zinc-500">
                      Format: Name:iconKey, comma-separated.
                    </p>
                  </div>
                </div>
                <div className="space-y-3 p-5">
                  <input
                    type="text"
                    value={floatingInput}
                    onChange={(e) => setFloatingInput(e.target.value)}
                    placeholder="React:react, Next.js:nextjs, TypeScript:typescript, MongoDB:mongodb"
                    className={inputCls}
                  />
                  {parsedTechPreview.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {parsedTechPreview.map((badge, idx) => (
                        <span
                          key={`${badge}-${idx}`}
                          className="rounded-full border border-[#C4B5FD]/70 bg-[#F3E8FF]/70 px-2.5 py-0.5 text-[11px] font-semibold text-[#6D28D9]"
                        >
                          {badge}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Action Buttons */}
          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-zinc-200 bg-white px-5 text-xs font-semibold text-zinc-700 shadow-xs transition-colors hover:border-[#8B5CF6] hover:text-[#111111]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Changes
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-gradient-to-r from-[#2D1259] via-[#4C1D95] to-[#6D28D9] px-6 text-xs font-semibold text-white shadow-[0_8px_22px_rgba(76,29,149,0.32)] transition-all hover:brightness-110 disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-3.5 w-3.5" />
                  Save Profile
                </>
              )}
            </button>
          </div>
      </div>
    </form>
  );
}
