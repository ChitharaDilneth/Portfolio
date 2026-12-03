"use client";

import {
  Box,
  Eye,
  Image as ImageIcon,
  Layers,
  Loader2,
  Palette,
  RotateCcw,
  Save,
  Send,
  Type,
} from "lucide-react";
import { useState } from "react";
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
  onOpenPreview: (viewport?: "desktop" | "tablet" | "mobile") => void;
}

type StudioTab = "colors" | "backgrounds" | "typography" | "buttons-cards" | "layout-images";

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

function OptionalHexControl({
  label,
  value = "",
  fallbackPreview = "#111114",
  onChange,
}: {
  label: string;
  value?: string;
  fallbackPreview?: string;
  onChange: (hex: string) => void;
}) {
  const isHex = /^#[0-9A-Fa-f]{6}$/.test(value.trim());
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-700">
          {label}
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="text-[10px] font-semibold text-zinc-500 hover:text-[#8B5CF6]"
          >
            Auto
          </button>
        )}
      </div>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={isHex ? value : fallbackPreview}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="h-10 w-12 cursor-pointer rounded-xl border border-zinc-300 bg-white p-0.5"
        />
        <input
          type="text"
          value={value}
          maxLength={7}
          placeholder="Auto (Default)"
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="h-10 flex-1 rounded-xl border border-zinc-300 px-3 font-mono text-xs uppercase outline-none focus:border-[#8B5CF6]"
        />
      </div>
    </div>
  );
}

