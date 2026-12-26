"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { Modal } from "@/components/ui/Modal";
import { useUI } from "@/store/ui";
import { ALL_NAV, isActive } from "@/lib/nav";
import { BG } from "@/lib/theme/colors";

export function MoreSheet() {
  const open = useUI((s) => s.moreOpen);
  const setOpen = useUI((s) => s.setMoreOpen);
  const pathname = usePathname();
  return (
    <Modal open={open} onClose={() => setOpen(false)} variant="sheet" title="Everything">
      <div className="grid grid-cols-3 gap-3 pb-4">
        {ALL_NAV.map((n) => {
          const Icon = n.icon;
          const active = isActive(pathname, n.href);
          return (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setOpen(false)}
              className={clsx("flex flex-col items-center gap-2 rounded-2xl border-2 border-line p-3 text-center text-xs font-bold shadow-hard-sm", active ? clsx(BG[n.color], "on-pastel") : "bg-paper")}
            >
              <span className={clsx("flex h-10 w-10 items-center justify-center rounded-full border-2 border-line", BG[n.color], "on-pastel")}>
                <Icon size={18} strokeWidth={2.25} />
              </span>
              {n.label}
            </Link>
          );
        })}
      </div>
    </Modal>
  );
}
