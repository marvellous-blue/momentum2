import type { Priority, Reminder } from "./types";

export function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function formatDate(value: string) {
  if (!value) return "No deadline";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Invalid date";
  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Invalid date";
  return date.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function getReminderStatus(reminder: Reminder) {
  if (reminder.done) return "Completed";
  const time = new Date(reminder.at).getTime();
  if (Number.isNaN(time)) return "Invalid date";
  if (time > Date.now()) return "Upcoming";
  if (Date.now() - time < 60000) return "Due now";
  return "Overdue";
}

export function getPriorityLabel(priority: Priority) {
  if (priority === "high") return "High priority";
  if (priority === "low") return "Low priority";
  return "Normal priority";
}

export async function showNotification(
  title: string,
  options: NotificationOptions
): Promise<void> {
  if ("serviceWorker" in navigator) {
    try {
      const registration = await navigator.serviceWorker.ready;
      await registration.showNotification(title, options);
      return;
    } catch {}
  }
  try {
    new Notification(title, options);
  } catch {}
}