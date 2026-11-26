export default function Loading() {
  return (
    <main className="grid min-h-[100svh] place-items-center bg-[#050505] px-6">
      <div className="flex flex-col items-center gap-5">
        <div className="font-display text-3xl uppercase tracking-tighter text-white/90">
          Kill No Kalorie
        </div>
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/15 border-t-white/80" />
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/40">
          Three Cities. One Journey.
        </p>
      </div>
    </main>
  );
}
