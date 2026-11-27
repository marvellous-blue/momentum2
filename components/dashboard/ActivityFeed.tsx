"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bell,
  Check,
  FileText,
  ListTodo,
  Trash2,
  X,
} from "lucide-react";
import type { ActivityEntry } from "@/lib/dashboard/types";

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return "just now";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  if (day < 7) return `${day}d ago`;
  return new Date(ts).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
  });
}

function describe(entry: ActivityEntry) {
  switch (entry.type) {
    case "task_added":
      return <>added task <strong>{entry.targetTitle}</strong></>;
    case "task_done":
      return <>completed task <strong>{entry.targetTitle}</strong></>;
    case "task_deleted":
      return <>deleted task <strong>{entry.targetTitle}</strong></>;
    case "task_assigned":
      return (
        <>
          assigned <strong>{entry.targetTitle}</strong> to{" "}
          <strong>{entry.meta?.assignedToName ?? "someone"}</strong>
        </>
      );
    case "reminder_added":
      return <>added reminder <strong>{entry.targetTitle}</strong></>;
    case "reminder_deleted":
      return <>deleted reminder <strong>{entry.targetTitle}</strong></>;
    case "note_added":
      return <>saved note <strong>{entry.targetTitle}</strong></>;
    case "note_deleted":
      return <>deleted note <strong>{entry.targetTitle}</strong></>;
    default:
      return <>made a change</>;
  }
}

function typeIcon(type: ActivityEntry["type"]) {
  if (type === "task_done") return <Check size={14} />;
  if (type.includes("deleted")) return <Trash2 size={14} />;
  if (type.startsWith("task")) return <ListTodo size={14} />;
  if (type.startsWith("reminder")) return <Bell size={14} />;
  if (type.startsWith("note")) return <FileText size={14} />;
  return <Check size={14} />;
}

function typeColor(type: ActivityEntry["type"]) {
  if (type === "task_done") return "bg-[var(--teal)]/10 text-[var(--teal)]";
  if (type === "task_assigned") return "bg-amber-50 text-amber-700";
  if (type.includes("deleted")) return "bg-red-50 text-red-600";
  if (type === "task_added")
    return "bg-[var(--deep-blue)]/10 text-[var(--deep-blue)]";
  return "bg-[var(--deep-blue)]/5 text-[var(--muted)]";
}

export function ActivityFeed({
  activities,
  currentUid,
  unreadCount,
  onMarkSeen,
}: {
  activities: ActivityEntry[];
  currentUid: string;
  unreadCount: number;
  onMarkSeen: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  function toggle() {
    const next = !open;
    setOpen(next);
    if (next && unreadCount > 0) {
      onMarkSeen();
    }
  }

  const others = activities.filter((a) => a.actorId !== currentUid);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={toggle}
        aria-label="Activity notifications"
        className="relative flex h-10 items-center justify-center rounded-xl border border-[var(--deep-blue)]/15 px-3 transition hover:bg-[var(--deep-blue)]/5"
      >
        <Bell size={17} />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-[min(90vw,360px)] overflow-hidden rounded-2xl border border-[var(--deep-blue)]/10 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-[var(--deep-blue)]/10 px-4 py-3">
            <p className="text-sm font-semibold">Team activity</p>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="rounded-lg p-1 text-[var(--muted)] hover:bg-[var(--ink)]/5"
            >
              <X size={14} />
            </button>
          </div>

          <div className="max-h-[60vh] overflow-y-auto">
            {others.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-[var(--muted)]">
                No activity from your team yet.
              </p>
            ) : (
              others.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-start gap-3 border-b border-[var(--deep-blue)]/5 px-4 py-3 last:border-b-0"
                >
                  <span
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${typeColor(
                      entry.type
                    )}`}
                  >
                    {typeIcon(entry.type)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm text-[var(--ink)]">
                      <span className="font-medium">{entry.actorName}</span>{" "}
                      {describe(entry)}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--muted)]">
                      {timeAgo(entry.createdAt)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>

          {others.length > 0 && (
            <div className="border-t border-[var(--deep-blue)]/10 px-4 py-2 text-center text-xs text-[var(--muted)]">
              Refresh to see new activity
            </div>
          )}
        </div>
      )}
    </div>
  );
}