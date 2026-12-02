"use client";

import { CheckCircle2, AlertCircle, Loader2, Save } from "lucide-react";
import { useState } from "react";
import { FileUploadField } from "@/components/admin/FileUploadField";
import {
  ABOUT_CARD_ICON_OPTIONS,
  resolveAboutCardIcon,
  type AboutCardIconKey,
} from "@/lib/about-icons";
import type { ProfileDTO } from "@/types/portfolio";

interface ProfileAndAboutEditorProps {
  mode: "profile" | "about";
  profile: ProfileDTO;
  onSaved: (updated: ProfileDTO) => void;
}

export function ProfileAndAboutEditor({
  mode,
  profile,
  onSaved,
}: ProfileAndAboutEditorProps) {
  const [form, setForm] = useState<ProfileDTO>(profile);
  const [interestsInput, setInterestsInput] = useState(
    profile.aboutInterests.join(", ")
  );
  const [strengthsInput, setStrengthsInput] = useState(
    profile.aboutStrengths.join(", ")
  );
  const [floatingInput, setFloatingInput] = useState(
    profile.floatingTechIcons.map((t) => `${t.name}:${t.iconKey}`).join(", ")
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const splitLines = (text: string) =>
    text
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

  const splitComma = (text: string) =>
    text
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const floatingTechIcons = splitComma(floatingInput).map((pair) => {
      const [name, iconKey] = pair.split(":");
      return {
        name: (name || "Code").trim(),
        iconKey: (iconKey || name || "code").trim().toLowerCase(),
      };
    });

    const payload: ProfileDTO = {
      ...form,
      aboutInterests: splitComma(interestsInput),
      aboutStrengths: splitComma(strengthsInput),
      floatingTechIcons,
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
      setFeedback({ type: "success", text: "Changes saved to MongoDB." });
    } catch {
      setFeedback({ type: "error", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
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

      {mode === "profile" ? (
        <div className="grid gap-5 rounded-3xl border border-zinc-200 bg-white p-6 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
              Full Name
            </label>
            <input
              type="text"
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="h-11 w-full rounded-xl border border-zinc-300 px-3.5 text-sm outline-none focus:border-[#8B5CF6]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
              Logo Initials
            </label>
            <input
              type="text"
              required
              maxLength={8}
              value={form.initials}
              onChange={(e) => setForm({ ...form, initials: e.target.value })}
              className="h-11 w-full rounded-xl border border-zinc-300 px-3.5 text-sm outline-none focus:border-[#8B5CF6]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
              Greeting Line
            </label>
            <input
              type="text"
              value={form.greeting}
              onChange={(e) => setForm({ ...form, greeting: e.target.value })}
              className="h-11 w-full rounded-xl border border-zinc-300 px-3.5 text-sm outline-none focus:border-[#8B5CF6]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
              Professional Title
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="h-11 w-full rounded-xl border border-zinc-300 px-3.5 text-sm outline-none focus:border-[#8B5CF6]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
              Contact Email
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="h-11 w-full rounded-xl border border-zinc-300 px-3.5 text-sm outline-none focus:border-[#8B5CF6]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
              Location
            </label>
            <input
              type="text"
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="h-11 w-full rounded-xl border border-zinc-300 px-3.5 text-sm outline-none focus:border-[#8B5CF6]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
              Availability Status
            </label>
            <input
              type="text"
              required
              value={form.availabilityStatus}
              onChange={(e) =>
                setForm({ ...form, availabilityStatus: e.target.value })
              }
              className="h-11 w-full rounded-xl border border-zinc-300 px-3.5 text-sm outline-none focus:border-[#8B5CF6]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
              Short Hero Introduction
            </label>
            <textarea
              rows={3}
              required
              value={form.shortBio}
              onChange={(e) => setForm({ ...form, shortBio: e.target.value })}
              className="w-full rounded-xl border border-zinc-300 p-3.5 text-sm outline-none focus:border-[#8B5CF6]"
            />
          </div>

          <div className="sm:col-span-2">
            <FileUploadField
              label="Profile Photograph (JPEG, PNG, WebP, AVIF)"
              folder="profile"
              accept="image/jpeg,image/png,image/webp,image/avif"
              value={form.profileImageUrl}
              onChangeUrl={(url) => setForm({ ...form, profileImageUrl: url })}
              onUploaded={({ url, publicId }) =>
                setForm({
                  ...form,
                  profileImageUrl: url,
                  profileImagePublicId: publicId,
                })
              }
            />
          </div>

          <div className="sm:col-span-2">
            <FileUploadField
              label="Resume / CV Document (PDF)"
              folder="cv"
              accept="application/pdf"
              value={form.cvUrl}
              onChangeUrl={(url) => setForm({ ...form, cvUrl: url })}
              onUploaded={({ url }) => setForm({ ...form, cvUrl: url })}
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
              Floating Tech Icons (format: Name:iconKey, comma-separated)
            </label>
            <input
              type="text"
              value={floatingInput}
              onChange={(e) => setFloatingInput(e.target.value)}
              placeholder="React:react, Next.js:nextjs, TypeScript:typescript, MongoDB:mongodb"
              className="h-11 w-full rounded-xl border border-zinc-300 px-3.5 text-sm outline-none focus:border-[#8B5CF6]"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Primary About Me Card Controls */}
          <div className="grid gap-5 rounded-3xl border border-zinc-200 bg-white p-6">
            <div className="border-b border-zinc-100 pb-4">
              <h3 className="text-sm font-bold text-[#111111]">
                About Me Card Header &amp; Biography
              </h3>
              <p className="mt-1 text-xs text-zinc-500">
                Controls the centered title, white underline divider, and biography shown inside the dark About Me container.
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                About Section Heading
              </label>
              <input
                type="text"
                required
                value={form.aboutHeading ?? "About Me"}
                onChange={(e) => setForm({ ...form, aboutHeading: e.target.value })}
                placeholder="About Me"
                className="h-11 w-full rounded-xl border border-zinc-300 px-3.5 text-sm font-semibold outline-none focus:border-[#8B5CF6]"
              />
              <p className="mt-1 text-[11px] text-zinc-500">
                Rendered in editorial serif typography with the silver vertical gradient effect.
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                Centered Biography Paragraph
              </label>
              <textarea
                rows={4}
                required
                value={form.aboutBio}
                onChange={(e) => setForm({ ...form, aboutBio: e.target.value })}
                className="w-full rounded-xl border border-zinc-300 p-3.5 text-sm outline-none focus:border-[#8B5CF6]"
              />
            </div>

            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3">
              <div>
                <p className="text-xs font-bold text-[#111111]">
                  Show Extended Details Below Cards
                </p>
                <p className="text-[11px] text-zinc-500">
                  Keep disabled for the clean 3-card minimal layout, or enable to also show highlights, interests, strengths, ambitions, and goals.
                </p>
              </div>
              <input
                type="checkbox"
                checked={Boolean(form.aboutShowExtendedDetails)}
                onChange={(e) =>
                  setForm({
                    ...form,
                    aboutShowExtendedDetails: e.target.checked,
                  })
                }
                className="h-4 w-4 accent-[#8B5CF6]"
              />
            </label>
          </div>

          {/* 3 Centered Feature Cards Editor */}
          <div className="grid gap-5 lg:grid-cols-3">
            {(
              [
                ["focusAreasCard", "Card 1 (Left)", "laptop"],
                ["academicsCard", "Card 2 (Center)", "book-open"],
                ["careerPhilosophyCard", "Card 3 (Right)", "lightbulb"],
              ] as const
            ).map(([fieldKey, label, fallbackIcon]) => {
              const card = form[fieldKey];
              const selectedIconKey = (card.iconKey || fallbackIcon) as AboutCardIconKey;
              const CardIcon = resolveAboutCardIcon(selectedIconKey, fallbackIcon);
              return (
                <div
                  key={fieldKey}
                  className="space-y-3.5 rounded-3xl border border-zinc-200 bg-white p-5"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#8B5CF6]">
                      {label}
                    </h3>
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 bg-[#111111] text-white">
                      <CardIcon className="h-4 w-4" />
                    </span>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-zinc-600">
                      Card Icon
                    </label>
                    <select
                      value={selectedIconKey}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          [fieldKey]: { ...card, iconKey: e.target.value },
                        })
                      }
                      className="h-10 w-full rounded-xl border border-zinc-300 bg-white px-3 text-xs font-medium outline-none focus:border-[#8B5CF6]"
                    >
                      {ABOUT_CARD_ICON_OPTIONS.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-zinc-600">
                      Card Title
                    </label>
                    <input
                      type="text"
                      required
                      value={card.title}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          [fieldKey]: { ...card, title: e.target.value },
                        })
                      }
                      placeholder="Card Title"
                      className="h-10 w-full rounded-xl border border-zinc-300 px-3 text-sm font-semibold outline-none focus:border-[#8B5CF6]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-zinc-600">
                      Card Description
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={card.description}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          [fieldKey]: { ...card, description: e.target.value },
                        })
                      }
                      placeholder="Card Description"
                      className="w-full rounded-xl border border-zinc-300 p-3 text-xs outline-none focus:border-[#8B5CF6]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-zinc-600">
                      Optional Highlights (when extended details are shown)
                    </label>
                    <textarea
                      rows={2}
                      value={card.highlights.join("\n")}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          [fieldKey]: {
                            ...card,
                            highlights: splitLines(e.target.value),
                          },
                        })
                      }
                      placeholder="Bullet highlights (one per line)"
                      className="w-full rounded-xl border border-zinc-300 p-3 text-xs outline-none focus:border-[#8B5CF6]"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Extended About Details (Optional) */}
          <div className="grid gap-5 rounded-3xl border border-zinc-200 bg-white p-6">
            <div className="border-b border-zinc-100 pb-3">
              <h3 className="text-sm font-bold text-[#111111]">
                Extended About Details (Optional)
              </h3>
              <p className="mt-1 text-xs text-zinc-500">
                Displayed below the 3 cards when &ldquo;Show Extended Details Below Cards&rdquo; is enabled above.
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                Educational Background Summary
              </label>
              <textarea
                rows={2}
                value={form.aboutEducationSummary}
                onChange={(e) =>
                  setForm({ ...form, aboutEducationSummary: e.target.value })
                }
                className="w-full rounded-xl border border-zinc-300 p-3.5 text-sm outline-none focus:border-[#8B5CF6]"
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                  Career Ambitions
                </label>
                <textarea
                  rows={3}
                  value={form.aboutAmbitions}
                  onChange={(e) =>
                    setForm({ ...form, aboutAmbitions: e.target.value })
                  }
                  className="w-full rounded-xl border border-zinc-300 p-3.5 text-sm outline-none focus:border-[#8B5CF6]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                  Professional Goals
                </label>
                <textarea
                  rows={3}
                  value={form.aboutGoals}
                  onChange={(e) =>
                    setForm({ ...form, aboutGoals: e.target.value })
                  }
                  className="w-full rounded-xl border border-zinc-300 p-3.5 text-sm outline-none focus:border-[#8B5CF6]"
                />
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                  Technical Interests (comma-separated)
                </label>
                <input
                  type="text"
                  value={interestsInput}
                  onChange={(e) => setInterestsInput(e.target.value)}
                  className="h-11 w-full rounded-xl border border-zinc-300 px-3.5 text-sm outline-none focus:border-[#8B5CF6]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                  Personal Strengths (comma-separated)
                </label>
                <input
                  type="text"
                  value={strengthsInput}
                  onChange={(e) => setStrengthsInput(e.target.value)}
                  className="h-11 w-full rounded-xl border border-zinc-300 px-3.5 text-sm outline-none focus:border-[#8B5CF6]"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={saving}
        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#111111] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#8B5CF6] disabled:opacity-60"
      >
        {saving ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Saving...
          </>
        ) : (
          <>
            <Save className="h-4 w-4" />
            Save {mode === "profile" ? "Profile" : "About Me"}
          </>
        )}
      </button>
    </form>
  );
}