export function AppearanceManager({
  config,
  saving,
  onChange,
  onAction,
  onOpenPreview,
}: AppearanceManagerProps) {
  const [studioTab, setStudioTab] = useState<StudioTab>("colors");
  const { appearance } = config;
  const ext = appearance.extendedColors || {};
  const bg = appearance.backgroundOptions || {
    type: "solid" as const,
    gradient: "",
    imageUrl: "",
    position: "center center",
    scale: "cover",
    repeat: "no-repeat" as const,
    overlayColor: "",
    overlayOpacity: 0,
    blur: 0,
  };
  const typo = appearance.typography || {
    headingFont: "playfair" as const,
    bodySizeScale: 100,
    headingSizeScale: 100,
    headingWeight: "700" as const,
    lineHeight: "normal" as const,
    letterSpacing: "normal" as const,
    textAlign: "inherit" as const,
    tabletScale: 95,
    mobileScale: 90,
  };
  const btnOpt = appearance.buttonOptions || {
    borderColor: "",
    size: "md" as const,
    hoverEffect: "glow" as const,
    shadow: "soft" as const,
  };
  const cardOpt = appearance.cardOptions || {
    borderColor: "",
    shadow: "soft" as const,
    paddingScale: "normal" as const,
    hoverAnimation: "lift" as const,
    spacingScale: "normal" as const,
  };
  const layoutOpt = appearance.layoutOptions || {
    containerWidth: "1680px" as const,
    contentAlign: "inherit" as const,
    gridColumns: 3 as const,
  };

  const updateAppearance = (patch: Partial<AppearanceSettings>) => {
    onChange({
      ...config,
      appearance: { ...appearance, ...patch },
    });
  };

  const studioTabs: Array<{ id: StudioTab; label: string; icon: typeof Palette }> = [
    { id: "colors", label: "Global Colours", icon: Palette },
    { id: "backgrounds", label: "Backgrounds", icon: ImageIcon },
    { id: "typography", label: "Typography", icon: Type },
    { id: "buttons-cards", label: "Buttons & Cards", icon: Box },
    { id: "layout-images", label: "Layout & Images", icon: Layers },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#111111]">Appearance Studio</h2>
          <p className="text-sm text-zinc-500">
            Customize global colours, backgrounds, typography scales, buttons, cards, and layout tokens without altering your default design until published.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => onAction("save_draft").then(() => onOpenPreview("desktop"))}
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

      {/* Studio Sub-Navigation */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-zinc-200 bg-white p-2">
        {studioTabs.map((tab) => {
          const Icon = tab.icon;
          const active = studioTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStudioTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                active
                  ? "bg-[#111111] text-white"
                  : "text-zinc-600 hover:bg-zinc-100 hover:text-[#111111]"
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${active ? "text-[#C4B5FD]" : "text-zinc-400"}`} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* SUB-TAB 1: GLOBAL COLOURS */}
      {studioTab === "colors" && (
        <div className="space-y-6">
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
                      className="h-4 w-4 rounded-full border border-zinc-300"
                      style={{ backgroundColor: preset.values.accentColor }}
                    />
                  </div>
                  <p className="mt-2.5 text-xs font-bold text-[#111111]">{preset.name}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-5 rounded-3xl border border-zinc-200 bg-white p-6">
            <h3 className="text-sm font-bold text-[#111111]">Core Split &amp; Accent Palette</h3>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {(
                [
                  ["primaryColor", "Primary Dark / Hero Right"],
                  ["secondaryColor", "Secondary Light / Hero Left"],
                  ["surfaceColor", "Dark Surface"],
                  ["darkElevatedColor", "Elevated Slate Surface"],
                  ["accentColor", "Accent Colour"],
                  ["accentLightColor", "Accent Light Highlight"],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-zinc-700">
                    {label}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={appearance[key]}
                      onChange={(e) =>
                        updateAppearance({ [key]: e.target.value.toUpperCase() })
                      }
                      className="h-10 w-12 cursor-pointer rounded-xl border border-zinc-300 bg-white p-0.5"
                    />
                    <input
                      type="text"
                      value={appearance[key]}
                      onChange={(e) =>
                        updateAppearance({ [key]: e.target.value.toUpperCase() })
                      }
                      className="h-10 flex-1 rounded-xl border border-zinc-300 px-3 font-mono text-xs uppercase outline-none focus:border-[#8B5CF6]"
                    />
                  </div>
                </div>
              ))}
            </div>

            <h3 className="border-t border-zinc-100 pt-5 text-sm font-bold text-[#111111]">
              Extended Global Tokens (Optional Overrides)
            </h3>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <OptionalHexControl
                label="Global Page Background"
                value={ext.backgroundColor}
                fallbackPreview="#080808"
                onChange={(v) =>
                  updateAppearance({ extendedColors: { ...ext, backgroundColor: v } })
                }
              />
              <OptionalHexControl
                label="Global Card Background"
                value={ext.cardBackground}
                fallbackPreview="#141417"
                onChange={(v) =>
                  updateAppearance({ extendedColors: { ...ext, cardBackground: v } })
                }
              />
              <OptionalHexControl
                label="Global Text Colour"
                value={ext.textColor}
                fallbackPreview="#FFFFFF"
                onChange={(v) =>
                  updateAppearance({ extendedColors: { ...ext, textColor: v } })
                }
              />
              <OptionalHexControl
                label="Heading Colour"
                value={ext.headingColor}
                fallbackPreview="#FFFFFF"
                onChange={(v) =>
                  updateAppearance({ extendedColors: { ...ext, headingColor: v } })
                }
              />
              <OptionalHexControl
                label="Muted Text Colour"
                value={ext.mutedTextColor}
                fallbackPreview="#A1A1AA"
                onChange={(v) =>
                  updateAppearance({ extendedColors: { ...ext, mutedTextColor: v } })
                }
              />
              <OptionalHexControl
                label="Border Colour"
                value={ext.borderColor}
                fallbackPreview="#27272A"
                onChange={(v) =>
                  updateAppearance({ extendedColors: { ...ext, borderColor: v } })
                }
              />
              <OptionalHexControl
                label="Button Background"
                value={ext.buttonBgColor}
                fallbackPreview="#FFFFFF"
                onChange={(v) =>
                  updateAppearance({ extendedColors: { ...ext, buttonBgColor: v } })
                }
              />
              <OptionalHexControl
                label="Button Text Colour"
                value={ext.buttonTextColor}
                fallbackPreview="#080808"
                onChange={(v) =>
                  updateAppearance({ extendedColors: { ...ext, buttonTextColor: v } })
                }
              />
              <OptionalHexControl
                label="Hover Accent Colour"
                value={ext.hoverColor}
                fallbackPreview="#E4E4E7"
                onChange={(v) =>
                  updateAppearance({ extendedColors: { ...ext, hoverColor: v } })
                }
              />
            </div>
          </div>

          <div className="space-y-4 rounded-3xl border border-zinc-200 bg-white p-6">
            <div className="border-b border-zinc-100 pb-3">
              <h3 className="text-sm font-bold text-[#111111]">
                Section-by-Section Background Colors
              </h3>
              <p className="mt-1 text-xs text-zinc-500">
                Customize each section&apos;s backdrop independently, or leave on Auto to follow its preset.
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
        </div>
      )}

      {/* SUB-TAB 2: BACKGROUNDS */}
      {studioTab === "backgrounds" && (
        <div className="space-y-5 rounded-3xl border border-zinc-200 bg-white p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                Global Background Mode
              </label>
              <select
                value={bg.type || "solid"}
                onChange={(e) =>
                  updateAppearance({
                    backgroundOptions: {
                      ...bg,
                      type: e.target.value as "solid" | "gradient" | "image",
                    },
                  })
                }
                className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm outline-none focus:border-[#8B5CF6]"
              >
                <option value="solid">Solid Surface (Default)</option>
                <option value="gradient">Custom CSS Gradient</option>
                <option value="image">Custom Background Image</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                CSS Gradient Expression
              </label>
              <input
                type="text"
                value={bg.gradient || ""}
                placeholder="linear-gradient(135deg, #080808 0%, #1c1c24 100%)"
                onChange={(e) =>
                  updateAppearance({
                    backgroundOptions: { ...bg, gradient: e.target.value },
                  })
                }
                className="h-11 w-full rounded-xl border border-zinc-300 px-3.5 font-mono text-xs outline-none focus:border-[#8B5CF6]"
              />
            </div>

            <div className="sm:col-span-2">
              <FileUploadField
                label="Global Background Image"
                folder="section-background"
                accept="image/jpeg,image/png,image/webp,image/avif"
                value={bg.imageUrl || ""}
                onChangeUrl={(url) =>
                  updateAppearance({
                    backgroundOptions: { ...bg, imageUrl: url },
                  })
                }
                onUploaded={({ url }) =>
                  updateAppearance({
                    backgroundOptions: { ...bg, imageUrl: url },
                  })
                }
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                Image Position
              </label>
              <select
                value={bg.position || "center center"}
                onChange={(e) =>
                  updateAppearance({
                    backgroundOptions: { ...bg, position: e.target.value },
                  })
                }
                className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm outline-none"
              >
                <option value="center center">Center Center</option>
                <option value="top center">Top Center</option>
                <option value="bottom center">Bottom Center</option>
                <option value="left center">Left Center</option>
                <option value="right center">Right Center</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                Image Scaling &amp; Repeat
              </label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={bg.scale || "cover"}
                  onChange={(e) =>
                    updateAppearance({
                      backgroundOptions: { ...bg, scale: e.target.value },
                    })
                  }
                  className="h-11 rounded-xl border border-zinc-300 bg-white px-3 text-sm outline-none"
                >
                  <option value="cover">Cover</option>
                  <option value="contain">Contain</option>
                  <option value="auto">Auto Size</option>
                </select>
                <select
                  value={bg.repeat || "no-repeat"}
                  onChange={(e) =>
                    updateAppearance({
                      backgroundOptions: {
                        ...bg,
                        repeat: e.target.value as
                          | "no-repeat"
                          | "repeat"
                          | "repeat-x"
                          | "repeat-y",
                      },
                    })
                  }
                  className="h-11 rounded-xl border border-zinc-300 bg-white px-3 text-sm outline-none"
                >
                  <option value="no-repeat">No Repeat</option>
                  <option value="repeat">Tile Repeat</option>
                  <option value="repeat-x">Repeat X</option>
                  <option value="repeat-y">Repeat Y</option>
                </select>
              </div>
            </div>

            <OptionalHexControl
              label="Overlay Tint Colour"
              value={bg.overlayColor}
              fallbackPreview="#000000"
              onChange={(v) =>
                updateAppearance({
                  backgroundOptions: { ...bg, overlayColor: v },
                })
              }
            />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                  Overlay Opacity ({bg.overlayOpacity ?? 0}%)
                </label>
                <input
                  type="range"
                  min={0}
                  max={90}
                  value={bg.overlayOpacity ?? 0}
                  onChange={(e) =>
                    updateAppearance({
                      backgroundOptions: {
                        ...bg,
                        overlayOpacity: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full accent-[#8B5CF6]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                  Background Blur ({bg.blur ?? 0}px)
                </label>
                <input
                  type="range"
                  min={0}
                  max={24}
                  value={bg.blur ?? 0}
                  onChange={(e) =>
                    updateAppearance({
                      backgroundOptions: {
                        ...bg,
                        blur: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full accent-[#8B5CF6]"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: TYPOGRAPHY */}
      {studioTab === "typography" && (
        <div className="grid gap-5 rounded-3xl border border-zinc-200 bg-white p-6 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
              Editorial / Heading Font
            </label>
            <select
              value={typo.headingFont || "playfair"}
              onChange={(e) =>
                updateAppearance({
                  typography: {
                    ...typo,
                    headingFont: e.target.value as
                      | "playfair"
                      | AppearanceSettings["fontFamily"],
                  },
                })
              }
              className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm outline-none focus:border-[#8B5CF6]"
            >
              <option value="playfair">Playfair Display (Default)</option>
              {FONT_OPTIONS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
              Body Font Family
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
              Monospace Code Font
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
              Heading Weight
            </label>
            <select
              value={typo.headingWeight || "700"}
              onChange={(e) =>
                updateAppearance({
                  typography: {
                    ...typo,
                    headingWeight: e.target.value as "600" | "700" | "800",
                  },
                })
              }
              className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm outline-none"
            >
              <option value="600">Semibold (600)</option>
              <option value="700">Bold (700 Default)</option>
              <option value="800">ExtraBold (800)</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
              Line Height
            </label>
            <select
              value={typo.lineHeight || "normal"}
              onChange={(e) =>
                updateAppearance({
                  typography: {
                    ...typo,
                    lineHeight: e.target.value as "compact" | "normal" | "relaxed",
                  },
                })
              }
              className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm outline-none"
            >
              <option value="compact">Compact</option>
              <option value="normal">Balanced (Default)</option>
              <option value="relaxed">Relaxed Editorial</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
              Letter Spacing &amp; Align
            </label>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={typo.letterSpacing || "normal"}
                onChange={(e) =>
                  updateAppearance({
                    typography: {
                      ...typo,
                      letterSpacing: e.target.value as "tight" | "normal" | "wide",
                    },
                  })
                }
                className="h-11 rounded-xl border border-zinc-300 bg-white px-2.5 text-xs font-medium outline-none"
              >
                <option value="tight">Tight</option>
                <option value="normal">Normal</option>
                <option value="wide">Wide</option>
              </select>
              <select
                value={typo.textAlign || "inherit"}
                onChange={(e) =>
                  updateAppearance({
                    typography: {
                      ...typo,
                      textAlign: e.target.value as "inherit" | "left" | "center" | "right",
                    },
                  })
                }
                className="h-11 rounded-xl border border-zinc-300 bg-white px-2.5 text-xs font-medium outline-none"
              >
                <option value="inherit">Auto Align</option>
                <option value="left">Left</option>
                <option value="center">Center</option>
                <option value="right">Right</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
              Heading Scale ({typo.headingSizeScale ?? 100}%)
            </label>
            <input
              type="range"
              min={80}
              max={140}
              value={typo.headingSizeScale ?? 100}
              onChange={(e) =>
                updateAppearance({
                  typography: { ...typo, headingSizeScale: Number(e.target.value) },
                })
              }
              className="w-full accent-[#8B5CF6]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
              Body Font Scale ({typo.bodySizeScale ?? 100}%)
            </label>
            <input
              type="range"
              min={85}
              max={130}
              value={typo.bodySizeScale ?? 100}
              onChange={(e) =>
                updateAppearance({
                  typography: { ...typo, bodySizeScale: Number(e.target.value) },
                })
              }
              className="w-full accent-[#8B5CF6]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase text-zinc-600">
                Tablet ({typo.tabletScale ?? 95}%)
              </label>
              <input
                type="range"
                min={80}
                max={115}
                value={typo.tabletScale ?? 95}
                onChange={(e) =>
                  updateAppearance({
                    typography: { ...typo, tabletScale: Number(e.target.value) },
                  })
                }
                className="w-full accent-[#8B5CF6]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase text-zinc-600">
                Mobile ({typo.mobileScale ?? 90}%)
              </label>
              <input
                type="range"
                min={75}
                max={115}
                value={typo.mobileScale ?? 90}
                onChange={(e) =>
                  updateAppearance({
                    typography: { ...typo, mobileScale: Number(e.target.value) },
                  })
                }
                className="w-full accent-[#8B5CF6]"
              />
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: BUTTONS & CARDS */}
      {studioTab === "buttons-cards" && (
        <div className="space-y-6">
          <div className="grid gap-5 rounded-3xl border border-zinc-200 bg-white p-6 sm:grid-cols-2 lg:grid-cols-3">
            <h3 className="text-sm font-bold text-[#111111] sm:col-span-2 lg:col-span-3">
              Button Customization
            </h3>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                Button Shape Preset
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
            <OptionalHexControl
              label="Button Border Colour"
              value={btnOpt.borderColor}
              fallbackPreview="#FFFFFF"
              onChange={(v) =>
                updateAppearance({ buttonOptions: { ...btnOpt, borderColor: v } })
              }
            />
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                Custom Radius ({btnOpt.borderRadiusPx ?? "Preset"} px)
              </label>
              <input
                type="number"
                min={0}
                max={48}
                placeholder="Auto"
                value={btnOpt.borderRadiusPx ?? ""}
                onChange={(e) =>
                  updateAppearance({
                    buttonOptions: {
                      ...btnOpt,
                      borderRadiusPx:
                        e.target.value === "" ? undefined : Number(e.target.value),
                    },
                  })
                }
                className="h-11 w-full rounded-xl border border-zinc-300 px-3 text-sm outline-none focus:border-[#8B5CF6]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                Button Size
              </label>
              <select
                value={btnOpt.size || "md"}
                onChange={(e) =>
                  updateAppearance({
                    buttonOptions: {
                      ...btnOpt,
                      size: e.target.value as "sm" | "md" | "lg",
                    },
                  })
                }
                className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm outline-none"
              >
                <option value="sm">Compact</option>
                <option value="md">Standard (Default)</option>
                <option value="lg">Large</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                Button Hover Effect
              </label>
              <select
                value={btnOpt.hoverEffect || "glow"}
                onChange={(e) =>
                  updateAppearance({
                    buttonOptions: {
                      ...btnOpt,
                      hoverEffect: e.target.value as "lift" | "glow" | "none",
                    },
                  })
                }
                className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm outline-none"
              >
                <option value="glow">Soft Glow (Default)</option>
                <option value="lift">Subtle Lift</option>
                <option value="none">Static</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                Button Shadow Depth
              </label>
              <select
                value={btnOpt.shadow || "soft"}
                onChange={(e) =>
                  updateAppearance({
                    buttonOptions: {
                      ...btnOpt,
                      shadow: e.target.value as "none" | "soft" | "strong",
                    },
                  })
                }
                className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm outline-none"
              >
                <option value="none">Flat (None)</option>
                <option value="soft">Soft Shadow (Default)</option>
                <option value="strong">Elevated Glow</option>
              </select>
            </div>
          </div>

          <div className="grid gap-5 rounded-3xl border border-zinc-200 bg-white p-6 sm:grid-cols-2 lg:grid-cols-3">
            <h3 className="text-sm font-bold text-[#111111] sm:col-span-2 lg:col-span-3">
              Card Surface &amp; Interaction
            </h3>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                Card Surface Preset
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
            <OptionalHexControl
              label="Card Border Colour"
              value={cardOpt.borderColor}
              fallbackPreview="#27272A"
              onChange={(v) =>
                updateAppearance({ cardOptions: { ...cardOpt, borderColor: v } })
              }
            />
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                Card Radius (px)
              </label>
              <input
                type="number"
                min={0}
                max={48}
                placeholder="Auto"
                value={cardOpt.borderRadiusPx ?? ""}
                onChange={(e) =>
                  updateAppearance({
                    cardOptions: {
                      ...cardOpt,
                      borderRadiusPx:
                        e.target.value === "" ? undefined : Number(e.target.value),
                    },
                  })
                }
                className="h-11 w-full rounded-xl border border-zinc-300 px-3 text-sm outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                Card Padding Scale
              </label>
              <select
                value={cardOpt.paddingScale || "normal"}
                onChange={(e) =>
                  updateAppearance({
                    cardOptions: {
                      ...cardOpt,
                      paddingScale: e.target.value as "compact" | "normal" | "spacious",
                    },
                  })
                }
                className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm outline-none"
              >
                <option value="compact">Compact</option>
                <option value="normal">Balanced (Default)</option>
                <option value="spacious">Spacious</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                Hover Animation
              </label>
              <select
                value={cardOpt.hoverAnimation || "lift"}
                onChange={(e) =>
                  updateAppearance({
                    cardOptions: {
                      ...cardOpt,
                      hoverAnimation: e.target.value as "lift" | "subtle" | "none",
                    },
                  })
                }
                className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm outline-none"
              >
                <option value="lift">Vertical Lift (Default)</option>
                <option value="subtle">Border Glow Only</option>
                <option value="none">Disabled</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                Card Spacing
              </label>
              <select
                value={cardOpt.spacingScale || "normal"}
                onChange={(e) =>
                  updateAppearance({
                    cardOptions: {
                      ...cardOpt,
                      spacingScale: e.target.value as "compact" | "normal" | "spacious",
                    },
                  })
                }
                className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm outline-none"
              >
                <option value="compact">Compact Grid Gap</option>
                <option value="normal">Normal Grid Gap</option>
                <option value="spacious">Spacious Grid Gap</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 5: LAYOUT & IMAGES */}
      {studioTab === "layout-images" && (
        <div className="space-y-6">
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
                <option value="compact">Compact (3.75rem)</option>
                <option value="comfortable">Comfortable (5.5rem Default)</option>
                <option value="spacious">Spacious (7rem)</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                Container Width
              </label>
              <select
                value={layoutOpt.containerWidth || "1680px"}
                onChange={(e) =>
                  updateAppearance({
                    layoutOptions: {
                      ...layoutOpt,
                      containerWidth: e.target.value as
                        | "1280px"
                        | "1440px"
                        | "1680px"
                        | "100%",
                    },
                  })
                }
                className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm outline-none focus:border-[#8B5CF6]"
              >
                <option value="1680px">Wide Editorial (1680px Default)</option>
                <option value="1440px">Standard Wide (1440px)</option>
                <option value="1280px">Compact Container (1280px)</option>
                <option value="100%">Full Edge-to-Edge (100%)</option>
              </select>
            </div>
          </div>

          <div className="grid gap-5 rounded-3xl border border-zinc-200 bg-white p-6 sm:grid-cols-2">
            <FileUploadField
              label="Hero Background Texture / Image (Optional)"
              folder="hero-background"
              accept="image/jpeg,image/png,image/webp,image/avif"
              value={appearance.heroBackgroundImageUrl}
              onChangeUrl={(url) => updateAppearance({ heroBackgroundImageUrl: url })}
              onUploaded={({ url }) => updateAppearance({ heroBackgroundImageUrl: url })}
            />
            <FileUploadField
              label="About Section Banner Image (Optional)"
              folder="about"
              accept="image/jpeg,image/png,image/webp,image/avif"
              value={appearance.aboutImageUrl}
              transformValue={layoutOpt.aboutImageTransform}
              onTransformChange={(t) =>
                updateAppearance({
                  layoutOptions: { ...layoutOpt, aboutImageTransform: t },
                })
              }
              onChangeUrl={(url) => updateAppearance({ aboutImageUrl: url })}
              onUploaded={({ url, transformSettings }) =>
                updateAppearance({
                  aboutImageUrl: url,
                  ...(transformSettings
                    ? {
                        layoutOptions: {
                          ...layoutOpt,
                          aboutImageTransform: transformSettings,
                        },
                      }
                    : {}),
                })
              }
            />
          </div>
        </div>
      )}

      {/* Bottom Save / Publish / Reset Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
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
