"use client";

import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  GripVertical,
  Loader2,
  Monitor,
  Save,
  Send,
  Smartphone,
  Tablet,
} from "lucide-react";
import { useState } from "react";
import { FileUploadField } from "@/components/admin/FileUploadField";
import { SectionColorPicker } from "@/components/admin/SectionColorPicker";
import type {
  NavItemConfig,
  SectionKey,
  SectionLayoutConfig,
  SectionResponsiveDeviceConfig,
  SiteConfigPayload,
} from "@/types/portfolio";

interface LayoutManagerProps {
  config: SiteConfigPayload;
  saving: boolean;
  onChange: (next: SiteConfigPayload) => void;
  onAction: (action: "save_draft" | "publish") => Promise<void>;
  onOpenPreview: (viewport?: "desktop" | "tablet" | "mobile") => void;
}

type BuilderSectionTab = "content" | "background" | "layout" | "responsive";
type DeviceTab = "desktop" | "tablet" | "mobile";

export function LayoutManager({
  config,
  saving,
  onChange,
  onAction,
  onOpenPreview,
}: LayoutManagerProps) {
  const [dragSectionIdx, setDragSectionIdx] = useState<number | null>(null);
  const [dragNavIdx, setDragNavIdx] = useState<number | null>(null);
  const [expandedKey, setExpandedKey] = useState<SectionKey | null>("about");
  const [sectionTab, setSectionTab] = useState<BuilderSectionTab>("content");
  const [deviceTab, setDeviceTab] = useState<DeviceTab>("desktop");

  const sections = [...config.sections].sort((a, b) => a.order - b.order);
  const navigation = [...config.navigation].sort((a, b) => a.order - b.order);

  function updateSections(next: SectionLayoutConfig[]) {
    onChange({
      ...config,
      sections: next.map((s, idx) => ({ ...s, order: idx })),
    });
  }

  function updateSectionByKey(
    key: SectionKey,
    patch: Partial<SectionLayoutConfig>
  ) {
    updateSections(
      sections.map((s) => (s.key === key ? { ...s, ...patch } : s))
    );
  }

  function updateSectionDevice(
    section: SectionLayoutConfig,
    device: DeviceTab,
    patch: Partial<SectionResponsiveDeviceConfig>
  ) {
    const prevResp = section.responsive || {};
    const prevDev = prevResp[device] || {};
    updateSectionByKey(section.key, {
      responsive: {
        ...prevResp,
        [device]: { ...prevDev, ...patch },
      },
    });
  }

  function updateNav(next: NavItemConfig[]) {
    onChange({
      ...config,
      navigation: next.map((n, idx) => ({ ...n, order: idx })),
    });
  }

  function moveSection(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= sections.length) return;
    const next = [...sections];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    updateSections(next);
  }

  function dropSection(dropIdx: number) {
    if (dragSectionIdx === null || dragSectionIdx === dropIdx) {
      setDragSectionIdx(null);
      return;
    }
    const next = [...sections];
    const [moved] = next.splice(dragSectionIdx, 1);
    next.splice(dropIdx, 0, moved);
    setDragSectionIdx(null);
    updateSections(next);
  }

  function moveNav(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= navigation.length) return;
    const next = [...navigation];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    updateNav(next);
  }

  function dropNav(dropIdx: number) {
    if (dragNavIdx === null || dragNavIdx === dropIdx) {
      setDragNavIdx(null);
      return;
    }
    const next = [...navigation];
    const [moved] = next.splice(dragNavIdx, 1);
    next.splice(dropIdx, 0, moved);
    setDragNavIdx(null);
    updateNav(next);
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#111111]">
            Visual Page Builder &amp; Navigation
          </h2>
          <p className="text-sm text-zinc-500">
            Reorder sections, toggle visibility safely, configure per-section backgrounds, typography, and Desktop / Tablet / Mobile responsive overrides.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-full border border-zinc-300 bg-white p-0.5">
            <button
              type="button"
              disabled={saving}
              onClick={() => onAction("save_draft").then(() => onOpenPreview("desktop"))}
              title="Desktop preview"
              className="inline-flex h-8 items-center gap-1 rounded-full px-3 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-100"
            >
              <Monitor className="h-3.5 w-3.5" /> Desktop
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => onAction("save_draft").then(() => onOpenPreview("tablet"))}
              title="Tablet preview"
              className="inline-flex h-8 items-center gap-1 rounded-full px-3 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-100"
            >
              <Tablet className="h-3.5 w-3.5" /> Tablet
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => onAction("save_draft").then(() => onOpenPreview("mobile"))}
              title="Mobile preview"
              className="inline-flex h-8 items-center gap-1 rounded-full px-3 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-100"
            >
              <Smartphone className="h-3.5 w-3.5" /> Mobile
            </button>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={() => onAction("publish")}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#8B5CF6] px-5 text-xs font-semibold text-white hover:bg-[#7C3AED] disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            Publish Layout
          </button>
        </div>
      </div>

      {/* Homepage Sections Drag & Drop + Responsive Inspector */}
      <div className="space-y-3 rounded-3xl border border-zinc-200 bg-white p-6">
        <h3 className="text-sm font-bold uppercase tracking-wider text-[#111111]">
          Homepage Sections (Drag to Reorder &amp; Customize)
        </h3>

        <div className="space-y-3">
          {sections.map((section, idx) => {
            const isExpanded = expandedKey === section.key;
            const currentDevice = section.responsive?.[deviceTab] || {};
            return (
              <div
                key={section.key}
                draggable
                onDragStart={() => setDragSectionIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => dropSection(idx)}
                className={`rounded-2xl border p-4 transition-colors ${
                  dragSectionIdx === idx
                    ? "border-[#8B5CF6] bg-[#8B5CF6]/5"
                    : "border-zinc-200 bg-[#F8F8FA]"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <GripVertical className="h-5 w-5 cursor-grab text-zinc-400" />
                    <span className="rounded-lg bg-[#111111] px-2.5 py-1 font-mono text-xs font-bold uppercase text-white">
                      {section.key}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateSectionByKey(section.key, {
                          enabled: !section.enabled,
                        })
                      }
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                        section.enabled
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-zinc-200 text-zinc-600"
                      }`}
                    >
                      {section.enabled ? (
                        <>
                          <Eye className="h-3.5 w-3.5" /> Visible
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3.5 w-3.5" /> Hidden
                        </>
                      )}
                    </button>
                    {section.backgroundColor && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-2.5 py-0.5 font-mono text-[10px] font-semibold text-zinc-700">
                        <span
                          className="h-2.5 w-2.5 rounded-full border border-zinc-300"
                          style={{ backgroundColor: section.backgroundColor }}
                        />
                        {section.backgroundColor}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={section.styleVariant}
                      onChange={(e) =>
                        updateSectionByKey(section.key, {
                          styleVariant: e.target.value as SectionLayoutConfig["styleVariant"],
                        })
                      }
                      aria-label={`${section.key} surface style`}
                      className="h-9 rounded-xl border border-zinc-300 bg-white px-2.5 text-xs font-semibold outline-none"
                    >
                      <option value="dark">Deep Black / Transparent</option>
                      <option value="subtle">Ash Grey Surface</option>
                      <option value="light">Soft Tinted Surface</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => moveSection(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move section up"
                      className="rounded-lg border border-zinc-300 bg-white p-1.5 text-zinc-700 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSection(idx, 1)}
                      disabled={idx === sections.length - 1}
                      aria-label="Move section down"
                      className="rounded-lg border border-zinc-300 bg-white p-1.5 text-zinc-700 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedKey(isExpanded ? null : section.key)
                      }
                      className="inline-flex h-9 items-center gap-1 rounded-xl border border-zinc-300 bg-white px-3 text-xs font-semibold text-[#111111] hover:border-[#8B5CF6]"
                    >
                      {isExpanded ? (
                        <>
                          Collapse <ChevronUp className="h-3.5 w-3.5" />
                        </>
                      ) : (
                        <>
                          Customize <ChevronDown className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Expanded Per-Section Visual Page Builder Studio */}
                {isExpanded && (
                  <div className="mt-4 space-y-4 rounded-2xl border border-zinc-200 bg-white p-4">
                    <div className="flex flex-wrap gap-1.5 border-b border-zinc-100 pb-3">
                      {(
                        [
                          ["content", "Headings & Copy"],
                          ["background", "Background & Colours"],
                          ["layout", "Spacing & Width"],
                          ["responsive", "Responsive (Desktop / Tablet / Mobile)"],
                        ] as const
                      ).map(([tabId, label]) => (
                        <button
                          key={tabId}
                          type="button"
                          onClick={() => setSectionTab(tabId)}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                            sectionTab === tabId
                              ? "bg-[#111111] text-white"
                              : "bg-zinc-100 text-zinc-600 hover:text-[#111111]"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    {sectionTab === "content" && (
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-600">
                            Eyebrow Label
                          </label>
                          <input
                            type="text"
                            value={section.eyebrow}
                            onChange={(e) =>
                              updateSectionByKey(section.key, {
                                eyebrow: e.target.value,
                              })
                            }
                            className="h-10 w-full rounded-xl border border-zinc-300 px-3 text-xs outline-none focus:border-[#8B5CF6]"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-600">
                            Section Heading
                          </label>
                          <input
                            type="text"
                            value={section.heading}
                            onChange={(e) =>
                              updateSectionByKey(section.key, {
                                heading: e.target.value,
                              })
                            }
                            className="h-10 w-full rounded-xl border border-zinc-300 px-3 text-xs outline-none focus:border-[#8B5CF6]"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-600">
                            Subtitle (Optional)
                          </label>
                          <input
                            type="text"
                            value={section.subtitle || ""}
                            onChange={(e) =>
                              updateSectionByKey(section.key, {
                                subtitle: e.target.value,
                              })
                            }
                            className="h-10 w-full rounded-xl border border-zinc-300 px-3 text-xs outline-none focus:border-[#8B5CF6]"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-600">
                            Description
                          </label>
                          <input
                            type="text"
                            value={section.description}
                            onChange={(e) =>
                              updateSectionByKey(section.key, {
                                description: e.target.value,
                              })
                            }
                            className="h-10 w-full rounded-xl border border-zinc-300 px-3 text-xs outline-none focus:border-[#8B5CF6]"
                          />
                        </div>
                      </div>
                    )}

                    {sectionTab === "background" && (
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-600">
                            Section Background Color
                          </span>
                          <SectionColorPicker
                            sectionKey={section.key}
                            value={section.backgroundColor ?? ""}
                            compact
                            onChange={(nextColor) =>
                              updateSectionByKey(section.key, {
                                backgroundColor: nextColor,
                              })
                            }
                          />
                        </div>

                        <FileUploadField
                          label="Section Background Image (Optional)"
                          folder="section-background"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          value={section.backgroundImageUrl || ""}
                          onChangeUrl={(url) =>
                            updateSectionByKey(section.key, {
                              backgroundImageUrl: url,
                            })
                          }
                          onUploaded={({ url }) =>
                            updateSectionByKey(section.key, {
                              backgroundImageUrl: url,
                            })
                          }
                        />

                        <div className="grid gap-3 sm:grid-cols-3">
                          <div>
                            <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-600">
                              Custom Gradient
                            </label>
                            <input
                              type="text"
                              placeholder="linear-gradient(...)"
                              value={section.backgroundGradient || ""}
                              onChange={(e) =>
                                updateSectionByKey(section.key, {
                                  backgroundGradient: e.target.value,
                                })
                              }
                              className="h-9 w-full rounded-xl border border-zinc-300 px-3 font-mono text-[11px] outline-none"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-600">
                              Overlay Colour (HEX)
                            </label>
                            <input
                              type="text"
                              maxLength={7}
                              placeholder="#000000"
                              value={section.overlayColor || ""}
                              onChange={(e) =>
                                updateSectionByKey(section.key, {
                                  overlayColor: e.target.value.toUpperCase(),
                                })
                              }
                              className="h-9 w-full rounded-xl border border-zinc-300 px-3 font-mono text-[11px] uppercase outline-none"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="mb-1 block text-[10px] font-bold uppercase text-zinc-600">
                                Overlay ({section.overlayOpacity ?? 0}%)
                              </label>
                              <input
                                type="range"
                                min={0}
                                max={95}
                                value={section.overlayOpacity ?? 0}
                                onChange={(e) =>
                                  updateSectionByKey(section.key, {
                                    overlayOpacity: Number(e.target.value),
                                  })
                                }
                                className="w-full accent-[#8B5CF6]"
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-[10px] font-bold uppercase text-zinc-600">
                                Blur ({section.backdropBlur ?? 0}px)
                              </label>
                              <input
                                type="range"
                                min={0}
                                max={24}
                                value={section.backdropBlur ?? 0}
                                onChange={(e) =>
                                  updateSectionByKey(section.key, {
                                    backdropBlur: Number(e.target.value),
                                  })
                                }
                                className="w-full accent-[#8B5CF6]"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="grid gap-3 border-t border-zinc-100 pt-3 sm:grid-cols-2">
                          <div>
                            <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-600">
                              Custom Heading Colour (HEX)
                            </label>
                            <input
                              type="text"
                              maxLength={7}
                              placeholder="Auto"
                              value={section.headingColor || ""}
                              onChange={(e) =>
                                updateSectionByKey(section.key, {
                                  headingColor: e.target.value.toUpperCase(),
                                })
                              }
                              className="h-9 w-full rounded-xl border border-zinc-300 px-3 font-mono text-xs uppercase outline-none"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-600">
                              Custom Paragraph Colour (HEX)
                            </label>
                            <input
                              type="text"
                              maxLength={7}
                              placeholder="Auto"
                              value={section.textColor || ""}
                              onChange={(e) =>
                                updateSectionByKey(section.key, {
                                  textColor: e.target.value.toUpperCase(),
                                })
                              }
                              className="h-9 w-full rounded-xl border border-zinc-300 px-3 font-mono text-xs uppercase outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {sectionTab === "layout" && (
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                          <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-600">
                            Container Width
                          </label>
                          <select
                            value={section.containerWidth || "default"}
                            onChange={(e) =>
                              updateSectionByKey(section.key, {
                                containerWidth: e.target.value as
                                  | "default"
                                  | "narrow"
                                  | "wide"
                                  | "full",
                              })
                            }
                            className="h-9 w-full rounded-xl border border-zinc-300 bg-white px-2.5 text-xs font-medium outline-none"
                          >
                            <option value="default">Default (1680px)</option>
                            <option value="wide">Wide (1440px)</option>
                            <option value="narrow">Narrow (960px)</option>
                            <option value="full">Full Width (100%)</option>
                          </select>
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-600">
                            Content Align
                          </label>
                          <select
                            value={section.contentAlign || "inherit"}
                            onChange={(e) =>
                              updateSectionByKey(section.key, {
                                contentAlign: e.target.value as
                                  | "inherit"
                                  | "left"
                                  | "center"
                                  | "right",
                              })
                            }
                            className="h-9 w-full rounded-xl border border-zinc-300 bg-white px-2.5 text-xs font-medium outline-none"
                          >
                            <option value="inherit">Auto</option>
                            <option value="left">Left</option>
                            <option value="center">Center</option>
                            <option value="right">Right</option>
                          </select>
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-600">
                            Vertical Padding
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. 5.5rem"
                            value={section.paddingY || ""}
                            onChange={(e) =>
                              updateSectionByKey(section.key, {
                                paddingY: e.target.value,
                              })
                            }
                            className="h-9 w-full rounded-xl border border-zinc-300 px-3 font-mono text-xs outline-none"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-600">
                            Min Height
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. 75vh"
                            value={section.minHeight || ""}
                            onChange={(e) =>
                              updateSectionByKey(section.key, {
                                minHeight: e.target.value,
                              })
                            }
                            className="h-9 w-full rounded-xl border border-zinc-300 px-3 font-mono text-xs outline-none"
                          />
                        </div>
                      </div>
                    )}

                    {sectionTab === "responsive" && (
                      <div className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                          {(
                            [
                              ["desktop", "Desktop (>=1024px)", Monitor],
                              ["tablet", "Tablet (768px–1023px)", Tablet],
                              ["mobile", "Mobile (<768px)", Smartphone],
                            ] as const
                          ).map(([devKey, label, DevIcon]) => (
                            <button
                              key={devKey}
                              type="button"
                              onClick={() => setDeviceTab(devKey)}
                              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                                deviceTab === devKey
                                  ? "bg-[#8B5CF6] text-white"
                                  : "border border-zinc-300 bg-white text-zinc-700"
                              }`}
                            >
                              <DevIcon className="h-3.5 w-3.5" />
                              {label}
                            </button>
                          ))}
                        </div>

                        <div className="grid gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4 sm:grid-cols-2 lg:grid-cols-3">
                          <div>
                            <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-600">
                              {deviceTab} Padding Y
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. 4rem"
                              value={currentDevice.paddingY || ""}
                              onChange={(e) =>
                                updateSectionDevice(section, deviceTab, {
                                  paddingY: e.target.value,
                                })
                              }
                              className="h-9 w-full rounded-xl border border-zinc-300 bg-white px-3 font-mono text-xs outline-none"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-600">
                              {deviceTab} Align
                            </label>
                            <select
                              value={currentDevice.align || "inherit"}
                              onChange={(e) =>
                                updateSectionDevice(section, deviceTab, {
                                  align: e.target.value as
                                    | "inherit"
                                    | "left"
                                    | "center"
                                    | "right",
                                })
                              }
                              className="h-9 w-full rounded-xl border border-zinc-300 bg-white px-2.5 text-xs font-medium outline-none"
                            >
                              <option value="inherit">Inherit</option>
                              <option value="left">Left</option>
                              <option value="center">Center</option>
                              <option value="right">Right</option>
                            </select>
                          </div>
                          <div>
                            <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-600">
                              {deviceTab} Heading Scale ({currentDevice.headingScale ?? 100}%)
                            </label>
                            <input
                              type="range"
                              min={65}
                              max={140}
                              value={currentDevice.headingScale ?? 100}
                              onChange={(e) =>
                                updateSectionDevice(section, deviceTab, {
                                  headingScale: Number(e.target.value),
                                })
                              }
                              className="w-full accent-[#8B5CF6]"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-600">
                              {deviceTab} Body Scale ({currentDevice.bodyScale ?? 100}%)
                            </label>
                            <input
                              type="range"
                              min={75}
                              max={135}
                              value={currentDevice.bodyScale ?? 100}
                              onChange={(e) =>
                                updateSectionDevice(section, deviceTab, {
                                  bodyScale: Number(e.target.value),
                                })
                              }
                              className="w-full accent-[#8B5CF6]"
                            />
                          </div>
                          {deviceTab === "desktop" && (
                            <div>
                              <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-600">
                                Desktop Bg Override (HEX)
                              </label>
                              <input
                                type="text"
                                maxLength={7}
                                placeholder="Auto"
                                value={currentDevice.background || ""}
                                onChange={(e) =>
                                  updateSectionDevice(section, "desktop", {
                                    background: e.target.value.toUpperCase(),
                                  })
                                }
                                className="h-9 w-full rounded-xl border border-zinc-300 bg-white px-3 font-mono text-xs uppercase outline-none"
                              />
                            </div>
                          )}
                          {deviceTab === "mobile" && (
                            <div>
                              <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-600">
                                Mobile Image Position
                              </label>
                              <select
                                value={currentDevice.imagePosition || "50% 20%"}
                                onChange={(e) =>
                                  updateSectionDevice(section, "mobile", {
                                    imagePosition: e.target.value,
                                  })
                                }
                                className="h-9 w-full rounded-xl border border-zinc-300 bg-white px-2.5 text-xs font-medium outline-none"
                              >
                                <option value="50% 0%">Top Focus (50% 0%)</option>
                                <option value="50% 20%">Portrait Top (50% 20%)</option>
                                <option value="50% 50%">Center (50% 50%)</option>
                                <option value="50% 80%">Bottom Focus (50% 80%)</option>
                              </select>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Navigation Menu Order & Labels */}
      <div className="space-y-3 rounded-3xl border border-zinc-200 bg-white p-6">
        <h3 className="text-sm font-bold uppercase tracking-wider text-[#111111]">
          Navigation Menu Items (Drag to Reorder)
        </h3>
        <div className="space-y-2.5">
          {navigation.map((item, idx) => (
            <div
              key={item.id}
              draggable
              onDragStart={() => setDragNavIdx(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => dropNav(idx)}
              className="flex flex-wrap items-center gap-3 rounded-2xl border border-zinc-200 bg-[#F8F8FA] p-3"
            >
              <GripVertical className="h-4 w-4 cursor-grab text-zinc-400" />
              <input
                type="text"
                value={item.label}
                onChange={(e) => {
                  const next = [...navigation];
                  next[idx] = { ...item, label: e.target.value };
                  updateNav(next);
                }}
                className="h-9 w-36 rounded-xl border border-zinc-300 bg-white px-3 text-xs font-semibold outline-none focus:border-[#8B5CF6]"
              />
              <input
                type="text"
                value={item.href}
                onChange={(e) => {
                  const next = [...navigation];
                  next[idx] = { ...item, href: e.target.value };
                  updateNav(next);
                }}
                className="h-9 flex-1 rounded-xl border border-zinc-300 bg-white px-3 font-mono text-xs outline-none focus:border-[#8B5CF6]"
              />
              <button
                type="button"
                onClick={() => {
                  const next = [...navigation];
                  next[idx] = { ...item, enabled: !item.enabled };
                  updateNav(next);
                }}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  item.enabled
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-zinc-200 text-zinc-600"
                }`}
              >
                {item.enabled ? "Shown" : "Hidden"}
              </button>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => moveNav(idx, -1)}
                  disabled={idx === 0}
                  className="rounded-lg border border-zinc-300 bg-white p-1.5 text-zinc-700 disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveNav(idx, 1)}
                  disabled={idx === navigation.length - 1}
                  className="rounded-lg border border-zinc-300 bg-white p-1.5 text-zinc-700 disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <button
          type="button"
          disabled={saving}
          onClick={() => onAction("save_draft")}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-zinc-300 bg-white px-5 text-xs font-semibold text-[#111111]"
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
          Publish Layout
        </button>
      </div>
    </div>
  );
}
