"use client";

import { Eye, Loader2, Palette, RotateCcw, Save, Send } from "lucide-react";
import { FileUploadField } from "@/components/admin/FileUploadField";
import { SectionColorPicker } from "@/components/admin/SectionColorPicker";
import {
  FONT_OPTIONS,
  MONO_FONT_OPTIONS,
  type AppearanceSettings,
  type SectionLayoutConfig,
  type SiteConfigPayload,
} from "@/types/portfolio";

interface AppearanceManagerProps {
  config: SiteConfigPayload;
  saving: boolean;
  onChange: (next: SiteConfigPayload) => void;
  onAction: (action: "save_draft" | "publish" | "reset_defaults") => Promise<void>;
  onOpenPreview: () => void;
}

const PRESETS: {
  name: string;
  values: Partial<AppearanceSettings>;
}[] = [
  {
    name: "Signature Monochrome Diagonal Split (Default)",
    values: {
      themeMode: "diagonal-split",
      primaryColor: "#000000",
      secondaryColor: "#ECECEC",
      surfaceColor: "#111111",
      darkElevatedColor: "#222226",
      accentColor: "#3F3F46",
      accentLightColor: "#E4E4E7",
    },
  },
  {
    name: "Obsidian & Silver Glass",
    values: {
      themeMode: "dark-contrast",
      primaryColor: "#080808",
      secondaryColor: "#111111",
      surfaceColor: "#0D0D12",
      darkElevatedColor: "#222226",
      accentColor: "#52525B",
      accentLightColor: "#E4E4E7",
    },
  },
  {
    name: "Diagonal Split with Purple Accent",
    values: {
      themeMode: "diagonal-split",
      primaryColor: "#080808",
      secondaryColor: "#EFEFEF",
      surfaceColor: "#111111",
      darkElevatedColor: "#1E1E2E",
      accentColor: "#8B5CF6",
      accentLightColor: "#C4B5FD",
    },
  },
];

