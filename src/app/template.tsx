"use client";
import { motion } from "framer-motion";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { pageSheet } from "@/lib/motion";

/** Page transition: the new page slides in like a sheet of paper laid on top. */
export default function Template({ children }: { children: React.ReactNode }) {
  const level = useAnimationLevel();
  const v = pageSheet(level);
  return (
    <motion.div initial={v.initial} animate={v.animate}>
      {children}
    </motion.div>
  );
}
