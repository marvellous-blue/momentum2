"use client";

import { ArrowRight, Check, Sparkles, Users, SkipForward, Sun, Calendar } from "lucide-react";
import type {
  Note,
  Reminder,
  Task,
  WorkspaceMember,
} from "@/lib/dashboard/types";
import { formatDate, formatDateTime, getPriorityLabel } from "@/lib/dashboard/utils";
import { EmptyState, DashboardList } from "./ui";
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
  // Calculate what's happening Today
  const now = new Date();
  const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
  
  const tasksDueToday = remainingTasks.filter((t) => {
    if (!t.dueDate) return false;
    const due = new Date(`${t.dueDate}T23:59:59`);
    return due <= todayEnd;
  });

  const remindersDueToday = pendingReminders.filter((r) => {
    const due = new Date(r.at);
    return due <= todayEnd && due >= new Date(now.getFullYear(), now.getMonth(), now.getDate());
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--teal)]">
          YOUR OVERVIEW
        </p>
        <h2 className="mt-2 max-w-3xl font-[var(--heading-font)] text-4xl leading-tight sm:text-5xl text-[var(--deep-blue)]">
          Your day, in focus.
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">
          See what needs attention, choose your next step, and make progress at
          your own pace.
        </p>
      </div>

      {/* Weekly Digest */}
      <WeeklyDigest tasks={tasks} notes={notes} />

      {/* Today at a Glance */}
      {(tasksDueToday.length > 0 || remindersDueToday.length > 0) && (
        <div className="rounded-2xl border border-[var(--teal)]/20 bg-[var(--mint)]/10 p-5 sm:p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Sun size={20} className="text-[var(--teal)]" />
            <h3 className="text-lg font-semibold text-[var(--deep-blue)]">
              Today at a glance
            </h3>
          </div>
          
          <div className="grid gap-4 sm:grid-cols-2">
            {/* Tasks Today */}
            <div className="rounded-xl border border-[var(--deep-blue)]/10 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mb-2">
                Tasks to do ({tasksDueToday.length})
              </p>
              {tasksDueToday.length === 0 ? (
                <p className="text-sm text-[var(--muted)]">No tasks due today.</p>
              ) : (
                <ul className="space-y-2">
                  {tasksDueToday.slice(0, 3).map(t => (
                    <li key={t.id} className="flex items-start gap-2 text-sm">
                      <Check size={16} className="mt-0.5 shrink-0 text-[var(--teal)]" />
                      <span className="line-clamp-1">{t.title}</span>
                    </li>
                  ))}
                  {tasksDueToday.length > 3 && (
                    <li className="text-xs text-[var(--teal)] cursor-pointer hover:underline" onClick={onGoToTasks}>
                      + {tasksDueToday.length - 3} more
                    </li>
                  )}
                </ul>
              )}
            </div>

            {/* Reminders Today */}
            <div className="rounded-xl border border-[var(--deep-blue)]/10 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mb-2">
                Reminders ({remindersDueToday.length})
              </p>
              {remindersDueToday.length === 0 ? (
                <p className="text-sm text-[var(--muted)]">No reminders for today.</p>
              ) : (
                <ul className="space-y-2">
                  {remindersDueToday.slice(0, 3).map(r => (
                    <li key={r.id} className="flex items-start gap-2 text-sm">
                      <Calendar size={16} className="mt-0.5 shrink-0 text-[var(--teal)]" />
                      <span className="line-clamp-1">{r.title} <span className="text-xs text-[var(--muted)]">({formatDateTime(r.at).split(',')[0]})</span></span>
                    </li>
                  ))}
                  {remindersDueToday.length > 3 && (
                    <li className="text-xs text-[var(--teal)] cursor-pointer hover:underline" onClick={onGoToReminders}>
                      + {remindersDueToday.length - 3} more
                    </li>
                  )}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Next up hero (Stays exactly the same, right here) */}
      <div className="overflow-hidden rounded-2xl border border-[var(--deep-blue)]/10 bg-[var(--cream)] shadow-sm">
        <div className="border-b border-[var(--deep-blue)]/10 px-5 py-3 bg-white/50">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--teal)]">
            Suggested next step
          </p>
        </div>
        {nextTask ? (
          <div className="p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <h3 className="text-2xl font-semibold leading-tight sm:text-3xl text-[var(--deep-blue)]">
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
                      : "bg-white text-[var(--ink)]"
                }`}
              >
                {getPriorityLabel(nextTask.priority)}
              </span>
              {nextTask.dueDate && (
                <span className="rounded-full bg-white px-3 py-1.5 text-[var(--muted)]">
                  Due {formatDate(nextTask.dueDate)}
                </span>
              )}
              {completedTasks > 0 && (
                <span className="rounded-full bg-white px-3 py-1.5 text-[var(--muted)]">
                  {completedTasks} done so far
                </span>
              )}
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <button
                onClick={() => onToggleTask(nextTask.id)}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--deep-blue)] px-4 py-3 text-sm font-medium text-white hover:opacity-90"
              >
                <Check size={17} />
                Mark as done
              </button>
              <button
                onClick={onGoToTasks}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--deep-blue)]/15 bg-white px-4 py-3 text-sm font-medium text-[var(--deep-blue)] hover:bg-[var(--deep-blue)]/5"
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
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[var(--deep-blue)] px-4 py-3 text-sm font-medium text-white"
            >
              Add a task <ArrowRight size={16} />
            </button>
          </div>
        )}
      </div>

      {/* Lists */}
      <div className="space-y-6">
        <DashboardList
          title={`Your tasks${remainingTasks.length > 0 ? ` · ${remainingTasks.length} open` : ""}`}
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
          title={`Next reminders${pendingReminders.length > 0 ? ` · ${pendingReminders.length} pending` : ""}`}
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
      </div>

      {/* Team */}
      {isTeam && members.length > 0 && (
        <div className="rounded-2xl border border-[var(--deep-blue)]/10 bg-[var(--cream)] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-[var(--deep-blue)]">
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
                className="flex items-center gap-3 rounded-xl border border-[var(--deep-blue)]/10 bg-white px-3 py-3"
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

      {/* Assistant prompt */}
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