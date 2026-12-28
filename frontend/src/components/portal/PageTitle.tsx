import type { ReactNode } from "react";

export function PageTitle({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="poster text-[2.5rem]! sm:text-[3.4rem]! text-ink">{title}</h1>
        {sub && <p className="mt-2 text-lg leading-snug text-text-2">{sub}</p>}
      </div>
      {action}
    </div>
  );
}
