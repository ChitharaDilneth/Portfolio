"use client";

import { AlertCircle, ArrowLeft, Loader2, Lock } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import { Suspense, useEffect, useState } from "react";

function getSafeCallbackUrl(raw: string | null): string {
  if (!raw) return "/admin";
  if (raw.startsWith("/admin") && !raw.startsWith("/admin/login")) {
    return raw;
  }
  return "/admin";
}

function AdminLoginForm() {
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();

  const targetUrl = getSafeCallbackUrl(searchParams.get("callbackUrl"));
  const urlError = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    urlError === "CredentialsSignin" ? "Invalid email or password." : null
  );

  // If already authenticated as an admin, navigate directly to the dashboard
  useEffect(() => {
    if (status === "authenticated" && session?.user?.role) {
      window.location.replace(targetUrl);
    }
  }, [status, session, targetUrl]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        callbackUrl: targetUrl,
        redirect: false,
      });

      if (!result || !result.ok || result.error) {
        const message =
          result?.error === "CredentialsSignin"
            ? "Invalid email or password."
            : result?.error || "Invalid email or password.";
        setError(message);
        setLoading(false);
        return;
      }

      // Full navigation guarantees fresh HttpOnly session cookie delivery and avoids
      // stale App Router prefetch redirects or router.push/router.refresh races.
      window.location.assign(targetUrl);
    } catch {
      setError("Authentication request failed. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#111111] px-4 text-white">
      <div className="w-full max-w-md rounded-3xl border border-[#292929] bg-[#18181B] p-8 shadow-2xl">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 transition-colors hover:text-[#C4B5FD]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Portfolio
        </Link>

        <div className="mt-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#8B5CF6]/20 text-[#C4B5FD]">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Admin Sign In</h1>
            <p className="text-xs text-zinc-400">
              Protected portfolio management console
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-300"
            >
              Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              className="h-12 w-full rounded-xl border border-[#292929] bg-[#111111] px-4 text-sm text-white outline-none transition-colors focus:border-[#8B5CF6]"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-300"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="h-12 w-full rounded-xl border border-[#292929] bg-[#111111] px-4 text-sm text-white outline-none transition-colors focus:border-[#8B5CF6]"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#8B5CF6] text-sm font-semibold text-white transition-colors hover:bg-[#7C3AED] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing In...
              </>
            ) : (
              "Sign In to Dashboard"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#111111] text-zinc-400">
          <Loader2 className="h-6 w-6 animate-spin text-[#8B5CF6]" />
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
