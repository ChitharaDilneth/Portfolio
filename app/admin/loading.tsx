export default function AdminLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 text-zinc-500">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-300 border-t-[#8B5CF6]" />
        <p className="text-xs font-semibold tracking-wider uppercase text-zinc-500">
          Loading Admin CMS...
        </p>
      </div>
    </div>
  );
}
