"use client";

interface PlanBadgeProps {
  isPro: boolean;
}

export function PlanBadge({ isPro }: PlanBadgeProps) {
  if (isPro) {
    return (
      <span className="relative inline-flex items-center overflow-hidden rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-amber-400 px-2 py-0.5 text-[11px] font-semibold text-white shadow-[0_0_10px_rgba(217,70,239,0.45)]">
        <span className="relative z-10">Pro</span>
        <span
          aria-hidden
          className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/50 to-transparent"
          style={{ animation: "badge-shimmer 2.5s ease-in-out infinite" }}
        />
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-full bg-foreground/8 px-2 py-0.5 text-[11px] font-medium text-muted">
      Free
    </span>
  );
}
