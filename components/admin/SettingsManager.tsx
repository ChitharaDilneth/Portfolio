"use client";

import { Eye, Loader2, Save, Send } from "lucide-react";
import type { SiteConfigPayload } from "@/types/portfolio";

interface SettingsManagerProps {
  config: SiteConfigPayload;
  saving: boolean;
  onChange: (next: SiteConfigPayload) => void;
  onAction: (action: "save_draft" | "publish") => Promise<void>;
  onOpenPreview: () => void;
}

export function SettingsManager({
  config,
  saving,
  onChange,
  onAction,
  onOpenPreview,
}: SettingsManagerProps) {
  const { footer, visibility } = config;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#111111]">Site Settings</h2>
          <p className="text-sm text-zinc-500">
            Configure footer content, public site visibility, and maintenance mode (SEO &amp; Branding have their dedicated SEO Manager tab).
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
            Publish Settings
          </button>
        </div>
      </div>

      {/* Footer Content */}
      <div className="space-y-4 rounded-3xl border border-zinc-200 bg-white p-6">
        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-600">
          Footer Configuration
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
              Footer Tagline (leaves blank to use Hero short bio)
            </label>
            <input
              type="text"
              value={footer.tagline}
              onChange={(e) =>
                onChange({ ...config, footer: { ...footer, tagline: e.target.value } })
              }
              className="h-11 w-full rounded-xl border border-zinc-300 px-3.5 text-sm outline-none focus:border-[#8B5CF6]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
              Copyright Name Override
            </label>
            <input
              type="text"
              value={footer.copyrightName}
              onChange={(e) =>
                onChange({
                  ...config,
                  footer: { ...footer, copyrightName: e.target.value },
                })
              }
              className="h-11 w-full rounded-xl border border-zinc-300 px-3.5 text-sm outline-none focus:border-[#8B5CF6]"
            />
          </div>
          <div className="flex flex-col justify-center gap-2 pt-2">
            <label className="flex items-center gap-2 text-sm font-medium text-[#111111]">
              <input
                type="checkbox"
                checked={footer.showAdminLink}
                onChange={(e) =>
                  onChange({
                    ...config,
                    footer: { ...footer, showAdminLink: e.target.checked },
                  })
                }
                className="h-4 w-4 accent-[#8B5CF6]"
              />
              Show Admin Dashboard link in footer
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-[#111111]">
              <input
                type="checkbox"
                checked={footer.showBackToTop}
                onChange={(e) =>
                  onChange({
                    ...config,
                    footer: { ...footer, showBackToTop: e.target.checked },
                  })
                }
                className="h-4 w-4 accent-[#8B5CF6]"
              />
              Show Back to Top button
            </label>
          </div>
        </div>
      </div>

      {/* Visibility & Maintenance Mode */}
      <div className="space-y-4 rounded-3xl border border-zinc-200 bg-white p-6">
        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-600">
          Visibility &amp; Maintenance Mode
        </h3>
        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2.5 text-sm font-semibold text-[#111111]">
            <input
              type="checkbox"
              checked={visibility.siteVisible}
              onChange={(e) =>
                onChange({
                  ...config,
                  visibility: { ...visibility, siteVisible: e.target.checked },
                })
              }
              className="h-4 w-4 accent-[#8B5CF6]"
            />
            Public Website Enabled
          </label>
          <label className="flex items-center gap-2.5 text-sm font-semibold text-[#111111]">
            <input
              type="checkbox"
              checked={visibility.maintenanceMode}
              onChange={(e) =>
                onChange({
                  ...config,
                  visibility: { ...visibility, maintenanceMode: e.target.checked },
                })
              }
              className="h-4 w-4 accent-[#8B5CF6]"
            />
            Maintenance Mode Active
          </label>
        </div>

        <div className="grid gap-4 pt-2 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
              Maintenance Title
            </label>
            <input
              type="text"
              value={visibility.maintenanceTitle}
              onChange={(e) =>
                onChange({
                  ...config,
                  visibility: { ...visibility, maintenanceTitle: e.target.value },
                })
              }
              className="h-11 w-full rounded-xl border border-zinc-300 px-3.5 text-sm outline-none focus:border-[#8B5CF6]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
              Maintenance Message
            </label>
            <input
              type="text"
              value={visibility.maintenanceMessage}
              onChange={(e) =>
                onChange({
                  ...config,
                  visibility: { ...visibility, maintenanceMessage: e.target.value },
                })
              }
              className="h-11 w-full rounded-xl border border-zinc-300 px-3.5 text-sm outline-none focus:border-[#8B5CF6]"
            />
          </div>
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
          Publish Settings
        </button>
      </div>
    </div>
  );
}
