"use client";

import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  ImageIcon,
  LayoutGrid,
  Loader2,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Type,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FileUploadField } from "@/components/admin/FileUploadField";
import {
  ABOUT_CARD_ICON_OPTIONS,
  resolveAboutCardIcon,
  type AboutCardIconKey,
} from "@/lib/about-icons";
import type {
  AboutCardData,
  AboutSectionConfig,
  ProfileDTO,
} from "@/types/portfolio";

interface AboutMeManagerProps {
  profile: ProfileDTO;
  onSaved: (updated: ProfileDTO) => void;
}

type EditorTab = "content" | "cards" | "style" | "extended";

const DEFAULT_ABOUT_CONFIG: AboutSectionConfig = {
  sectionEnabled: true,
  outerBackground: "#F5F6F7",
  outerPaddingY: "default",
  containerBackground: "#0E0E11",
  containerBorderColor: "",
  containerRadiusPx: 28,
  showCornerGlows: true,
  headingColor: "",
  showDivider: true,
  dividerColor: "#FFFFFF",
  subtitleText: "",
  bioColor: "",
  bioAlign: "justify",
  bioSize: "md",
  aboutImageUrl: "",
  gridColumns: 3,
  cardBackground: "#161619",
  cardBorderColor: "",
  cardRadiusPx: 16,
  cardAlign: "center",
  cardTitleColor: "#FFFFFF",
  cardTextColor: "#A1A1AA",
  cardIconBg: "",
  cardIconColor: "#FFFFFF",
};

