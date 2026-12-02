"use client";

import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  GripVertical,
  Loader2,
  Save,
  Send,
} from "lucide-react";
import { useState } from "react";
import { SectionColorPicker } from "@/components/admin/SectionColorPicker";
import type {
  NavItemConfig,
  SectionLayoutConfig,
  SiteConfigPayload,
} from "@/types/portfolio";

interface LayoutManagerProps {
  config: SiteConfigPayload;
  saving: boolean;
  onChange: (next: SiteConfigPayload) => void;
  onAction: (action: "save_draft" | "publish") => Promise<void>;
  onOpenPreview: () => void;
}

export function LayoutManager({
  config,
  saving,
  onChange,
  onAction,
  onOpenPreview,
}: LayoutManagerProps) {
  const [dragSectionIdx, setDragSectionIdx] = useState<number | null>(null);
  const [dragNavIdx, setDragNavIdx] = useState<number | null>(null);

  const sections = [...config.sections].sort((a, b) => a.order - b.order);
  const navigation = [...config.navigation].sort((a, b) => a.order - b.order);

  function updateSections(next: SectionLayoutConfig[]) {
    onChange({
      ...config,
      sections: next.map((s, idx) => ({ ...s, order: idx })),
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
            Website Layout &amp; Navigation
          </h2>
          <p className="text-sm text-zinc-500">
            Drag and drop to reorder homepage sections, toggle visibility, edit headings, and customize the navbar.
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
            Publish Layout
          </button>
        </div>
      </div>

      {/* Homepage Sections Drag & Drop */}
      <div className="space-y-3 rounded-3xl border border-zinc-200 bg-white p-6">
        <h3 className="text-sm font-bold uppercase tracking-wider text-[#111111]">
          Homepage Sections (Drag to Reorder)
        </h3>

        <div className="space-y-3">
          {sections.map((section, idx) => (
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
                    onClick={() => {
                      const next = [...sections];
                      next[idx] = { ...section, enabled: !section.enabled };
                      updateSections(next);
                    }}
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
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={section.styleVariant}
                    onChange={(e) => {
                      const next = [...sections];
                      next[idx] = {
                        ...section,
                        styleVariant: e.target.value as SectionLayoutConfig["styleVariant"],
                      };
                      updateSections(next);
                    }}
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
                </div>
              </div>

              {section.key !== "hero" && (
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    value={section.eyebrow}
                    onChange={(e) => {
                      const next = [...sections];
                      next[idx] = { ...section, eyebrow: e.target.value };
                      updateSections(next);
                    }}
                    placeholder="Section Eyebrow"
                    className="h-10 rounded-xl border border-zinc-300 bg-white px-3 text-xs outline-none focus:border-[#8B5CF6]"
                  />
                  <input
                    type="text"
                    value={section.heading}
                    onChange={(e) => {
                      const next = [...sections];
                      next[idx] = { ...section, heading: e.target.value };
                      updateSections(next);
                    }}
                    placeholder="Section Heading"
                    className="h-10 rounded-xl border border-zinc-300 bg-white px-3 text-xs outline-none focus:border-[#8B5CF6] sm:col-span-2"
                  />
                  <input
                    type="text"
                    value={section.description}
                    onChange={(e) => {
                      const next = [...sections];
                      next[idx] = { ...section, description: e.target.value };
                      updateSections(next);
                    }}
                    placeholder="Section Description"
                    className="h-10 rounded-xl border border-zinc-300 bg-white px-3 text-xs outline-none focus:border-[#8B5CF6] sm:col-span-3"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2 sm:col-span-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-600">
                      Custom Background Color
                    </span>
                    <SectionColorPicker
                      sectionKey={section.key}
                      value={section.backgroundColor ?? ""}
                      compact
                      onChange={(nextColor) => {
                        const next = [...sections];
                        next[idx] = { ...section, backgroundColor: nextColor };
                        updateSections(next);
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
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
