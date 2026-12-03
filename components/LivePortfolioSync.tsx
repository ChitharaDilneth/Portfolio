"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

interface LivePortfolioSyncProps {
  initialSyncToken?: string;
  intervalMs?: number;
}

/**
 * Lightweight, Vercel-compatible polling & focus-revalidation sync component.
 * Checks `/api/sync-version` when the tab regains focus or periodically while visible
 * and triggers `router.refresh()` whenever CMS data changes in MongoDB.
 */
export function LivePortfolioSync({
  initialSyncToken,
  intervalMs = 20_000,
}: LivePortfolioSyncProps) {
  const router = useRouter();
  const tokenRef = useRef<string | undefined>(initialSyncToken);
  const checkingRef = useRef(false);

  useEffect(() => {
    tokenRef.current = initialSyncToken;
  }, [initialSyncToken]);

  useEffect(() => {
    let mounted = true;

    async function checkForUpdates() {
      if (!mounted || checkingRef.current) return;
      if (typeof document !== "undefined" && document.visibilityState !== "visible") {
        return;
      }

      checkingRef.current = true;
      try {
        const res = await fetch("/api/sync-version", { cache: "no-store" });
        if (!res.ok) return;
        const json = await res.json();
        const latestToken = json?.data?.syncToken as string | undefined;
        if (!latestToken || latestToken === "unconfigured") return;

        if (!tokenRef.current) {
          tokenRef.current = latestToken;
          return;
        }

        if (tokenRef.current !== latestToken) {
          tokenRef.current = latestToken;
          router.refresh();
        }
      } catch {
        // Ignore transient network errors during background sync checks
      } finally {
        checkingRef.current = false;
      }
    }

    const onFocusOrVisible = () => {
      if (document.visibilityState === "visible") {
        void checkForUpdates();
      }
    };

    window.addEventListener("focus", onFocusOrVisible);
    document.addEventListener("visibilitychange", onFocusOrVisible);
    const timer = window.setInterval(checkForUpdates, intervalMs);

    return () => {
      mounted = false;
      window.removeEventListener("focus", onFocusOrVisible);
      document.removeEventListener("visibilitychange", onFocusOrVisible);
      window.clearInterval(timer);
    };
  }, [intervalMs, router]);

  return null;
}
