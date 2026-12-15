"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import type { DashboardRole } from "./dashboard-shell";

export function DashboardCard({
  role,
  title,
  description,
}: {
  role: DashboardRole;
  title: string;
  description: string;
}) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.li whileHover={reducedMotion ? undefined : { y: -3 }}>
      <Link
        href={`/dashboard/${role}`}
        className="block h-full rounded-2xl border border-emerald-900/10 bg-white p-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-800"
      >
        <span className="block font-semibold">{title}</span>
        <span className="mt-2 block text-sm text-slate-700">{description}</span>
      </Link>
    </motion.li>
  );
}
