export default function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#09090B] px-4 text-zinc-400">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-[#8B5CF6]" />
        <p className="text-xs font-medium tracking-wider uppercase text-zinc-500">
          Loading portfolio...
        </p>
      </div>
    </div>
  );
}
