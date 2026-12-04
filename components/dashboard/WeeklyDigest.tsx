"use client";

import { useMemo } from "react";
import {
  BarChart3,
  CheckCircle2,
  FileText,
  PlusCircle,
  TrendingUp,
} from "lucide-react";
import type { Note, Task } from "@/lib/dashboard/types";

const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export function WeeklyDigest({
  tasks,
  notes,
}: {
  tasks: Task[];
  notes: Note[];
}) {
  const stats = useMemo(() => {
    const now = Date.now();
    const weekStart = now - ONE_WEEK_MS;

    const completedThisWeek = tasks.filter(
      (t) => t.completedAt && t.completedAt >= weekStart
    ).length;

    const addedThisWeek = tasks.filter(
      (t) => t.createdAt && t.createdAt >= weekStart
    ).length;

    const overdue = tasks.filter((t) => {
      if (t.done || !t.dueDate) return false;
      return new Date(`${t.dueDate}T23:59:59`).getTime() < now;
    }).length;

    const notesThisWeek = notes.filter((n) => {
      const t = new Date(n.updatedAt).getTime();
      return t >= weekStart;
    }).length;

    return {
      completedThisWeek,
      addedThisWeek,
      overdue,
      notesThisWeek,
    };
  }, [tasks, notes]);

  return (
    <div className="rounded-2xl border border-[var(--deep-blue)]/10 bg-white p-5 sm:p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-[var(--deep-blue)]">
          <BarChart3 size={18} className="text-[var(--teal)]" />
          Your week so far
        </h3>
        <p className="text-xs text-[var(--muted)]">
          What you've done in the last 7 days
        </p>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <DigestStat
          icon={<CheckCircle2 size={14} />}
          label="Completed"
          value={stats.completedThisWeek}
          accent="teal"
        />
        <DigestStat
          icon={<PlusCircle size={14} />}
          label="Added"
          value={stats.addedThisWeek}
          accent="blue"
        />
        <DigestStat
          icon={<TrendingUp size={14} />}
          label="Overdue"
          value={stats.overdue}
          accent={stats.overdue > 0 ? "red" : "neutral"}
        />
        <DigestStat
          icon={<FileText size={14} />}
          label="Notes"
          value={stats.notesThisWeek}
          accent="neutral"
        />
      </div>
    </div>
  );
}

function DigestStat({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  accent: "teal" | "blue" | "red" | "neutral";
}) {
  const accentClass =
    accent === "teal"
      ? "bg-[var(--teal)]/10 text-[var(--teal)]"
      : accent === "blue"
        ? "bg-[var(--deep-blue)]/10 text-[var(--deep-blue)]"
        : accent === "red"
          ? "bg-red-50 text-red-600"
          : "bg-[var(--deep-blue)]/5 text-[var(--muted)]";

  return (
    <div className={`rounded-xl border border-[var(--deep-blue)]/5 px-3 py-3 ${accentClass}`}>
      <span className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider">
        {icon}
        {label}
      </span>
      <p className="mt-1.5 text-2xl font-semibold">{value}</p>
    </div>
  );
}