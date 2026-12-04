"use client";

import { FormEvent, useState } from "react";
import {
  Plus,
  Clock3,
  Check,
  Trash2,
  Sun,
  Calendar,
  Inbox,
  History,
  RefreshCw,
  MoreHorizontal,
  Pencil,
  UserPlus,
  UserCheck,
  BellRing,
  X,
} from "lucide-react";
import type { Recurrence, Reminder, WorkspaceMember } from "@/lib/dashboard/types";
import { formatDateTime } from "@/lib/dashboard/utils";
import { PageIntro, EmptyState } from "./ui";

type GroupKey = "today" | "tomorrow" | "thisWeek" | "later" | "past";

function getReminderGroup(reminder: Reminder): GroupKey {
  if (reminder.done) return "past";

  const now = new Date();
  const todayEnd = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59
  );
  const tomorrowEnd = new Date(todayEnd);
  tomorrowEnd.setDate(tomorrowEnd.getDate() + 1);
  const weekEnd = new Date(todayEnd);
  weekEnd.setDate(weekEnd.getDate() + 7);

  const due = new Date(reminder.at);

  if (due < now) return "past";
  if (due <= todayEnd) return "today";
  if (due <= tomorrowEnd) return "tomorrow";
  if (due <= weekEnd) return "thisWeek";
  return "later";
}

function recurrenceLabel(r?: Recurrence) {
  if (!r || r === "none") return null;
  if (r === "daily") return "Daily";
  if (r === "weekly") return "Weekly";
  if (r === "monthly") return "Monthly";
  return null;
}

