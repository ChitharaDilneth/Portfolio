import type { SiteConfigPayload } from "@/types/portfolio";

export interface ConfigDiffEntry {
  area: string;
  key: string;
  before: string;
  after: string;
}

/** Computes concise high-level changed field names between two SiteConfig snapshots. */
export function computeChangedFields(
  prev: SiteConfigPayload,
  next: SiteConfigPayload
): string[] {
  const changed: string[] = [];

  if (JSON.stringify(prev.appearance) !== JSON.stringify(next.appearance)) {
    changed.push("Appearance");
  }
  if (JSON.stringify(prev.sections) !== JSON.stringify(next.sections)) {
    changed.push("Page Builder / Sections");
  }
  if (JSON.stringify(prev.navigation) !== JSON.stringify(next.navigation)) {
    changed.push("Navigation Menu");
  }
  if (JSON.stringify(prev.seo) !== JSON.stringify(next.seo)) {
    changed.push("SEO & Branding");
  }
  if (JSON.stringify(prev.footer) !== JSON.stringify(next.footer)) {
    changed.push("Footer");
  }
  if (JSON.stringify(prev.visibility) !== JSON.stringify(next.visibility)) {
    changed.push("Visibility & Maintenance");
  }

  return changed.length > 0 ? changed : ["Configuration Verified"];
}

function summarizeVal(v: unknown): string {
  if (v === undefined || v === null || v === "") return "(empty)";
  if (typeof v === "boolean") return v ? "Enabled" : "Disabled";
  if (typeof v === "string" || typeof v === "number") return String(v);
  if (Array.isArray(v)) return `${v.length} items`;
  return JSON.stringify(v);
}

/** Produces granular human-readable key-level differences for Version Comparison UI. */
export function computeDetailedDiff(
  prev: SiteConfigPayload,
  next: SiteConfigPayload
): ConfigDiffEntry[] {
  const entries: ConfigDiffEntry[] = [];

  const diffObjects = (
    area: string,
    a: Record<string, unknown>,
    b: Record<string, unknown>
  ) => {
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const key of keys) {
      if (JSON.stringify(a[key]) !== JSON.stringify(b[key])) {
        entries.push({
          area,
          key,
          before: summarizeVal(a[key]),
          after: summarizeVal(b[key]),
        });
      }
    }
  };

  diffObjects(
    "Appearance",
    (prev.appearance || {}) as unknown as Record<string, unknown>,
    (next.appearance || {}) as unknown as Record<string, unknown>
  );
  diffObjects(
    "SEO",
    (prev.seo || {}) as unknown as Record<string, unknown>,
    (next.seo || {}) as unknown as Record<string, unknown>
  );
  diffObjects(
    "Footer",
    (prev.footer || {}) as unknown as Record<string, unknown>,
    (next.footer || {}) as unknown as Record<string, unknown>
  );
  diffObjects(
    "Visibility",
    (prev.visibility || {}) as unknown as Record<string, unknown>,
    (next.visibility || {}) as unknown as Record<string, unknown>
  );

  for (const nextSec of next.sections || []) {
    const prevSec = (prev.sections || []).find((s) => s.key === nextSec.key);
    if (!prevSec || JSON.stringify(prevSec) !== JSON.stringify(nextSec)) {
      diffObjects(
        `Section: ${nextSec.key}`,
        (prevSec || {}) as unknown as Record<string, unknown>,
        nextSec as unknown as Record<string, unknown>
      );
    }
  }

  if (JSON.stringify(prev.navigation) !== JSON.stringify(next.navigation)) {
    entries.push({
      area: "Navigation",
      key: "Menu Items / Order",
      before: (prev.navigation || []).map((n) => `${n.label}${n.enabled ? "" : " (hidden)"}`).join(" · "),
      after: (next.navigation || []).map((n) => `${n.label}${n.enabled ? "" : " (hidden)"}`).join(" · "),
    });
  }

  return entries;
}
