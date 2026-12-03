"use client";

import { Eye, Globe, Loader2, Save, Send } from "lucide-react";
import { FileUploadField } from "@/components/admin/FileUploadField";
import type { SiteConfigPayload } from "@/types/portfolio";

interface SeoManagerProps {
  config: SiteConfigPayload;
  saving: boolean;
  onChange: (next: SiteConfigPayload) => void;
  onAction: (action: "save_draft" | "publish") => Promise<void>;
  onOpenPreview: () => void;
}

export function SeoManager({
  config,
  saving,
  onChange,
  onAction,
  onOpenPreview,
}: SeoManagerProps) {
  const { seo } = config;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#111111]">SEO &amp; Branding Manager</h2>
          <p className="text-sm text-zinc-500">
            Optimize search engine metadata, keywords, OpenGraph sharing cards, brand logo, and favicon.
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
            Publish SEO
          </button>
        </div>
      </div>

      {/* Live Search Engine Snippet Preview */}
      <div className="rounded-3xl border border-zinc-200 bg-white p-6">
        <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-500">
          <Globe className="h-3.5 w-3.5 text-[#8B5CF6]" />
          Search Engine Result Preview
        </p>
        <div className="rounded-2xl border border-zinc-200 bg-[#F8F8FA] p-4">
          <p className="truncate font-mono text-[11px] text-emerald-700">
            https://your-portfolio-domain.com
          </p>
          <p className="mt-1 truncate text-lg font-semibold text-[#1a0dab]">
            {seo.siteTitle || "Personal Career Portfolio"}
          </p>
          <p className="mt-1 line-clamp-2 text-xs text-zinc-600">
            {seo.siteDescription || "Portfolio description appears here."}
          </p>
        </div>
      </div>

      <div className="space-y-4 rounded-3xl border border-zinc-200 bg-white p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <div className="mb-1.5 flex items-center justify-between">
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700">
                SEO Site Title
              </label>
              <span className="font-mono text-[11px] text-zinc-500">
                {seo.siteTitle.length} / 120 chars
              </span>
            </div>
            <input
              type="text"
              maxLength={120}
              value={seo.siteTitle}
              onChange={(e) =>
                onChange({ ...config, seo: { ...seo, siteTitle: e.target.value } })
              }
              className="h-11 w-full rounded-xl border border-zinc-300 px-3.5 text-sm outline-none focus:border-[#8B5CF6]"
            />
          </div>

          <div className="sm:col-span-2">
            <div className="mb-1.5 flex items-center justify-between">
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700">
                SEO Meta Description
              </label>
              <span className="font-mono text-[11px] text-zinc-500">
                {seo.siteDescription.length} / 320 chars
              </span>
            </div>
            <textarea
              rows={3}
              maxLength={320}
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

          <div className="sm:col-span-2">
            <FileUploadField
              label="OpenGraph Social Share Image (1200×630 recommended)"
              folder="branding"
              accept="image/png,image/jpeg,image/webp,image/avif"
              value={seo.ogImageUrl}
              onChangeUrl={(url) =>
                onChange({ ...config, seo: { ...seo, ogImageUrl: url } })
              }
              onUploaded={({ url }) =>
                onChange({ ...config, seo: { ...seo, ogImageUrl: url } })
              }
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
          Publish SEO
        </button>
      </div>
    </div>
  );
}
