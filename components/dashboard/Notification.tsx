"use client";

import { useEffect, useRef } from "react";
import type { Reminder, Task } from "@/lib/dashboard/types";
import { NOTIFIED_KEY } from "@/lib/dashboard/constants";
import { showNotification } from "@/lib/dashboard/utils";

type NotificationPermissionState = NotificationPermission | "unsupported";

const TASK_NOTIFIED_KEY = "momentum_notified_tasks_v1";

export function useNotifications({
  reminders,
  tasks,
  loaded,
  permission,
  setPermission,
  setNotice,
}: {
  reminders: Reminder[];
  tasks: Task[];
  loaded: boolean;
  permission: NotificationPermissionState;
  setPermission: (p: NotificationPermissionState) => void;
  setNotice: (msg: string) => void;
}) {
  const notifiedReminderIds = useRef(new Set<string>());
  const notifiedTaskIds = useRef(new Set<string>());

  // Load previously-notified IDs
  useEffect(() => {
    try {
      const rawR = localStorage.getItem(NOTIFIED_KEY);
      if (rawR) {
        const ids = JSON.parse(rawR);
        if (Array.isArray(ids)) notifiedReminderIds.current = new Set(ids);
      }
      const rawT = localStorage.getItem(TASK_NOTIFIED_KEY);
      if (rawT) {
        const ids = JSON.parse(rawT);
        if (Array.isArray(ids)) notifiedTaskIds.current = new Set(ids);
      }
    } catch {}
  }, []);

  // Read permission
  useEffect(() => {
    if ("Notification" in window) {
      setPermission(Notification.permission);
    } else {
      setPermission("unsupported");
    }
  }, [setPermission]);

  // Poll reminders + tasks for due items
  useEffect(() => {
    if (!loaded) return;

    const checkDue = () => {
      const now = Date.now();
      let changedR = false;
      let changedT = false;

      // --- Reminders ---
      reminders.forEach((reminder) => {
        const time = new Date(reminder.at).getTime();
        if (
          !reminder.done &&
          !Number.isNaN(time) &&
          time <= now &&
          !notifiedReminderIds.current.has(reminder.id)
        ) {
          notifiedReminderIds.current.add(reminder.id);
          changedR = true;
          setNotice(`Reminder due: ${reminder.title}`);
          if (
            "Notification" in window &&
            Notification.permission === "granted"
          ) {
            showNotification("Momentum reminder", {
              body: reminder.title,
              icon: "/images/momentum-logo.png",
              tag: `momentum-reminder-${reminder.id}`,
            }).catch(() => {});
          }
        }
      });

      // --- Tasks (due today, not done) ---
      const todayKey = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
      tasks.forEach((task) => {
        if (task.done) return;
        if (!task.dueDate) return;
        if (task.dueDate !== todayKey) return;
        const key = `${task.id}-${todayKey}`;
        if (notifiedTaskIds.current.has(key)) return;

        // Fire once per day at/after 9am local time
        const hour = new Date().getHours();
        if (hour < 9) return;

        notifiedTaskIds.current.add(key);
        changedT = true;
        setNotice(`Task due today: ${task.title}`);
        if ("Notification" in window && Notification.permission === "granted") {
          showNotification("Task due today", {
            body: task.title,
            icon: "/images/momentum-logo.png",
            tag: `momentum-task-${key}`,
          }).catch(() => {});
        }
      });

      if (changedR) {
        try {
          localStorage.setItem(
            NOTIFIED_KEY,
            JSON.stringify([...notifiedReminderIds.current])
          );
        } catch {}
      }
      if (changedT) {
        try {
          localStorage.setItem(
            TASK_NOTIFIED_KEY,
            JSON.stringify([...notifiedTaskIds.current])
          );
        } catch {}
      }
    };

    checkDue();
    const interval = window.setInterval(checkDue, 30000);

    const onVis = () => {
      if (document.visibilityState === "visible") checkDue();
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [loaded, reminders, tasks, setNotice]);

  async function enableNotifications() {
    if (!("Notification" in window)) {
      setPermission("unsupported");
      setNotice("This browser does not support browser notifications.");
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result === "granted") {
        setNotice("Notifications enabled.");
        try {
          await navigator.serviceWorker?.ready;
        } catch {}
        showNotification("Momentum", {
          body: "Browser notifications are working.",
          icon: "/images/momentum-logo.png",
        }).catch(() => {});
      } else {
        setNotice(
          "Notifications were not enabled. Check your browser site settings."
        );
      }
    } catch {
      setNotice("Could not enable notifications.");
    }
  }

  function markNotified(id: string) {
    notifiedReminderIds.current.add(id);
    try {
      localStorage.setItem(
        NOTIFIED_KEY,
        JSON.stringify([...notifiedReminderIds.current])
      );
    } catch {}
  }

  function clearNotified(id: string) {
    notifiedReminderIds.current.delete(id);
    try {
      localStorage.setItem(
        NOTIFIED_KEY,
        JSON.stringify([...notifiedReminderIds.current])
      );
    } catch {}
  }

  return { enableNotifications, markNotified, clearNotified };
}