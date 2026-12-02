"use client";

import { RotateCcw } from "lucide-react";

const QUICK_SWATCHES = [
  { label: "Soft Ice Grey", hex: "#F5F6F7" },
  { label: "Ash Grey", hex: "#222226" },
  { label: "Soft Charcoal", hex: "#16161A" },
  { label: "Deep Black", hex: "#080808" },
] as const;

interface SectionColorPickerProps {
  sectionKey: string;
  value?: string;
  onChange: (nextColor: string) => void;
  compact?: boolean;
}

/**
 * Reusable per-section background color picker with native swatch input,
 * editable hex text field, quick ash/black presets, and Auto reset.
 */
export function SectionColorPicker({
  sectionKey,
  value = "",
  onChange,
  compact = false,
}: SectionColorPickerProps) {
  const trimmed = value.trim();
  const isHex = /^#[0-9A-Fa-f]{6}$/.test(trimmed);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        type="color"
        aria-label={`${sectionKey} background color picker`}
        value={isHex ? trimmed : "#222226"}
        onChange={(e) => onChange(e.target.value.toUpperCase())}
        className={`${compact ? "h-8 w-10" : "h-10 w-12"} cursor-pointer rounded-xl border border-zinc-300 bg-white p-0.5`}
      />
      <input
        type="text"
        aria-label={`${sectionKey} background hex`}
        value={value}
        onChange={(e) => onChange(e.target.value.toUpperCase())}
        placeholder="Auto / Preset"
        maxLength={7}
        className={`${compact ? "h-8 w-24 text-[11px]" : "h-10 w-28 text-xs"} rounded-xl border border-zinc-300 bg-white px-2.5 font-mono uppercase outline-none focus:border-[#8B5CF6]`}
      />
      <div className="flex items-center gap-1">
        {QUICK_SWATCHES.map((swatch) => {
          const active = trimmed.toUpperCase() === swatch.hex;
          return (
            <button
              key={swatch.hex}
              type="button"
              title={`${swatch.label} (${swatch.hex})`}
              aria-label={`Set ${sectionKey} background to ${swatch.label}`}
              onClick={() => onChange(swatch.hex)}
              style={{ backgroundColor: swatch.hex }}
              className={`h-6 w-6 rounded-full border transition-transform hover:scale-110 ${
                active
                  ? "border-[#8B5CF6] ring-2 ring-[#8B5CF6]/40"
                  : "border-zinc-300"
              }`}
            />
          );
        })}
      </div>
      {trimmed && (
        <button
          type="button"
          onClick={() => onChange("")}
          title="Reset to surface style preset"
          aria-label={`Reset ${sectionKey} background to preset`}
          className="inline-flex h-7 items-center gap-1 rounded-lg border border-zinc-300 bg-white px-2 text-[11px] font-medium text-zinc-600 hover:border-zinc-400 hover:text-[#111111]"
        >
          <RotateCcw className="h-3 w-3" />
          Auto
        </button>
      )}
    </div>
  );
}
