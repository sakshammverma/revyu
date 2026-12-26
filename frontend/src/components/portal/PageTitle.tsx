import type { ReactNode } from "react";

export function PageTitle({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="font-display text-3xl sm:text-4xl leading-tight text-ink">{title}</h1>
        {sub && <p className="mt-1 text-text-2">{sub}</p>}
      </div>
      {action}
    </div>
  );
}
