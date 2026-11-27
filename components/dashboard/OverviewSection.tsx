"use client";

import { ArrowRight, Check, Sparkles, Users, SkipForward } from "lucide-react";
import type {
  Note,
  Reminder,
  Task,
  WorkspaceMember,
} from "@/lib/dashboard/types";
import { formatDate, getPriorityLabel } from "@/lib/dashboard/utils";
import { StatCard, EmptyState, DashboardList } from "./ui";
import { TaskRow, ReminderRow } from "./Rows";
import { WeeklyDigest } from "./WeeklyDigest";

export function OverviewSection({
  tasks,
  notes,
  remainingTasks,
  completedTasks,
  pendingReminders,
  nextTask,
  members,
  isTeam,
  memberMap,
  onToggleTask,
  onDeleteTask,
  onToggleReminder,
  onDeleteReminder,
  onGoToTasks,
  onGoToReminders,
  onGoToAssistant,
}: {
  tasks: Task[];
  notes: Note[];
  remainingTasks: Task[];
  completedTasks: number;
  pendingReminders: Reminder[];
  nextTask: Task | undefined;
  members: WorkspaceMember[];
  isTeam: boolean;
  memberMap: Record<string, string>;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onToggleReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
  onGoToTasks: () => void;
  onGoToReminders: () => void;
  onGoToAssistant: () => void;
}) {
  const dueTodayCount = remainingTasks.filter((t) => {
    if (!t.dueDate) return false;
    const d = new Date(`${t.dueDate}T23:59:59`).getTime();
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);
    return d <= todayEnd.getTime();
  }).length;

  return (
    <div className="space-y-7">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--teal)]">
          YOUR OVERVIEW
        </p>
        <h2 className="mt-2 max-w-3xl font-[var(--heading-font)] text-4xl leading-tight sm:text-5xl">
          Your day, in focus.
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">
          See what needs attention, choose your next step, and make progress at
          your own pace.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Tasks remaining"
          value={remainingTasks.length}
          detail={
            dueTodayCount > 0
              ? `${dueTodayCount} due today`
              : `${completedTasks} completed`
          }
        />
        <StatCard
          label="Reminders pending"
          value={pendingReminders.length}
          detail="Not marked complete"
        />
        <StatCard
          label="Notes saved"
          value={notes.length}
          detail="Ideas and thoughts"
        />
      </div>

      {/* Weekly digest */}
      <WeeklyDigest tasks={tasks} notes={notes} />

      {/* Next up hero */}
      <div className="overflow-hidden rounded-2xl border border-[var(--deep-blue)]/10">
        <div className="border-b border-[var(--deep-blue)]/10 px-5 py-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--teal)]">
            Next up
          </p>
        </div>
        {nextTask ? (
          <div className="p-5 sm:p-6 pt-4">
            <div className="flex items-start justify-between gap-4">
              <h3 className="text-2xl font-semibold leading-tight sm:text-3xl">
                {nextTask.title}
              </h3>
              <Sparkles className="shrink-0 text-[var(--teal)]" size={24} />
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <span
                className={`rounded-full px-3 py-1.5 font-medium ${
                  nextTask.priority === "high"
                    ? "bg-red-50 text-red-700"
                    : nextTask.priority === "low"
                      ? "bg-[var(--teal)]/10 text-[var(--teal)]"
                      : "bg-[var(--deep-blue)]/10 text-[var(--ink)]"
                }`}
              >
                {getPriorityLabel(nextTask.priority)}
              </span>
              {nextTask.dueDate && (
                <span className="rounded-full bg-[var(--deep-blue)]/10 px-3 py-1.5 text-[var(--muted)]">
                  Due {formatDate(nextTask.dueDate)}
                </span>
              )}
              {completedTasks > 0 && (
                <span className="rounded-full bg-[var(--deep-blue)]/10 px-3 py-1.5 text-[var(--muted)]">
                  {completedTasks} done so far
                </span>
              )}
            </div>

            <p className="mt-4 text-sm leading-6 text-[var(--muted)]">
              This suggestion considers priority and deadlines. Use it as a
              guide, not a strict schedule.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              <button
                onClick={() => onToggleTask(nextTask.id)}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--deep-blue)] px-4 py-3 text-sm text-white hover:opacity-90"
              >
                <Check size={17} />
                Mark as done
              </button>
              <button
                onClick={onGoToTasks}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--deep-blue)]/15 px-4 py-3 text-sm hover:bg-[var(--deep-blue)]/5"
              >
                <SkipForward size={16} />
                See all tasks
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 text-center">
            <p className="text-sm text-[var(--muted)]">
              You&apos;re all caught up. Add a new task or take a break.
            </p>
            <button
              onClick={onGoToTasks}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[var(--deep-blue)] px-4 py-3 text-sm text-white"
            >
              Add a task <ArrowRight size={16} />
            </button>
          </div>
        )}
      </div>

      {isTeam && members.length > 0 && (
        <div className="rounded-2xl border border-[var(--deep-blue)]/10 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 text-lg font-semibold">
              <Users size={18} className="text-[var(--teal)]" />
              Your team
            </h3>
            <span className="text-xs text-[var(--muted)]">
              {members.length} {members.length === 1 ? "member" : "members"}
            </span>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((m) => (
              <div
                key={m.uid}
                className="flex items-center gap-3 rounded-xl border border-[var(--deep-blue)]/10 px-3 py-3"
              >
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--teal)]/10 text-sm font-semibold text-[var(--teal)]">
                  {m.name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{m.name}</p>
                  <p className="truncate text-xs capitalize text-[var(--muted)]">
                    {m.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <DashboardList
        title={`Your tasks${
          remainingTasks.length > 0 ? ` · ${remainingTasks.length} open` : ""
        }`}
        action="All tasks"
        onAction={onGoToTasks}
      >
        {tasks.length === 0 ? (
          <EmptyState message="Your task list is empty. Add your first task when you're ready." />
        ) : (
          tasks.slice(0, 5).map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              isTeam={isTeam}
              memberMap={memberMap}
              onToggle={onToggleTask}
              onDelete={onDeleteTask}
            />
          ))
        )}
      </DashboardList>

      <DashboardList
        title={`Next reminders${
          pendingReminders.length > 0
            ? ` · ${pendingReminders.length} pending`
            : ""
        }`}
        action="All reminders"
        onAction={onGoToReminders}
      >
        {pendingReminders.length === 0 ? (
          <EmptyState message="No pending reminders. Add one for something you don't want to forget." />
        ) : (
          [...pendingReminders]
            .sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime())
            .slice(0, 4)
            .map((reminder) => (
              <ReminderRow
                key={reminder.id}
                reminder={reminder}
                isTeam={isTeam}
                memberMap={memberMap}
                onToggle={onToggleReminder}
                onDelete={onDeleteReminder}
              />
            ))
        )}
      </DashboardList>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--deep-blue)]/10 bg-[var(--deep-blue)] px-5 py-4 text-white">
        <Sparkles size={18} className="shrink-0 text-[var(--mint)]" />
        <p className="min-w-0 flex-1 text-sm">Need to add something quickly?</p>
        <button
          onClick={onGoToAssistant}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--mint)] px-4 py-2.5 text-sm font-medium text-[var(--ink)] hover:opacity-90"
        >
          Open assistant <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
}