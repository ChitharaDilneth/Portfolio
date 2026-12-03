"use client";

import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function AdminError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const safeMessage =
    error instanceof Error &&
    (error.message.includes("Database") || error.message.includes("MongoDB"))
      ? "Admin CMS cannot reach MongoDB right now. Verify MONGODB_URI and Atlas network access, then retry."
      : "An unexpected error occurred in the Admin CMS.";

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 py-16 text-[#111111]">
      <div className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-red-200 bg-red-50 text-red-600">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-bold tracking-tight text-[#111111]">
          Admin CMS Error
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-zinc-600">
          {safeMessage}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => retry()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#111111] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800"
          >
            <RefreshCw className="h-4 w-4" />
            Retry
          </button>
          <Link
            href="/admin/login"
            className="inline-flex items-center rounded-xl border border-zinc-200 px-4 py-2.5 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-100"
          >
            Admin Login
          </Link>
        </div>
      </div>
    </div>
  );
}
