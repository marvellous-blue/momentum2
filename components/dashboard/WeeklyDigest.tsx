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

    // trend: compare with the week before
    const twoWeeksAgo = now - 2 * ONE_WEEK_MS;
    const completedLastWeek = tasks.filter(
      (t) =>
        t.completedAt &&
        t.completedAt >= twoWeeksAgo &&
        t.completedAt < weekStart
    ).length;

    const trend = completedThisWeek - completedLastWeek;

    return {
      completedThisWeek,
      addedThisWeek,
      overdue,
      notesThisWeek,
      trend,
    };
  }, [tasks, notes]);

  return (
    <div className="rounded-2xl border border-[var(--deep-blue)]/10 p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-lg font-semibold">
          <BarChart3 size={18} className="text-[var(--teal)]" />
          This week
        </h3>
        <span className="text-xs text-[var(--muted)]">Last 7 days</span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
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

      {stats.trend !== 0 && stats.completedThisWeek > 0 && (
        <p className="mt-4 flex items-center gap-1.5 text-xs text-[var(--muted)]">
          {stats.trend > 0 ? (
            <>
              <TrendingUp size={12} className="text-[var(--teal)]" />
              <span className="font-medium text-[var(--teal)]">
                +{stats.trend} more
              </span>{" "}
              completed than last week
            </>
          ) : (
            <>
              <TrendingUp
                size={12}
                className="rotate-180 text-amber-600"
              />
              <span className="font-medium text-amber-600">
                {Math.abs(stats.trend)} fewer
              </span>{" "}
              than last week
            </>
          )}
        </p>
      )}

      {stats.completedThisWeek === 0 &&
        stats.addedThisWeek === 0 &&
        stats.notesThisWeek === 0 && (
          <p className="mt-4 text-xs text-[var(--muted)]">
            Your week is still quiet. Add a task or note to get started.
          </p>
        )}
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
    <div className={`rounded-xl px-3 py-3 ${accentClass}`}>
      <span className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider">
        {icon}
        {label}
      </span>
      <p className="mt-1.5 text-2xl font-semibold">{value}</p>
    </div>
  );
}