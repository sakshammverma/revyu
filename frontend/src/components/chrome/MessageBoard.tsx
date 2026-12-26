import type { ReactNode } from "react";

import { Logo } from "@/components/ui/Logo";

/** A full-screen page for a single message: not found, something broke. */
export function MessageBoard({ title, children, role }: { title: ReactNode; children: ReactNode; role?: "alert" }) {
  return (
    <main className="mint-surface flex min-h-screen flex-col overflow-hidden">
      <div className="px-5 pt-6 text-accent sm:px-10">
        <Logo className="font-display text-2xl" markClassName="w-7 h-7" />
      </div>
      <div role={role} className="flex flex-1 flex-col justify-center px-5 py-12 sm:px-10">
        <h1 className="heading-h1 max-w-[16ch]">{title}</h1>
        {children}
      </div>
    </main>
  );
}
