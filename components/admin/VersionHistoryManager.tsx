"use client";

import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  GitCompare,
  History,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/admin/AdminModal";
import { computeDetailedDiff } from "@/lib/config-diff";
import type { SiteConfigPayload, SiteVersionDTO } from "@/types/portfolio";

interface VersionHistoryManagerProps {
  currentLiveConfig: SiteConfigPayload;
  onRestoredToDraft: (nextDraft: SiteConfigPayload, versionNumber: number) => void;
  onPreviewVersion: (versionId: string) => void;
}

export function VersionHistoryManager({
  currentLiveConfig,
  onRestoredToDraft,
  onPreviewVersion,
}: VersionHistoryManagerProps) {
  const [versions, setVersions] = useState<SiteVersionDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [restoring, setRestoring] = useState(false);
  const [restoreTarget, setRestoreTarget] = useState<SiteVersionDTO | null>(null);
  const [compareSourceId, setCompareSourceId] = useState<string>("live");
  const [compareTargetId, setCompareTargetId] = useState<string>("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/versions")
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!cancelled && ok && json.success) {
          const list = json.data as SiteVersionDTO[];
          setVersions(list);
          if (list.length > 0) {
            setCompareTargetId((prev) => prev || list[0]._id);
          }
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFeedback({ type: "error", text: "Failed to load version history." });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function confirmRestore() {
    if (!restoreTarget) return;
    setRestoring(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/versions/${restoreTarget._id}/restore`, {
        method: "POST",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({
          type: "error",
          text: json.error || "Failed to restore snapshot.",
        });
        return;
      }

      const restoredConfig = json.data.settings.draft as SiteConfigPayload;
      onRestoredToDraft(restoredConfig, restoreTarget.versionNumber);
      setRestoreTarget(null);
      setFeedback({
        type: "success",
        text: `Version v${restoreTarget.versionNumber} restored to Draft! Live site stays unchanged until you click Publish.`,
      });
    } catch {
      setFeedback({ type: "error", text: "Network error during restore." });
    } finally {
      setRestoring(false);
    }
  }

  const leftConfig =
    compareSourceId === "live"
      ? currentLiveConfig
      : versions.find((v) => v._id === compareSourceId)?.publishedConfig || currentLiveConfig;
  const rightVersion = versions.find((v) => v._id === compareTargetId);
  const diffRows = rightVersion
    ? computeDetailedDiff(rightVersion.publishedConfig, leftConfig)
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#111111]">Version History &amp; Snapshots</h2>
        <p className="text-sm text-zinc-500">
          Every live publish creates an immutable snapshot. Compare changes, preview older snapshots, or safely restore one to Draft before publishing.
        </p>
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

      {/* Version Snapshots List */}
      <div className="rounded-3xl border border-zinc-200 bg-white p-6">
        <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-600">
          <History className="h-4 w-4 text-[#8B5CF6]" />
          Saved Publish Snapshots ({versions.length})
        </h3>

        {loading ? (
          <div className="flex items-center justify-center py-12 text-sm text-zinc-500">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading snapshots...
          </div>
        ) : versions.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-500">
            No version snapshots yet. Publishing Appearance, Page Builder, or Site Settings automatically creates version snapshots here.
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {versions.map((ver, idx) => (
              <div
                key={ver._id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-[#F8F8FA] p-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-[#111111] px-2.5 py-0.5 font-mono text-xs font-bold text-white">
                      v{ver.versionNumber}
                    </span>
                    {idx === 0 && (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                        Latest Published
                      </span>
                    )}
                    <span className="text-sm font-bold text-[#111111]">
                      {ver.description}
                    </span>
                  </div>

                  <p className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                    <Clock className="h-3.5 w-3.5" />
                    {new Date(ver.createdAt).toLocaleString()} · by {ver.publishedByName} (
                    {ver.publishedByEmail})
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {ver.changedFields.map((field) => (
                      <span
                        key={field}
                        className="rounded-full bg-[#8B5CF6]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#6D28D9]"
                      >
                        {field}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onPreviewVersion(ver._id)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-3.5 text-xs font-semibold text-[#111111] hover:border-[#8B5CF6]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => setCompareTargetId(ver._id)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-3.5 text-xs font-semibold text-[#111111] hover:border-[#8B5CF6]"
                  >
                    <GitCompare className="h-3.5 w-3.5" />
                    Compare
                  </button>
                  <button
                    type="button"
                    onClick={() => setRestoreTarget(ver)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#111111] px-4 text-xs font-semibold text-white hover:bg-[#8B5CF6]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Restore to Draft
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Compare Versions Diff Panel */}
      {versions.length > 0 && (
        <div className="space-y-4 rounded-3xl border border-zinc-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-600">
              <GitCompare className="h-4 w-4 text-[#8B5CF6]" />
              Compare Version Changes
            </h3>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <select
                value={compareTargetId}
                onChange={(e) => setCompareTargetId(e.target.value)}
                aria-label="Base version to compare"
                className="h-9 rounded-xl border border-zinc-300 bg-white px-3 font-semibold outline-none"
              >
                {versions.map((v) => (
                  <option key={v._id} value={v._id}>
                    v{v.versionNumber} ({new Date(v.createdAt).toLocaleDateString()})
                  </option>
                ))}
              </select>
              <ArrowRight className="h-4 w-4 text-zinc-400" />
              <select
                value={compareSourceId}
                onChange={(e) => setCompareSourceId(e.target.value)}
                aria-label="Target version to compare against"
                className="h-9 rounded-xl border border-zinc-300 bg-white px-3 font-semibold outline-none"
              >
                <option value="live">Current Live Site</option>
                {versions.map((v) => (
                  <option key={v._id} value={v._id}>
                    v{v.versionNumber} ({new Date(v.createdAt).toLocaleDateString()})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {diffRows.length === 0 ? (
            <p className="rounded-2xl bg-zinc-50 p-4 text-xs text-zinc-500">
              No configuration differences between the two selected states.
            </p>
          ) : (
            <div className="max-h-72 overflow-y-auto rounded-2xl border border-zinc-200">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 border-b border-zinc-200 bg-zinc-50 font-bold uppercase text-zinc-600">
                  <tr>
                    <th className="px-4 py-2.5">Area</th>
                    <th className="px-4 py-2.5">Property</th>
                    <th className="px-4 py-2.5">Snapshot Value</th>
                    <th className="px-4 py-2.5">Target Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 font-mono text-[11px]">
                  {diffRows.map((row, idx) => (
                    <tr key={`${row.area}-${row.key}-${idx}`}>
                      <td className="px-4 py-2 font-sans font-semibold text-[#111111]">
                        {row.area}
                      </td>
                      <td className="px-4 py-2 text-zinc-600">{row.key}</td>
                      <td className="max-w-xs truncate px-4 py-2 text-red-700">
                        {row.before}
                      </td>
                      <td className="max-w-xs truncate px-4 py-2 text-emerald-700">
                        {row.after}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(restoreTarget)}
        title={`Restore Version v${restoreTarget?.versionNumber ?? ""} to Draft?`}
        description="This loads the selected snapshot into your unpublished Draft so you can preview it first. Your live portfolio website will not change until you explicitly publish."
        loading={restoring}
        onCancel={() => setRestoreTarget(null)}
        onConfirm={confirmRestore}
      />
    </div>
  );
}
