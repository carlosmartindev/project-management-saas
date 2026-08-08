import type { ReactNode } from "react";
import { Lock } from "lucide-react";

interface LockedButtonProps {
  children: ReactNode;
  onUpgradeClick: () => void;
  className?: string;
  testId?: string;
}

export default function LockedButton({
  children,
  onUpgradeClick,
  className = "",
  testId,
}: LockedButtonProps) {
  return (
    <div className="group relative inline-block">
      <button
        type="button"
        onClick={onUpgradeClick}
        data-testid={testId}
        data-locked="true"
        className={`inline-flex items-center gap-1.5 rounded-lg bg-slate-200 px-4 py-2 text-sm font-medium text-slate-400 opacity-80 transition hover:opacity-100 ${className}`}
      >
        <Lock className="h-3.5 w-3.5" />
        {children}
        <span className="ml-1 rounded-full bg-brand-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-600">
          Pro
        </span>
      </button>
      <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100">
        Requiere plan Pro — clic para actualizar
      </span>
    </div>
  );
}