export function RemindersSection({
  reminders,
  isTeam,
  isOwner,
  uid,
  memberMap,
  members,
  notificationPermission,
  onAddReminder,
  onUpdateReminder,
  onSnoozeReminder,
  onAssignReminder,
  onToggleReminder,
  onDeleteReminder,
  onEnableNotifications,
}: {
  reminders: Reminder[];
  isTeam: boolean;
  isOwner: boolean;
  uid: string;
  memberMap: Record<string, string>;
  members: WorkspaceMember[];
  notificationPermission: NotificationPermission | "unsupported";
  onAddReminder: (title: string, at: string, recurrence: Recurrence) => void;
  onUpdateReminder: (id: string, patch: Partial<Reminder>) => void;
  onSnoozeReminder: (id: string, until: string) => void;
  onAssignReminder: (id: string, assignedTo: string | null) => void;
  onToggleReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
  onEnableNotifications: () => void;
}) {
  const [reminderTitle, setReminderTitle] = useState("");
  const [reminderAt, setReminderAt] = useState("");
  const [reminderRecurrence, setReminderRecurrence] = useState<Recurrence>("none");
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editAt, setEditAt] = useState("");
  const [editRecurrence, setEditRecurrence] = useState<Recurrence>("none");
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [assignId, setAssignId] = useState<string | null>(null);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const title = reminderTitle.trim();
    const time = new Date(reminderAt).getTime();
    if (!title || !reminderAt || Number.isNaN(time)) {
      setError("Enter a reminder and a valid date and time.");
      return;
    }
    if (time <= Date.now()) {
      setError("Choose a future time for the reminder.");
      return;
    }
    setError("");
    onAddReminder(title, new Date(time).toISOString(), reminderRecurrence);
    setReminderTitle("");
    setReminderAt("");
    setReminderRecurrence("none");
  }

  function startEdit(r: Reminder) {
    setEditingId(r.id);
    setEditTitle(r.title);
    const dt = new Date(r.at);
    const local = new Date(dt.getTime() - dt.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
    setEditAt(local);
    setEditRecurrence(r.recurrence ?? "none");
    setMenuOpenId(null);
  }

  function saveEdit() {
    if (!editingId) return;
    const title = editTitle.trim();
    const time = new Date(editAt).getTime();
    if (!title || Number.isNaN(time)) return;
    onUpdateReminder(editingId, {
      title,
      at: new Date(time).toISOString(),
      recurrence: editRecurrence,
    });
    setEditingId(null);
    setEditTitle("");
    setEditAt("");
  }

  function snooze(r: Reminder, minutes?: number) {
    let until: Date;
    if (minutes) {
      until = new Date(Date.now() + minutes * 60 * 1000);
    } else {
      // Tomorrow 9am
      until = new Date();
      until.setDate(until.getDate() + 1);
      until.setHours(9, 0, 0, 0);
    }
    onSnoozeReminder(r.id, until.toISOString());
    setMenuOpenId(null);
  }

  const grouped = reminders.reduce((acc, r) => {
    const group = getReminderGroup(r);
    if (!acc[group]) acc[group] = [];
    acc[group].push(r);
    return acc;
  }, {} as Record<GroupKey, Reminder[]>);

  Object.keys(grouped).forEach((key) => {
    grouped[key as GroupKey].sort(
      (a, b) => new Date(a.at).getTime() - new Date(b.at).getTime()
    );
  });

  const renderGroup = (
    title: string,
    groupReminders: Reminder[] | undefined,
    icon: React.ReactNode
  ) => {
    if (!groupReminders || groupReminders.length === 0) return null;
    return (
      <div className="space-y-3 pt-6 first:pt-0">
        <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[var(--muted)]">
          {icon}
          {title}{" "}
          <span className="text-[var(--teal)]">({groupReminders.length})</span>
        </h3>
        {groupReminders.map((r) => {
          const isEditing = editingId === r.id;
          const assigneeName = r.assignedTo
            ? memberMap[r.assignedTo] ?? "Member"
            : null;
          const assignedToMe = r.assignedTo === uid;
          const recur = recurrenceLabel(r.recurrence);
          const isSnoozed =
            r.snoozedUntil && new Date(r.snoozedUntil).getTime() > Date.now();

          return (
            <div
              key={r.id}
              className={`rounded-2xl border border-[var(--deep-blue)]/10 bg-white p-4 shadow-sm ${
                r.done ? "opacity-60" : ""
              }`}
            >
              {isEditing ? (
                <div className="space-y-3">
                  <input
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full rounded-xl border border-[var(--deep-blue)]/15 px-3 py-2.5 text-sm outline-none focus:border-[var(--teal)]"
                  />
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      type="datetime-local"
                      value={editAt}
                      onChange={(e) => setEditAt(e.target.value)}
                      className="rounded-xl border border-[var(--deep-blue)]/15 bg-white px-3 py-2.5 text-sm outline-none focus:border-[var(--teal)]"
                    />
                    <select
                      value={editRecurrence}
                      onChange={(e) =>
                        setEditRecurrence(e.target.value as Recurrence)
                      }
                      className="rounded-xl border border-[var(--deep-blue)]/15 bg-white px-3 py-2.5 text-sm outline-none focus:border-[var(--teal)]"
                    >
                      <option value="none">Doesn&apos;t repeat</option>
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                    </select>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setEditingId(null)}
                      className="rounded-xl border border-[var(--deep-blue)]/15 px-3 py-2 text-sm"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={saveEdit}
                      className="rounded-xl bg-[var(--deep-blue)] px-3 py-2 text-sm text-white"
                    >
                      Save
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => onToggleReminder(r.id)}
                    className={`shrink-0 ${
                      r.done
                        ? "text-[var(--teal)]"
                        : "text-[var(--deep-blue)]/40 hover:text-[var(--teal)]"
                    }`}
                  >
                    {r.done ? <Check size={20} /> : <Clock3 size={20} />}
                  </button>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`break-words text-sm font-medium ${
                        r.done ? "text-[var(--muted)] line-through" : ""
                      }`}
                    >
                      {r.title}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
                      <span>{formatDateTime(r.at)}</span>
                      {recur && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--deep-blue)]/10 px-2 py-0.5 font-medium text-[var(--deep-blue)]">
                          <RefreshCw size={10} />
                          {recur}
                        </span>
                      )}
                      {isSnoozed && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 font-medium text-amber-700">
                          <BellRing size={10} />
                          Snoozed
                        </span>
                      )}
                      {assigneeName && (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium ${
                            assignedToMe
                              ? "bg-[var(--teal)]/10 text-[var(--teal)]"
                              : "bg-[var(--deep-blue)]/5 text-[var(--ink)]"
                          }`}
                        >
                          <UserCheck size={10} />
                          {assignedToMe ? "You" : assigneeName}
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="relative shrink-0">
                    <button
                      onClick={() =>
                        setMenuOpenId((id) => (id === r.id ? null : r.id))
                      }
                      className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--deep-blue)]/5"
                    >
                      <MoreHorizontal size={18} />
                    </button>
                    {menuOpenId === r.id && (
                      <div className="absolute right-0 top-9 z-20 w-52 overflow-hidden rounded-xl border border-[var(--deep-blue)]/10 bg-white shadow-lg">
                        <button
                          onClick={() => startEdit(r)}
                          className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm hover:bg-[var(--deep-blue)]/5"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>
                        {!r.done && (
                          <>
                            <button
                              onClick={() => snooze(r, 10)}
                              className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm hover:bg-[var(--deep-blue)]/5"
                            >
                              <BellRing size={14} />
                              Snooze 10 min
                            </button>
                            <button
                              onClick={() => snooze(r, 60)}
                              className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm hover:bg-[var(--deep-blue)]/5"
                            >
                              <BellRing size={14} />
                              Snooze 1 hour
                            </button>
                            <button
                              onClick={() => snooze(r)}
                              className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm hover:bg-[var(--deep-blue)]/5"
                            >
                              <BellRing size={14} />
                              Snooze till tomorrow 9am
                            </button>
                          </>
                        )}
                        {isTeam && isOwner && (
                          <button
                            onClick={() => {
                              setAssignId(r.id);
                              setMenuOpenId(null);
                            }}
                            className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm hover:bg-[var(--deep-blue)]/5"
                          >
                            <UserPlus size={14} />
                            {r.assignedTo ? "Reassign" : "Assign"}
                          </button>
                        )}
                        <button
                          onClick={() => {
                            onDeleteReminder(r.id);
                            setMenuOpenId(null);
                          }}
                          className="flex w-full items-center gap-2 border-t border-[var(--deep-blue)]/10 px-3 py-2.5 text-left text-sm text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="YOUR REMINDERS"
        title="Keep the important things in view."
        description={
          isTeam
            ? "Shared reminders keep the whole team on the same page. Everyone gets notified when something is due."
            : "Set a future date and time. Keep the dashboard open to check for due reminders and browser notifications."
        }
      />

      <div className="rounded-2xl border border-[var(--deep-blue)]/10 bg-[var(--cream)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-[var(--deep-blue)]">
              Browser notifications
            </h3>
            <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
              {notificationPermission === "granted"
                ? "Permission granted. Test a notification or add a reminder below."
                : notificationPermission === "denied"
                  ? "Permission blocked. Change the notification permission in your browser's site settings."
                  : notificationPermission === "unsupported"
                    ? "This browser does not support the Notification API."
                    : "Enable notifications and allow the browser permission request."}
            </p>
          </div>
          <button
            onClick={onEnableNotifications}
            className="rounded-xl border border-[var(--deep-blue)]/15 bg-white px-4 py-2.5 text-sm hover:bg-[var(--deep-blue)]/5"
          >
            {notificationPermission === "granted"
              ? "Test notification"
              : "Enable"}
          </button>
        </div>
      </div>

      <form
        onSubmit={submit}
        className="grid gap-3 rounded-2xl border border-[var(--deep-blue)]/10 bg-white p-4 shadow-sm sm:grid-cols-3 sm:p-5"
      >
        <input
          value={reminderTitle}
          onChange={(e) => setReminderTitle(e.target.value)}
          placeholder="What should you be reminded about?"
          required
          className="rounded-xl border border-[var(--deep-blue)]/15 px-3 py-3 text-sm outline-none focus:border-[var(--teal)] sm:col-span-3"
        />
        <input
          type="datetime-local"
          value={reminderAt}
          onChange={(e) => setReminderAt(e.target.value)}
          required
          className="min-w-0 rounded-xl border border-[var(--deep-blue)]/15 bg-white px-3 py-3 text-sm outline-none focus:border-[var(--teal)]"
        />
        <select
          value={reminderRecurrence}
          onChange={(e) => setReminderRecurrence(e.target.value as Recurrence)}
          className="rounded-xl border border-[var(--deep-blue)]/15 bg-white px-3 py-3 text-sm outline-none focus:border-[var(--teal)]"
        >
          <option value="none">Doesn&apos;t repeat</option>
          <option value="daily">Repeats daily</option>
          <option value="weekly">Repeats weekly</option>
          <option value="monthly">Repeats monthly</option>
        </select>
        <button
          type="submit"
          className="flex items-center justify-center gap-2 rounded-xl bg-[var(--deep-blue)] px-4 py-3 text-sm text-white hover:opacity-90"
        >
          <Plus size={17} />
          Save reminder
        </button>
      </form>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {reminders.length === 0 ? (
        <div className="rounded-2xl border border-[var(--deep-blue)]/10 bg-[var(--cream)] p-4 sm:p-5">
          <EmptyState message="No reminders yet. Add one with a date and time." />
        </div>
      ) : (
        <div className="pb-10">
          {renderGroup(
            "Today",
            grouped.today,
            <Sun size={16} className="text-[var(--teal)]" />
          )}
          {renderGroup("Tomorrow", grouped.tomorrow, <Calendar size={16} />)}
          {renderGroup("This Week", grouped.thisWeek, <Calendar size={16} />)}
          {renderGroup("Later", grouped.later, <Inbox size={16} />)}
          {renderGroup(
            "Past & Completed",
            grouped.past,
            <History size={16} />
          )}
        </div>
      )}

      {/* Assign picker */}
      {assignId && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setAssignId(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Assign reminder</h3>
              <button
                onClick={() => setAssignId(null)}
                className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--ink)]/5"
              >
                <X size={18} />
              </button>
            </div>
            <div className="mt-4 space-y-1">
              {members.map((m) => (
                <button
                  key={m.uid}
                  onClick={() => {
                    onAssignReminder(assignId, m.uid);
                    setAssignId(null);
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm hover:bg-[var(--deep-blue)]/5"
                >
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--teal)]/10 text-sm font-semibold text-[var(--teal)]">
                    {m.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{m.name}</p>
                    <p className="truncate text-xs capitalize text-[var(--muted)]">
                      {m.role}
                    </p>
                  </div>
                </button>
              ))}
              <button
                onClick={() => {
                  onAssignReminder(assignId, null);
                  setAssignId(null);
                }}
                className="mt-2 w-full rounded-xl border border-[var(--deep-blue)]/15 px-3 py-2.5 text-sm text-red-600 hover:bg-red-50"
              >
                Remove assignment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}