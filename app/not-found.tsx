import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { GalaxyBackground } from "@/components/GalaxyBackground";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#080808] px-4 text-center text-white">
      <GalaxyBackground />
      <div className="glass-card relative z-10 max-w-md rounded-3xl p-8">
        <span className="rounded-full border border-white/20 bg-white/10 px-4 py-1 font-mono text-xs font-semibold text-zinc-200">
          404 · Page Not Found
        </span>
        <h1 className="font-editorial mt-6 text-3xl font-extrabold tracking-tight sm:text-4xl">
          This page doesn&apos;t exist
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-zinc-400">
          The route you requested could not be found or may have been moved.
        </p>
        <Link
          href="/"
          className="silver-glow-btn mt-8 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-bold text-[#080808] transition-all hover:bg-zinc-200"
        >
          <ArrowLeft className="h-4 w-4" />
          Return to Homepage
        </Link>
      </div>
    </div>
  );
}
