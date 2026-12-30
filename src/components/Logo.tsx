import { cn } from "@/lib/utils";

export function Logo({ className, showSubtitle = false }: { className?: string; showSubtitle?: boolean }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 shadow-lg shadow-indigo-950/60 ring-1 ring-white/15">
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 17c2.5-6 5.5-9 8-9s5.5 3 8 9" />
          <path d="M3 17h18" />
          <circle cx="12" cy="8" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span className="text-base font-semibold tracking-tight text-white">
          Skill<span className="text-indigo-400">Bridge</span>
        </span>
        {showSubtitle && (
          <span className="mt-1 text-[10px] font-medium uppercase tracking-wider text-slate-400">
            Learning Gap Intelligence
          </span>
        )}
      </div>
    </div>
  );
}
