import type { CSSProperties } from "react";

interface ProgressBarProps {
  value: number;
}

export default function ProgressBar({ value }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
      <div
        data-testid="progress-bar-fill"
        className="animate-progress-fill h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-600"
        style={{ "--progress-value": `${clamped}%` } as CSSProperties}
      />
    </div>
  );
}
