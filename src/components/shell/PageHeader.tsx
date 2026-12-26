import type { ReactNode } from "react";

/** Top bar inside the content area: title + subtitle left, controls right. */
export function PageHeader({ title, subtitle, children }: { title: ReactNode; subtitle?: ReactNode; children?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-col gap-4 md:mb-8 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <h1 className="font-display text-title font-extrabold">{title}</h1>
        {subtitle && <p className="mt-2 max-w-xl text-base text-muted md:text-lg">{subtitle}</p>}
      </div>
      {children && <div className="no-print flex flex-wrap items-center gap-2">{children}</div>}
    </header>
  );
}
