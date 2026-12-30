import { getSkillBand } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function SkillBadge({
  category,
  score,
  className,
}: {
  category?: string;
  score?: number | null;
  className?: string;
}) {
  if (score === null || score === undefined || category === "Unassessed") {
    return (
      <span
        className={cn(
          "inline-flex items-center whitespace-nowrap shrink-0 rounded-full border border-slate-700 bg-slate-800/70 px-2.5 py-0.5 text-xs font-medium text-slate-400",
          className
        )}
      >
        Unassessed
      </span>
    );
  }
  const band = getSkillBand(score);
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        band.bgClass,
        band.textClass,
        band.borderClass,
        className
      )}
    >
      {category || band.label}
    </span>
  );
}
