"use client";

import { FormEvent, useState } from "react";
import { Plus, Clock3, Check, Trash2 } from "lucide-react";
import type { Reminder } from "@/lib/dashboard/types";
import { formatDateTime } from "@/lib/dashboard/utils";
import { PageIntro, EmptyState } from "./ui";
import { ReminderRow } from "./Rows";

type GroupKey = "today" | "tomorrow" | "thisWeek" | "later" | "past";

type Group = {
  key: GroupKey;
  label: string;
  items: Reminder[];
};

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x.getTime();
}

function groupReminders(reminders: Reminder[]): Group[] {
  const now = new Date();
  const todayStart = startOfDay(now);
  const tomorrowStart = todayStart + 24 * 60 * 60 * 1000;
  const weekEnd = todayStart + 7 * 24 * 60 * 60 * 1000;

  const groups: Group[] = [
    { key: "today", label: "Today", items: [] },
    { key: "tomorrow", label: "Tomorrow", items: [] },
    { key: "thisWeek", label: "This week", items: [] },
    { key: "later", label: "Later", items: [] },
    { key: "past", label: "Past", items: [] },
  ];

  [...reminders]
    .sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime())
    .forEach((r) => {
      const t = new Date(r.at).getTime();
      if (r.done || t < todayStart) groups[4].items.push(r);
      else if (t < tomorrowStart) groups[0].items.push(r);
      else if (t < tomorrowStart + 24 * 60 * 60 * 1000)
        groups[1].items.push(r);
      else if (t < weekEnd) groups[2].items.push(r);
      else groups[3].items.push(r);
    });

  groups[4].items.sort(
    (a, b) => new Date(b.at).getTime() - new Date(a.at).getTime()
  );

  return groups.filter((g) => g.items.length > 0);
}

export function RemindersSection({
  reminders,
  isTeam,
  memberMap,
  notificationPermission,
  onAddReminder,
  onToggleReminder,
  onDeleteReminder,
  onEnableNotifications,
}: {
  reminders: Reminder[];
  isTeam: boolean;
  memberMap: Record<string, string>;
  notificationPermission: NotificationPermission | "unsupported";
  onAddReminder: (title: string, at: string) => void;
  onToggleReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
  onEnableNotifications: () => void;
}) {
  const [reminderTitle, setReminderTitle] = useState("");
  const [reminderAt, setReminderAt] = useState("");
  const [error, setError] = useState("");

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
    onAddReminder(title, new Date(time).toISOString());
    setReminderTitle("");
    setReminderAt("");
  }

  const groups = groupReminders(reminders);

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

      <div className="rounded-2xl border border-[var(--deep-blue)]/10 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold">Browser notifications</h3>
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
            className="rounded-xl border border-[var(--deep-blue)]/15 px-4 py-2.5 text-sm hover:bg-[var(--deep-blue)]/5"
          >
            {notificationPermission === "granted"
              ? "Test notification"
              : "Enable"}
          </button>
        </div>
      </div>

      <form
        onSubmit={submit}
        className="grid gap-3 rounded-2xl border border-[var(--deep-blue)]/10 p-4 sm:grid-cols-2 sm:p-5"
      >
        <input
          value={reminderTitle}
          onChange={(e) => setReminderTitle(e.target.value)}
          placeholder="What should you be reminded about?"
          required
          className="rounded-xl border border-[var(--deep-blue)]/15 px-3 py-3 text-sm outline-none focus:border-[var(--teal)] sm:col-span-2"
        />
        <input
          type="datetime-local"
          value={reminderAt}
          onChange={(e) => setReminderAt(e.target.value)}
          required
          className="min-w-0 rounded-xl border border-[var(--deep-blue)]/15 bg-white px-3 py-3 text-sm outline-none focus:border-[var(--teal)]"
        />
        <button
          type="submit"
          className="flex items-center justify-center gap-2 rounded-xl bg-[var(--deep-blue)] px-4 py-3 text-sm text-white"
        >
          <Plus size={17} />
          Save reminder
        </button>
      </form>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {isTeam ? (
        reminders.length === 0 ? (
          <EmptyState message="No reminders yet. Add one with a date and time." />
        ) : (
          <div className="space-y-6">
            {groups.map((g) => (
              <div key={g.key}>
                <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
                  {g.label}
                  <span className="rounded-full bg-[var(--deep-blue)]/5 px-2 py-0.5 text-xs text-[var(--muted)]">
                    {g.items.length}
                  </span>
                </h3>
                <div className="overflow-hidden rounded-2xl border border-[var(--deep-blue)]/10">
                  {g.items.map((r, i) => {
                    const overdue =
                      !r.done && new Date(r.at).getTime() < Date.now();
                    const creator =
                      r.createdBy
                        ? memberMap[r.createdBy] ?? "Unknown"
                        : null;
                    return (
                      <div
                        key={r.id}
                        className={`flex items-center gap-3 bg-white px-4 py-3 ${
                          i > 0 ? "border-t border-[var(--deep-blue)]/10" : ""
                        }`}
                      >
                        <Clock3
                          size={18}
                          className={
                            r.done
                              ? "text-[var(--muted)]"
                              : overdue
                                ? "text-red-500"
                                : "text-[var(--teal)]"
                          }
                        />
                        <div className="min-w-0 flex-1">
                          <p
                            className={`break-words text-sm font-medium ${
                              r.done
                                ? "text-[var(--muted)] line-through"
                                : ""
                            }`}
                          >
                            {r.title}
                          </p>
                          <p className="mt-0.5 flex flex-wrap items-center gap-1 text-xs text-[var(--muted)]">
                            <span>{formatDateTime(r.at)}</span>
                            {creator && (
                              <>
                                <span>·</span>
                                <span>{creator}</span>
                              </>
                            )}
                          </p>
                        </div>
                        <button
                          onClick={() => onToggleReminder(r.id)}
                          aria-label={
                            r.done ? "Mark incomplete" : "Mark done"
                          }
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs ${
                            r.done
                              ? "border-[var(--teal)]/40 bg-[var(--teal)]/10 text-[var(--teal)]"
                              : "border-[var(--deep-blue)]/15 hover:bg-[var(--deep-blue)]/5"
                          }`}
                        >
                          <Check size={12} />
                          {r.done ? "Done" : "Mark done"}
                        </button>
                        <button
                          onClick={() => onDeleteReminder(r.id)}
                          aria-label="Delete reminder"
                          className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="rounded-2xl border border-[var(--deep-blue)]/10 p-4 sm:p-5">
          {reminders.length === 0 ? (
            <EmptyState message="No reminders yet. Add one with a date and time." />
          ) : (
            [...reminders]
              .sort((a, b) => {
                if (a.done !== b.done) return a.done ? 1 : -1;
                return new Date(a.at).getTime() - new Date(b.at).getTime();
              })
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
        </div>
      )}
    </div>
  );
}