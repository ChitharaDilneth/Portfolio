"use client";

import { Eye, Globe, Loader2, Save, Send } from "lucide-react";
import { FileUploadField } from "@/components/admin/FileUploadField";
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
  const { seo, footer, visibility } = config;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#111111]">Website Settings</h2>
          <p className="text-sm text-zinc-500">
            Configure SEO metadata, logo &amp; favicon, footer content, and maintenance mode.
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

      {/* SEO Metadata */}
      <div className="space-y-4 rounded-3xl border border-zinc-200 bg-white p-6">
        <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-600">
          <Globe className="h-4 w-4 text-[#8B5CF6]" />
          SEO &amp; Branding
        </h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
              SEO Site Title
            </label>
            <input
              type="text"
              value={seo.siteTitle}
              onChange={(e) =>
                onChange({ ...config, seo: { ...seo, siteTitle: e.target.value } })
              }
              className="h-11 w-full rounded-xl border border-zinc-300 px-3.5 text-sm outline-none focus:border-[#8B5CF6]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
              SEO Meta Description
            </label>
            <textarea
              rows={3}
              value={seo.siteDescription}
              onChange={(e) =>
                onChange({
                  ...config,
                  seo: { ...seo, siteDescription: e.target.value },
                })
              }
              className="w-full rounded-xl border border-zinc-300 p-3.5 text-sm outline-none focus:border-[#8B5CF6]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
              SEO Keywords (comma-separated)
            </label>
            <input
              type="text"
              value={seo.keywords.join(", ")}
              onChange={(e) =>
                onChange({
                  ...config,
                  seo: {
                    ...seo,
                    keywords: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  },
                })
              }
              className="h-11 w-full rounded-xl border border-zinc-300 px-3.5 text-sm outline-none focus:border-[#8B5CF6]"
            />
          </div>

          <FileUploadField
            label="Brand Logo Image (Optional)"
            folder="branding"
            accept="image/png,image/jpeg,image/webp,image/avif"
            value={seo.logoUrl}
            onChangeUrl={(url) =>
              onChange({ ...config, seo: { ...seo, logoUrl: url } })
            }
            onUploaded={({ url }) =>
              onChange({ ...config, seo: { ...seo, logoUrl: url } })
            }
          />

          <FileUploadField
            label="Favicon (.ico / .png)"
            folder="branding"
            accept="image/x-icon,image/vnd.microsoft.icon,image/png,image/webp"
            value={seo.faviconUrl}
            onChangeUrl={(url) =>
              onChange({ ...config, seo: { ...seo, faviconUrl: url } })
            }
            onUploaded={({ url }) =>
              onChange({ ...config, seo: { ...seo, faviconUrl: url } })
            }
          />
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