export function AppearanceManager({
  config,
  saving,
  onChange,
  onAction,
  onOpenPreview,
}: AppearanceManagerProps) {
  const { appearance } = config;

  const updateAppearance = (patch: Partial<AppearanceSettings>) => {
    onChange({
      ...config,
      appearance: { ...appearance, ...patch },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#111111]">Website Appearance</h2>
          <p className="text-sm text-zinc-500">
            Customize colours, typography, theme layout, buttons, cards, and background images.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => onAction("save_draft").then(onOpenPreview)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-4 text-xs font-semibold text-[#111111] hover:border-[#8B5CF6]"
          >
            <Eye className="h-3.5 w-3.5" />
            Save Draft &amp; Preview
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => onAction("publish")}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#8B5CF6] px-5 text-xs font-semibold text-white hover:bg-[#7C3AED] disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            Publish Live
          </button>
        </div>
      </div>

      {/* Theme Presets */}
      <div className="rounded-3xl border border-zinc-200 bg-white p-6">
        <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-600">
          <Palette className="h-4 w-4 text-[#8B5CF6]" />
          Quick Theme Presets
        </h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => updateAppearance(preset.values)}
              className="flex flex-col items-start rounded-2xl border border-zinc-200 p-4 text-left transition-colors hover:border-[#8B5CF6]"
            >
              <div className="flex gap-1.5">
                <span
                  className="h-4 w-4 rounded-full border border-zinc-300"
                  style={{ backgroundColor: preset.values.primaryColor }}
                />
                <span
                  className="h-4 w-4 rounded-full border border-zinc-300"
                  style={{ backgroundColor: preset.values.secondaryColor }}
                />
                <span
                  className="h-4 w-4 rounded-full"
                  style={{ backgroundColor: preset.values.accentColor }}
                />
              </div>
              <span className="mt-2.5 text-xs font-bold text-[#111111]">
                {preset.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Colours */}
      <div className="grid gap-5 rounded-3xl border border-zinc-200 bg-white p-6 sm:grid-cols-2 lg:grid-cols-3">
        {(
          [
            ["primaryColor", "Primary Colour (Dark)"],
            ["secondaryColor", "Secondary Colour (Light)"],
            ["surfaceColor", "Subtle Surface Colour"],
            ["darkElevatedColor", "Dark Elevated Border"],
            ["accentColor", "Accent Colour (Purple)"],
            ["accentLightColor", "Light Accent Colour"],
          ] as const
        ).map(([key, label]) => (
          <div key={key}>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
              {label}
            </label>
            <div className="flex items-center gap-2.5">
              <input
                type="color"
                value={appearance[key]}
                onChange={(e) => updateAppearance({ [key]: e.target.value })}
                className="h-11 w-14 cursor-pointer rounded-xl border border-zinc-300 bg-white p-1"
              />
              <input
                type="text"
                value={appearance[key]}
                onChange={(e) => updateAppearance({ [key]: e.target.value })}
                className="h-11 flex-1 rounded-xl border border-zinc-300 px-3 font-mono text-xs uppercase outline-none focus:border-[#8B5CF6]"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Typography, Theme Mode, Buttons, Cards, Spacing */}
      <div className="grid gap-5 rounded-3xl border border-zinc-200 bg-white p-6 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
            Hero Theme Layout
          </label>
          <select
            value={appearance.themeMode}
            onChange={(e) =>
              updateAppearance({
                themeMode: e.target.value as AppearanceSettings["themeMode"],
              })
            }
            className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm outline-none focus:border-[#8B5CF6]"
          >
            <option value="diagonal-split">Diagonal Split-Screen (Default)</option>
            <option value="light-minimal">Light Minimalist</option>
            <option value="dark-contrast">Dark Contrast</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
            Body &amp; Display Font
          </label>
          <select
            value={appearance.fontFamily}
            onChange={(e) =>
              updateAppearance({
                fontFamily: e.target.value as AppearanceSettings["fontFamily"],
              })
            }
            className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm outline-none focus:border-[#8B5CF6]"
          >
            {FONT_OPTIONS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
            Monospace Font
          </label>
          <select
            value={appearance.monoFont}
            onChange={(e) =>
              updateAppearance({
                monoFont: e.target.value as AppearanceSettings["monoFont"],
              })
            }
            className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm outline-none focus:border-[#8B5CF6]"
          >
            {MONO_FONT_OPTIONS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
            Button Style
          </label>
          <select
            value={appearance.buttonStyle}
            onChange={(e) =>
              updateAppearance({
                buttonStyle: e.target.value as AppearanceSettings["buttonStyle"],
              })
            }
            className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm outline-none focus:border-[#8B5CF6]"
          >
            <option value="pill">Pill Rounded (Default)</option>
            <option value="rounded">Soft Rounded</option>
            <option value="sharp">Sharp Minimal</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
            Card Surface Style
          </label>
          <select
            value={appearance.cardStyle}
            onChange={(e) =>
              updateAppearance({
                cardStyle: e.target.value as AppearanceSettings["cardStyle"],
              })
            }
            className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm outline-none focus:border-[#8B5CF6]"
          >
            <option value="bordered">Clean Bordered (Default)</option>
            <option value="elevated">Soft Shadow Elevated</option>
            <option value="flat">Flat Tinted</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
            Section Vertical Spacing
          </label>
          <select
            value={appearance.sectionSpacing}
            onChange={(e) =>
              updateAppearance({
                sectionSpacing: e.target.value as AppearanceSettings["sectionSpacing"],
              })
            }
            className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm outline-none focus:border-[#8B5CF6]"
          >
            <option value="compact">Compact</option>
            <option value="comfortable">Comfortable (Default)</option>
            <option value="spacious">Spacious</option>
          </select>
        </div>
      </div>

      {/* Website Images */}
      <div className="grid gap-5 rounded-3xl border border-zinc-200 bg-white p-6 sm:grid-cols-2">
        <FileUploadField
          label="Hero Background Texture / Image (Optional)"
          folder="branding"
          accept="image/jpeg,image/png,image/webp,image/avif"
          value={appearance.heroBackgroundImageUrl}
          onChangeUrl={(url) => updateAppearance({ heroBackgroundImageUrl: url })}
          onUploaded={({ url }) => updateAppearance({ heroBackgroundImageUrl: url })}
        />
        <FileUploadField
          label="About Section Banner Image (Optional)"
          folder="branding"
          accept="image/jpeg,image/png,image/webp,image/avif"
          value={appearance.aboutImageUrl}
          onChangeUrl={(url) => updateAppearance({ aboutImageUrl: url })}
          onUploaded={({ url }) => updateAppearance({ aboutImageUrl: url })}
        />
      </div>

      {/* Section-by-Section Custom Background Colors */}
      <div className="space-y-4 rounded-3xl border border-zinc-200 bg-white p-6">
        <div className="border-b border-zinc-100 pb-3">
          <h3 className="text-sm font-bold text-[#111111]">
            Section-by-Section Background Colors
          </h3>
          <p className="mt-1 text-xs text-zinc-500">
            Customize the background color behind each section individually (for example, set an ash grey backdrop behind About Me), or leave on Auto to follow its surface preset.
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {[...config.sections]
            .sort((a, b) => a.order - b.order)
            .filter((sec) => sec.key !== "hero")
            .map((section) => (
              <div
                key={section.key}
                className="flex flex-col justify-between gap-2.5 rounded-2xl border border-zinc-200 bg-[#F8F8FA] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-lg bg-[#111111] px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase text-white">
                    {section.key}
                  </span>
                  <span className="text-[11px] font-medium text-zinc-500">
                    {section.eyebrow || section.key}
                  </span>
                </div>
                <SectionColorPicker
                  sectionKey={section.key}
                  value={section.backgroundColor ?? ""}
                  compact
                  onChange={(nextColor) => {
                    const updatedSections: SectionLayoutConfig[] = config.sections.map(
                      (item) =>
                        item.key === section.key
                          ? { ...item, backgroundColor: nextColor }
                          : item
                    );
                    onChange({
                      ...config,
                      sections: updatedSections,
                    });
                  }}
                />
              </div>
            ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          disabled={saving}
          onClick={() => onAction("reset_defaults")}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-zinc-300 px-4 text-xs font-semibold text-zinc-700 hover:border-red-300 hover:text-red-600"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset to Defaults
        </button>

        <div className="flex gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => onAction("save_draft")}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-zinc-300 bg-white px-5 text-xs font-semibold text-[#111111] hover:border-[#8B5CF6]"
          >
            <Save className="h-4 w-4" />
            Save Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => onAction("publish")}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#111111] px-6 text-xs font-semibold text-white hover:bg-[#8B5CF6]"
          >
            <Send className="h-4 w-4" />
            Publish Appearance
          </button>
        </div>
      </div>
    </div>
  );
}