function ColorControl({
  label,
  value,
  placeholder,
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  onChange: (next: string) => void;
}) {
  const pickerHex = /^#[0-9A-Fa-f]{6}$/.test(value) ? value : placeholder;
  return (
    <div>
      <label className="mb-1 block text-[11px] font-semibold text-zinc-600">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={/^#[0-9A-Fa-f]{6}$/.test(pickerHex) ? pickerHex : "#111111"}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="h-9 w-11 shrink-0 cursor-pointer rounded-lg border border-zinc-300 bg-white p-0.5"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || "Default"}
          className="h-9 w-full rounded-xl border border-zinc-300 bg-white px-2.5 font-mono text-xs outline-none focus:border-[#8B5CF6]"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="text-[11px] font-semibold text-zinc-400 hover:text-zinc-700"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}

export function AboutMeManager({ profile, onSaved }: AboutMeManagerProps) {
  const router = useRouter();
  const initialCards: AboutCardData[] =
    profile.aboutCards && profile.aboutCards.length > 0
      ? profile.aboutCards.map((c) => ({ ...c, isVisible: c.isVisible ?? true }))
      : [
          { ...profile.focusAreasCard, isVisible: true },
          { ...profile.academicsCard, isVisible: true },
          { ...profile.careerPhilosophyCard, isVisible: true },
        ];

  const [tab, setTab] = useState<EditorTab>("content");
  const [showLivePreview, setShowLivePreview] = useState(false);
  const [aboutHeading, setAboutHeading] = useState(profile.aboutHeading || "About Me");
  const [aboutBio, setAboutBio] = useState(profile.aboutBio || "");
  const [cards, setCards] = useState<AboutCardData[]>(initialCards);
  const [cfg, setCfg] = useState<AboutSectionConfig>({
    ...DEFAULT_ABOUT_CONFIG,
    ...profile.aboutConfig,
  });

  // Extended details state
  const [showExtended, setShowExtended] = useState(
    Boolean(profile.aboutShowExtendedDetails)
  );
  const [educationSummary, setEducationSummary] = useState(
    profile.aboutEducationSummary || ""
  );
  const [ambitions, setAmbitions] = useState(profile.aboutAmbitions || "");
  const [goals, setGoals] = useState(profile.aboutGoals || "");
  const [interestsInput, setInterestsInput] = useState(
    profile.aboutInterests.join(", ")
  );
  const [strengthsInput, setStrengthsInput] = useState(
    profile.aboutStrengths.join(", ")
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

  function updateCard(index: number, patch: Partial<AboutCardData>) {
    setCards((prev) =>
      prev.map((c, idx) => (idx === index ? { ...c, ...patch } : c))
    );
  }

  function addCard() {
    setCards((prev) => [
      ...prev,
      {
        title: "New Pillar",
        description: "Describe a key focus area, mindset, or core capability.",
        highlights: [],
        iconKey: "sparkles",
        isVisible: true,
      },
    ]);
  }

  function removeCard(index: number) {
    if (cards.length <= 1) return;
    setCards((prev) => prev.filter((_, idx) => idx !== index));
  }

  function moveCard(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= cards.length) return;
    const next = [...cards];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setCards(next);
  }

  function resetStyling() {
    setCfg({
      ...DEFAULT_ABOUT_CONFIG,
      aboutImageUrl: cfg.aboutImageUrl || "",
      aboutImageTransform: cfg.aboutImageTransform,
      subtitleText: cfg.subtitleText || "",
      sectionEnabled: cfg.sectionEnabled ?? true,
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (cards.length === 0) {
      setFeedback({ type: "error", text: "At least one feature card is required." });
      return;
    }

    setSaving(true);
    setFeedback(null);

    const normalizedCards = cards.map((c) => ({
      ...c,
      title: c.title.trim() || "Focus Area",
      description: c.description.trim() || "Details coming soon.",
      highlights: (c.highlights || []).map((h) => h.trim()).filter(Boolean),
      iconKey: c.iconKey || "laptop",
      isVisible: c.isVisible ?? true,
    }));

    const payload: ProfileDTO = {
      ...profile,
      aboutHeading: aboutHeading.trim() || "About Me",
      aboutBio: aboutBio.trim(),
      aboutShowExtendedDetails: showExtended,
      aboutEducationSummary: educationSummary.trim(),
      aboutAmbitions: ambitions.trim(),
      aboutGoals: goals.trim(),
      aboutInterests: splitComma(interestsInput),
      aboutStrengths: splitComma(strengthsInput),
      focusAreasCard: normalizedCards[0] || profile.focusAreasCard,
      academicsCard: normalizedCards[1] || normalizedCards[0] || profile.academicsCard,
      careerPhilosophyCard:
        normalizedCards[2] || normalizedCards[0] || profile.careerPhilosophyCard,
      aboutCards: normalizedCards,
      aboutConfig: cfg,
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
          text: json.error || "Failed to save About Me settings.",
        });
        return;
      }
      onSaved(json.data);
      router.refresh();
      setFeedback({
        type: "success",
        text: "About Me section content, cards, and styles updated on the live frontend.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while saving About Me changes.",
      });
    } finally {
      setSaving(false);
    }
  }

  const visiblePreviewCards = cards.filter((c) => c.isVisible !== false);

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#DDD6FE] bg-white text-[#7C3AED] shadow-[0_6px_18px_rgba(124,58,237,0.12)]">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-[#111111] sm:text-xl">
              About Me Visual Studio &amp; Editor
            </h2>
            <p className="text-xs text-zinc-500">
              Customize every heading, biography, image, feature card, color, alignment, and border of your frontend About Me section.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowLivePreview((p) => !p)}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#DDD6FE] bg-white px-4 text-xs font-semibold text-[#6D28D9] shadow-2xs transition-colors hover:border-[#8B5CF6] hover:bg-[#FAF7FF]"
          >
            {showLivePreview ? (
              <EyeOff className="h-3.5 w-3.5" />
            ) : (
              <Eye className="h-3.5 w-3.5" />
            )}
            {showLivePreview ? "Hide Live Preview" : "Show Live Preview"}
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-9 items-center gap-2 rounded-full bg-gradient-to-r from-[#6D28D9] to-[#8B5CF6] px-5 text-xs font-semibold text-white shadow-[0_6px_18px_rgba(124,58,237,0.28)] transition-all hover:brightness-110 disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" />
                Save About Me
              </>
            )}
          </button>
        </div>
      </div>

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

      {/* Live Frontend Preview Panel */}
      {showLivePreview && (
        <div className="overflow-hidden rounded-2xl border-[1.5px] border-[#8B5CF6]/40 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-zinc-100 bg-zinc-50/70 px-5 py-2.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#7C3AED]">
              Live Frontend About Me Preview
            </span>
            <span className="text-[11px] text-zinc-500">
              {cfg.sectionEnabled === false ? "Section Currently Hidden" : "Visible on Portfolio"}
            </span>
          </div>

          <div
            style={{
              backgroundColor: cfg.outerBackground || "#F5F6F7",
              opacity: cfg.sectionEnabled === false ? 0.45 : 1,
            }}
            className="p-5 sm:p-8"
          >
            <div
              style={{
                backgroundColor: cfg.containerBackground || "#0E0E11",
                borderColor: cfg.containerBorderColor || "rgba(255,255,255,0.09)",
                borderRadius: `${cfg.containerRadiusPx ?? 28}px`,
              }}
              className="relative overflow-hidden border px-6 py-8 shadow-xl sm:px-10 sm:py-10"
            >
              {cfg.showCornerGlows !== false && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden"
                >
                  <div className="absolute -left-20 -top-20 h-44 w-56 rounded-full bg-white/[0.06] blur-2xl" />
                  <div className="absolute -bottom-20 -right-20 h-44 w-56 rounded-full bg-white/[0.05] blur-2xl" />
                </div>
              )}

              <div className="relative z-10">
                <div className="text-center">
                  <h3
                    style={
                      cfg.headingColor
                        ? { color: cfg.headingColor }
                        : undefined
                    }
                    className={`font-editorial text-2xl font-bold tracking-tight sm:text-3xl ${
                      cfg.headingColor ? "" : "text-white"
                    }`}
                  >
                    {aboutHeading || "About Me"}
                  </h3>
                  {cfg.showDivider !== false && (
                    <div
                      style={{ backgroundColor: cfg.dividerColor || "#FFFFFF" }}
                      className="mx-auto mt-2.5 h-[2px] w-10 rounded-full opacity-90"
                    />
                  )}
                </div>

                {cfg.aboutImageUrl && (
                  <div className="relative mx-auto mt-5 h-32 max-w-md overflow-hidden rounded-xl border border-white/10">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cfg.aboutImageUrl}
                      alt="About banner preview"
                      style={{
                        objectFit: cfg.aboutImageTransform?.objectFit || "cover",
                        objectPosition:
                          cfg.aboutImageTransform?.objectPosition || "50% 50%",
                      }}
                      className="h-full w-full"
                    />
                  </div>
                )}

                <p
                  style={cfg.bioColor ? { color: cfg.bioColor } : undefined}
                  className={`mx-auto mt-5 max-w-4xl whitespace-pre-line leading-relaxed ${
                    cfg.bioColor ? "" : "text-zinc-300"
                  } ${
                    cfg.bioAlign === "left"
                      ? "text-left"
                      : cfg.bioAlign === "right"
                        ? "text-right"
                        : cfg.bioAlign === "center"
                          ? "text-center"
                          : "text-justify"
                  } ${
                    cfg.bioSize === "sm"
                      ? "text-xs"
                      : cfg.bioSize === "lg"
                        ? "text-sm sm:text-base"
                        : "text-[13px]"
                  }`}
                >
                  {aboutBio || "Your biography appears here..."}
                </p>

                {cfg.subtitleText && (
                  <p
                    className={`mx-auto mt-2 max-w-4xl whitespace-pre-line text-xs text-zinc-400 ${
                      cfg.bioAlign === "left"
                        ? "text-left"
                        : cfg.bioAlign === "right"
                          ? "text-right"
                          : cfg.bioAlign === "center"
                            ? "text-center"
                            : "text-justify"
                    }`}
                  >
                    {cfg.subtitleText}
                  </p>
                )}

                <div
                  className={`mt-7 grid gap-3.5 ${
                    cfg.gridColumns === 1
                      ? "grid-cols-1"
                      : cfg.gridColumns === 2
                        ? "sm:grid-cols-2"
                        : cfg.gridColumns === 4
                          ? "sm:grid-cols-2 lg:grid-cols-4"
                          : "sm:grid-cols-3"
                  }`}
                >
                  {visiblePreviewCards.map((c, idx) => {
                    const Icon = resolveAboutCardIcon(
                      c.iconKey,
                      (["laptop", "book-open", "lightbulb"][idx % 3] as AboutCardIconKey) ||
                        "laptop"
                    );
                    return (
                      <div
                        key={`prev-${idx}-${c.title}`}
                        style={{
                          backgroundColor: cfg.cardBackground || "#161619",
                          borderColor: cfg.cardBorderColor || "rgba(255,255,255,0.08)",
                          borderRadius: `${cfg.cardRadiusPx ?? 16}px`,
                        }}
                        className={`flex flex-col border px-4 py-5 ${
                          cfg.cardAlign === "left"
                            ? "items-start text-left"
                            : "items-center text-center"
                        }`}
                      >
                        <div
                          style={{
                            backgroundColor: cfg.cardIconBg || "rgba(255,255,255,0.05)",
                            color: cfg.cardIconColor || "#FFFFFF",
                          }}
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10"
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <p
                          style={
                            cfg.cardTitleColor
                              ? { color: cfg.cardTitleColor }
                              : undefined
                          }
                          className="mt-3 text-xs font-bold text-white"
                        >
                          {c.title}
                        </p>
                        <p
                          style={
                            cfg.cardTextColor
                              ? { color: cfg.cardTextColor }
                              : undefined
                          }
                          className="mt-1.5 text-[11px] leading-relaxed text-zinc-400"
                        >
                          {c.description}
                        </p>
                        {c.highlights.length > 0 && (
                          <ul className="mt-3 w-full space-y-1 border-t border-white/[0.08] pt-2.5 text-left text-[11px] text-zinc-300">
                            {c.highlights.map((pt, ptIdx) => (
                              <li key={`prev-pt-${ptIdx}`} className="flex items-start gap-1.5">
                                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-white/75" />
                                <span>{pt}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2.5">
        {(
          [
            { id: "content", label: "Heading, Bio & Media", icon: Type },
            { id: "cards", label: `Feature Cards (${cards.length})`, icon: LayoutGrid },
            { id: "style", label: "Colors, Layout & Theme", icon: Palette },
            { id: "extended", label: "Extended Details (Optional)", icon: Sparkles },
          ] as const
        ).map((t) => {
          const TabIcon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-xs font-semibold transition-all ${
                active
                  ? "bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] text-white shadow-[0_6px_18px_rgba(124,58,237,0.3)]"
                  : "border border-[#DDD6FE] bg-white/95 text-zinc-700 shadow-2xs hover:border-[#8B5CF6] hover:text-[#6D28D9]"
              }`}
            >
              <TabIcon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Heading, Bio & Media */}
      {tab === "content" && (
        <div className="overflow-hidden rounded-2xl border border-[#C4B5FD]/60 bg-white/95 shadow-[0_10px_30px_rgba(109,40,217,0.06)]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EDE9FE] px-6 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F3E8FF] text-[#7C3AED]">
                <ImageIcon className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-[#111111]">
                  Primary Content &amp; Banner
                </h3>
                <p className="text-xs text-zinc-500">
                  Edit the title, underline bar, centered biography, optional subtitle, or banner photograph.
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={cfg.sectionEnabled !== false}
              onClick={() =>
                setCfg((prev) => ({
                  ...prev,
                  sectionEnabled: prev.sectionEnabled === false,
                }))
              }
              className="inline-flex items-center gap-2.5 rounded-full border border-[#DDD6FE] bg-[#F5F2FF] py-1.5 pl-2 pr-3.5 text-xs font-semibold text-[#111111] transition-colors hover:border-[#8B5CF6]"
            >
              <span
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                  cfg.sectionEnabled !== false ? "bg-[#7C3AED]" : "bg-zinc-300"
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                    cfg.sectionEnabled !== false ? "translate-x-4.5" : "translate-x-1"
                  }`}
                />
              </span>
              <span>Show Section on Live Website</span>
            </button>
          </div>

          <div className="space-y-5 p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-zinc-700">
                  Section Heading <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={aboutHeading}
                  onChange={(e) => setAboutHeading(e.target.value)}
                  placeholder="About Me"
                  className="h-11 w-full rounded-xl border border-[#DDD6FE] bg-white px-3.5 text-sm font-semibold text-[#111111] outline-none focus:border-[#7C3AED] focus:ring-2 focus:ring-[#8B5CF6]/15"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-zinc-700">
                  Optional Secondary Subtitle
                </label>
                <input
                  type="text"
                  value={cfg.subtitleText || ""}
                  onChange={(e) =>
                    setCfg((prev) => ({ ...prev, subtitleText: e.target.value }))
                  }
                  placeholder="Optional short caption below bio"
                  className="h-11 w-full rounded-xl border border-[#DDD6FE] bg-white px-3.5 text-sm text-[#111111] outline-none focus:border-[#7C3AED] focus:ring-2 focus:ring-[#8B5CF6]/15"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-700">
                  Main Biography Paragraph <span className="text-red-500">*</span>
                </label>
                <div
                  role="group"
                  aria-label="Biography alignment"
                  className="inline-flex items-center rounded-full border border-[#DDD6FE] bg-[#FAF8FF] p-0.5 text-[11px] font-semibold"
                >
                  {(["justify", "center", "left", "right"] as const).map((alignOpt) => {
                    const active = (cfg.bioAlign || "justify") === alignOpt;
                    return (
                      <button
                        key={alignOpt}
                        type="button"
                        onClick={() =>
                          setCfg((prev) => ({ ...prev, bioAlign: alignOpt }))
                        }
                        className={`rounded-full px-2.5 py-0.5 capitalize transition ${
                          active
                            ? "bg-[#7C3AED] text-white shadow-2xs"
                            : "text-zinc-600 hover:text-[#111111]"
                        }`}
                      >
                        {alignOpt}
                      </button>
                    );
                  })}
                </div>
              </div>
              <textarea
                rows={4}
                required
                minLength={20}
                value={aboutBio}
                onChange={(e) => setAboutBio(e.target.value)}
                className="w-full rounded-xl border border-[#DDD6FE] bg-white p-3.5 text-sm leading-relaxed text-[#111111] outline-none focus:border-[#7C3AED] focus:ring-2 focus:ring-[#8B5CF6]/15"
              />
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <button
                type="button"
                role="checkbox"
                aria-checked={cfg.showDivider !== false}
                onClick={() =>
                  setCfg((prev) => ({
                    ...prev,
                    showDivider: prev.showDivider === false,
                  }))
                }
                className="flex items-center gap-3 rounded-xl border border-[#DDD6FE]/80 bg-[#F4F1FF]/85 px-4 py-3 text-left text-xs font-semibold text-[#111111] transition-colors hover:border-[#8B5CF6]"
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                    cfg.showDivider !== false
                      ? "border-[#7C3AED] bg-[#7C3AED] text-white"
                      : "border-zinc-300 bg-white text-transparent"
                  }`}
                >
                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                </span>
                <span>Show Heading Underline Divider</span>
              </button>

              <button
                type="button"
                role="checkbox"
                aria-checked={cfg.showCornerGlows !== false}
                onClick={() =>
                  setCfg((prev) => ({
                    ...prev,
                    showCornerGlows: prev.showCornerGlows === false,
                  }))
                }
                className="flex items-center gap-3 rounded-xl border border-[#DDD6FE]/80 bg-[#F4F1FF]/85 px-4 py-3 text-left text-xs font-semibold text-[#111111] transition-colors hover:border-[#8B5CF6]"
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                    cfg.showCornerGlows !== false
                      ? "border-[#7C3AED] bg-[#7C3AED] text-white"
                      : "border-zinc-300 bg-white text-transparent"
                  }`}
                >
                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                </span>
                <span>Show Container Corner Soft Glows</span>
              </button>
            </div>

            <div className="border-t border-[#EDE9FE] pt-4">
              <FileUploadField
                label="Optional About Me Banner Photograph (Upload, Direct Crop, or Media Library)"
                folder="about"
                accept="image/jpeg,image/png,image/webp,image/avif"
                value={cfg.aboutImageUrl || ""}
                transformValue={cfg.aboutImageTransform}
                onTransformChange={(t) =>
                  setCfg((prev) => ({ ...prev, aboutImageTransform: t }))
                }
                onChangeUrl={(url) =>
                  setCfg((prev) => ({ ...prev, aboutImageUrl: url }))
                }
                onUploaded={({ url, publicId, transformSettings }) =>
                  setCfg((prev) => ({
                    ...prev,
                    aboutImageUrl: url,
                    aboutImagePublicId: publicId,
                    ...(transformSettings
                      ? { aboutImageTransform: transformSettings }
                      : {}),
                  }))
                }
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Dynamic Feature Cards */}
      {tab === "cards" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C4B5FD]/60 bg-white/95 p-4 shadow-[0_8px_24px_-16px_rgba(124,58,237,0.18)]">
            <div>
              <h3 className="text-sm font-bold text-[#111111]">
                About Feature Cards
              </h3>
              <p className="text-xs text-zinc-500">
                Add, reorder, toggle visibility, choose icons visually, and edit every card shown in About Me.
              </p>
            </div>
            <button
              type="button"
              onClick={addCard}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] px-4 text-xs font-semibold text-white shadow-[0_8px_18px_-8px_rgba(124,58,237,0.65)] transition hover:opacity-95"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Feature Card
            </button>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {cards.map((card, index) => {
              const selectedKey = (card.iconKey || "laptop") as AboutCardIconKey;
              return (
                <div
                  key={`card-editor-${index}`}
                  className="space-y-4 rounded-2xl border border-[#C4B5FD]/60 bg-white/95 p-5 shadow-[0_8px_24px_-16px_rgba(124,58,237,0.18)]"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-zinc-100 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#F3E8FF] px-2.5 py-0.5 font-mono text-xs font-bold text-[#7C3AED]">
                        Card #{index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCard(index, { isVisible: !(card.isVisible ?? true) })
                        }
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          card.isVisible !== false
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-zinc-100 text-zinc-500"
                        }`}
                      >
                        {card.isVisible !== false ? (
                          <>
                            <Eye className="h-3 w-3" /> Visible
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3 w-3" /> Hidden
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => moveCard(index, -1)}
                        aria-label="Move card up"
                        className="rounded-lg border border-zinc-200 p-1.5 text-zinc-600 hover:border-[#8B5CF6] disabled:opacity-35"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={index === cards.length - 1}
                        onClick={() => moveCard(index, 1)}
                        aria-label="Move card down"
                        className="rounded-lg border border-zinc-200 p-1.5 text-zinc-600 hover:border-[#8B5CF6] disabled:opacity-35"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      {cards.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeCard(index)}
                          aria-label="Delete card"
                          className="rounded-lg border border-zinc-200 p-1.5 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Clickable Visual Icon Grid */}
                  <div>
                    <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-zinc-600">
                      Card Icon
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {ABOUT_CARD_ICON_OPTIONS.map((opt) => {
                        const OptIcon = resolveAboutCardIcon(opt.key, "laptop");
                        const isSelected = selectedKey === opt.key;
                        return (
                          <button
                            key={opt.key}
                            type="button"
                            title={opt.label}
                            onClick={() => updateCard(index, { iconKey: opt.key })}
                            className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-all ${
                              isSelected
                                ? "border-[#8B5CF6] bg-[#8B5CF6] text-white shadow-sm"
                                : "border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-[#8B5CF6]/50"
                            }`}
                          >
                            <OptIcon className="h-4 w-4" />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                      Card Title
                    </label>
                    <input
                      type="text"
                      required
                      value={card.title}
                      onChange={(e) => updateCard(index, { title: e.target.value })}
                      className="h-10 w-full rounded-xl border border-zinc-300 px-3 text-sm font-semibold outline-none focus:border-[#8B5CF6]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                      Card Description
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={card.description}
                      onChange={(e) =>
                        updateCard(index, { description: e.target.value })
                      }
                      className="w-full rounded-xl border border-zinc-300 p-3 text-xs leading-relaxed outline-none focus:border-[#8B5CF6]"
                    />
                  </div>

                  {/* Card Bullet Points Editor */}
                  <div className="space-y-2.5 rounded-xl border border-[#EDE9FE] bg-[#FAF8FF]/70 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-700">
                          Card Bullet Points ({card.highlights.length})
                        </label>
                        <p className="text-[11px] text-zinc-500">
                          Points displayed at the bottom of this card on the Main Portal.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateCard(index, {
                            highlights: [...card.highlights, ""],
                          })
                        }
                        className="inline-flex h-7 items-center gap-1 rounded-full bg-[#7C3AED] px-3 text-[11px] font-semibold text-white transition hover:bg-[#6D28D9]"
                      >
                        <Plus className="h-3 w-3" />
                        Add Point
                      </button>
                    </div>

                    {card.highlights.length === 0 ? (
                      <p className="rounded-lg border border-dashed border-[#DDD6FE] bg-white px-3 py-2 text-[11px] text-zinc-400">
                        No bullet points yet. Click &ldquo;Add Point&rdquo; to add one.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {card.highlights.map((point, ptIdx) => (
                          <div
                            key={`card-${index}-pt-${ptIdx}`}
                            className="flex items-center gap-2"
                          >
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#7C3AED]" />
                            <input
                              type="text"
                              value={point}
                              placeholder={`Point ${ptIdx + 1}`}
                              onChange={(e) => {
                                const next = [...card.highlights];
                                next[ptIdx] = e.target.value;
                                updateCard(index, { highlights: next });
                              }}
                              className="h-9 w-full rounded-lg border border-zinc-300 bg-white px-3 text-xs text-[#111111] outline-none focus:border-[#8B5CF6]"
                            />
                            <button
                              type="button"
                              disabled={ptIdx === 0}
                              onClick={() => {
                                const next = [...card.highlights];
                                const [moved] = next.splice(ptIdx, 1);
                                next.splice(ptIdx - 1, 0, moved);
                                updateCard(index, { highlights: next });
                              }}
                              aria-label="Move point up"
                              className="rounded-lg border border-zinc-200 bg-white p-1.5 text-zinc-500 hover:border-[#8B5CF6] disabled:opacity-35"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              disabled={ptIdx === card.highlights.length - 1}
                              onClick={() => {
                                const next = [...card.highlights];
                                const [moved] = next.splice(ptIdx, 1);
                                next.splice(ptIdx + 1, 0, moved);
                                updateCard(index, { highlights: next });
                              }}
                              aria-label="Move point down"
                              className="rounded-lg border border-zinc-200 bg-white p-1.5 text-zinc-500 hover:border-[#8B5CF6] disabled:opacity-35"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateCard(index, {
                                  highlights: card.highlights.filter(
                                    (_, i) => i !== ptIdx
                                  ),
                                })
                              }
                              aria-label="Remove point"
                              className="rounded-lg border border-red-100 bg-red-50 p-1.5 text-red-500 hover:bg-red-100"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: Complete Colors, Layout & Typography Controls */}
      {tab === "style" && (
        <div className="space-y-5 rounded-2xl border border-[#C4B5FD]/60 bg-white/95 p-6 shadow-[0_8px_24px_-16px_rgba(124,58,237,0.18)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-4">
            <div>
              <h3 className="text-sm font-bold text-[#111111]">
                About Section Colors, Surfaces, Borders &amp; Typography
              </h3>
              <p className="text-xs text-zinc-500">
                Fine-tune every background color, container border, typography alignment, card radius, and icon tint.
              </p>
            </div>
            <button
              type="button"
              onClick={resetStyling}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-zinc-200 px-3 text-xs font-semibold text-zinc-600 hover:border-[#8B5CF6] hover:text-[#111111]"
            >
              <RotateCcw className="h-3 w-3" /> Reset Default Theme
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <ColorControl
              label="Outer Section Backdrop"
              value={cfg.outerBackground || ""}
              placeholder="#F5F6F7"
              onChange={(v) => setCfg((prev) => ({ ...prev, outerBackground: v }))}
            />
            <ColorControl
              label="Main Container Surface"
              value={cfg.containerBackground || ""}
              placeholder="#0E0E11"
              onChange={(v) =>
                setCfg((prev) => ({ ...prev, containerBackground: v }))
              }
            />
            <ColorControl
              label="Container Border Color"
              value={cfg.containerBorderColor || ""}
              placeholder="#27272A"
              onChange={(v) =>
                setCfg((prev) => ({ ...prev, containerBorderColor: v }))
              }
            />
            <ColorControl
              label="Heading Color"
              value={cfg.headingColor || ""}
              placeholder="#FFFFFF"
              onChange={(v) => setCfg((prev) => ({ ...prev, headingColor: v }))}
            />
            <ColorControl
              label="Divider Bar Color"
              value={cfg.dividerColor || ""}
              placeholder="#FFFFFF"
              onChange={(v) => setCfg((prev) => ({ ...prev, dividerColor: v }))}
            />
            <ColorControl
              label="Biography Text Color"
              value={cfg.bioColor || ""}
              placeholder="#D4D4D8"
              onChange={(v) => setCfg((prev) => ({ ...prev, bioColor: v }))}
            />
            <ColorControl
              label="Feature Card Background"
              value={cfg.cardBackground || ""}
              placeholder="#161619"
              onChange={(v) => setCfg((prev) => ({ ...prev, cardBackground: v }))}
            />
            <ColorControl
              label="Feature Card Border"
              value={cfg.cardBorderColor || ""}
              placeholder="#27272A"
              onChange={(v) => setCfg((prev) => ({ ...prev, cardBorderColor: v }))}
            />
            <ColorControl
              label="Card Title Color"
              value={cfg.cardTitleColor || ""}
              placeholder="#FFFFFF"
              onChange={(v) => setCfg((prev) => ({ ...prev, cardTitleColor: v }))}
            />
            <ColorControl
              label="Card Description Color"
              value={cfg.cardTextColor || ""}
              placeholder="#A1A1AA"
              onChange={(v) => setCfg((prev) => ({ ...prev, cardTextColor: v }))}
            />
            <ColorControl
              label="Icon Box Background"
              value={cfg.cardIconBg || ""}
              placeholder="#1E1E24"
              onChange={(v) => setCfg((prev) => ({ ...prev, cardIconBg: v }))}
            />
            <ColorControl
              label="Icon Color"
              value={cfg.cardIconColor || ""}
              placeholder="#FFFFFF"
              onChange={(v) => setCfg((prev) => ({ ...prev, cardIconColor: v }))}
            />
          </div>

          <div className="grid gap-4 border-t border-zinc-100 pt-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-600">
                Section Vertical Spacing
              </label>
              <select
                value={cfg.outerPaddingY || "default"}
                onChange={(e) =>
                  setCfg((prev) => ({
                    ...prev,
                    outerPaddingY: e.target.value as "compact" | "default" | "spacious",
                  }))
                }
                className="h-9 w-full rounded-xl border border-zinc-300 bg-white px-2.5 text-xs font-semibold outline-none"
              >
                <option value="default">Default</option>
                <option value="compact">Compact</option>
                <option value="spacious">Spacious</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-600">
                Biography Alignment
              </label>
              <select
                value={cfg.bioAlign || "justify"}
                onChange={(e) =>
                  setCfg((prev) => ({
                    ...prev,
                    bioAlign: e.target.value as
                      | "center"
                      | "left"
                      | "right"
                      | "justify",
                  }))
                }
                className="h-9 w-full rounded-xl border border-zinc-300 bg-white px-2.5 text-xs font-semibold outline-none"
              >
                <option value="justify">Justified (Default · Spread Wide)</option>
                <option value="center">Center</option>
                <option value="left">Left</option>
                <option value="right">Right</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-600">
                Biography Text Size
              </label>
              <select
                value={cfg.bioSize || "md"}
                onChange={(e) =>
                  setCfg((prev) => ({
                    ...prev,
                    bioSize: e.target.value as "sm" | "md" | "lg",
                  }))
                }
                className="h-9 w-full rounded-xl border border-zinc-300 bg-white px-2.5 text-xs font-semibold outline-none"
              >
                <option value="sm">Small</option>
                <option value="md">Medium (Default)</option>
                <option value="lg">Large</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-600">
                Cards Per Row
              </label>
              <select
                value={cfg.gridColumns || 3}
                onChange={(e) =>
                  setCfg((prev) => ({
                    ...prev,
                    gridColumns: Number(e.target.value) as 1 | 2 | 3 | 4,
                  }))
                }
                className="h-9 w-full rounded-xl border border-zinc-300 bg-white px-2.5 text-xs font-semibold outline-none"
              >
                <option value={1}>1 Column</option>
                <option value={2}>2 Columns</option>
                <option value={3}>3 Columns (Default)</option>
                <option value={4}>4 Columns</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-600">
                Card Content Alignment
              </label>
              <select
                value={cfg.cardAlign || "center"}
                onChange={(e) =>
                  setCfg((prev) => ({
                    ...prev,
                    cardAlign: e.target.value as "center" | "left",
                  }))
                }
                className="h-9 w-full rounded-xl border border-zinc-300 bg-white px-2.5 text-xs font-semibold outline-none"
              >
                <option value="center">Centered (Default)</option>
                <option value="left">Left Aligned</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-600">
                Container Corner Radius ({cfg.containerRadiusPx ?? 28}px)
              </label>
              <input
                type="range"
                min={0}
                max={48}
                value={cfg.containerRadiusPx ?? 28}
                onChange={(e) =>
                  setCfg((prev) => ({
                    ...prev,
                    containerRadiusPx: Number(e.target.value),
                  }))
                }
                className="w-full accent-[#8B5CF6]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-600">
                Feature Card Radius ({cfg.cardRadiusPx ?? 16}px)
              </label>
              <input
                type="range"
                min={0}
                max={36}
                value={cfg.cardRadiusPx ?? 16}
                onChange={(e) =>
                  setCfg((prev) => ({
                    ...prev,
                    cardRadiusPx: Number(e.target.value),
                  }))
                }
                className="w-full accent-[#8B5CF6]"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Extended Details (Optional) */}
      {tab === "extended" && (
        <div className="grid gap-5 rounded-2xl border border-[#C4B5FD]/60 bg-white/95 p-6 shadow-[0_8px_24px_-16px_rgba(124,58,237,0.18)]">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E9E5F5] bg-[#F4F1FF]/70 px-4 py-3">
            <div>
              <p className="text-xs font-bold text-[#111111]">
                Display Extended Details Below Feature Cards
              </p>
              <p className="text-[11px] text-zinc-500">
                Turn off to preserve the minimal 3-card showcase, or enable to show academic summary, ambitions, goals, interests, and strengths.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={showExtended}
              onClick={() => setShowExtended((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#E9E5F5] bg-white px-3 py-1.5 shadow-2xs transition hover:border-[#C4B5FD]"
            >
              <span
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                  showExtended ? "bg-[#7C3AED]" : "bg-zinc-300"
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform ${
                    showExtended ? "translate-x-4" : "translate-x-1"
                  }`}
                />
              </span>
              <span className="text-xs font-semibold text-[#111111]">
                {showExtended ? "Enabled" : "Hidden"}
              </span>
            </button>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
              Academic Summary
            </label>
            <textarea
              rows={2}
              value={educationSummary}
              onChange={(e) => setEducationSummary(e.target.value)}
              className="w-full rounded-xl border border-zinc-300 p-3 text-sm outline-none focus:border-[#8B5CF6]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                Career Ambitions
              </label>
              <textarea
                rows={3}
                value={ambitions}
                onChange={(e) => setAmbitions(e.target.value)}
                className="w-full rounded-xl border border-zinc-300 p-3 text-sm outline-none focus:border-[#8B5CF6]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                Professional Goals
              </label>
              <textarea
                rows={3}
                value={goals}
                onChange={(e) => setGoals(e.target.value)}
                className="w-full rounded-xl border border-zinc-300 p-3 text-sm outline-none focus:border-[#8B5CF6]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                Interests (comma-separated)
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
      )}
    </form>
  );
}
