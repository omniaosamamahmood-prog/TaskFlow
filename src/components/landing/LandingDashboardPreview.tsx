export function LandingDashboardPreview() {
  return (
    <div className="relative h-full min-h-0 overflow-hidden rounded-2xl border border-slate-200/60 bg-slate-950/95 shadow-[0_24px_80px_-32px_rgba(91,33,182,0.35)] ring-1 ring-violet-500/10">
      <div className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-violet-500/25 to-transparent" />
      <div className="relative h-full">
        <img
          src="https://res.cloudinary.com/dg9o5j2ti/image/upload/v1782563328/ChatGPT_Image_27_%D9%8A%D9%88%D9%86%D9%8A%D9%88_2026_03_30_18_%D9%85_e4n767.png"
          alt="TaskFlow dashboard preview"
          className="h-full w-full object-cover"
        />

        <div className="pointer-events-none absolute left-5 top-5 rounded-2xl border border-white/15 bg-white/10 p-4 shadow-xl backdrop-blur-xl">
          <p className="text-xs uppercase tracking-[0.24em] text-slate-900">Live team status</p>
          <p className="mt-2 text-sm font-semibold text-white">4 active boards</p>
          <p className="text-xs text-slate-900">Stay aligned with one place for every project.</p>
        </div>

        <div className="pointer-events-none absolute right-5 bottom-5 rounded-2xl border border-white/15 bg-slate-950/85 p-4 shadow-2xl backdrop-blur-xl">
          <p className="text-sm text-slate-300">Daily velocity</p>
          <p className="mt-2 text-2xl font-semibold text-white">128 tasks</p>
          <p className="text-xs text-slate-400">Completed this week</p>
        </div>
      </div>
    </div>
  );
}
