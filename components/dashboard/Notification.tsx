"use client";

import { useEffect, useRef } from "react";
import type { Reminder } from "@/lib/dashboard/types";
import { NOTIFIED_KEY } from "@/lib/dashboard/constants";
import { showNotification } from "@/lib/dashboard/utils";

type NotificationPermissionState = NotificationPermission | "unsupported";

export function useNotifications({
  reminders,
  loaded,
  permission,
  setPermission,
  setNotice,
}: {
  reminders: Reminder[];
  loaded: boolean;
  permission: NotificationPermissionState;
  setPermission: (p: NotificationPermissionState) => void;
  setNotice: (msg: string) => void;
}) {
  // IDs we have already notified for — persisted so refreshes don't re-fire.
  const notifiedIds = useRef(new Set<string>());

  // ---- Load previously-notified IDs from localStorage ----
  useEffect(() => {
    try {
      const raw = localStorage.getItem(NOTIFIED_KEY);
      if (raw) {
        const ids = JSON.parse(raw);
        if (Array.isArray(ids)) notifiedIds.current = new Set(ids);
      }
    } catch {
      // ignore — a fresh Set is fine
    }
  }, []);

  // ---- Read current browser permission on mount ----
  useEffect(() => {
    if ("Notification" in window) {
      setPermission(Notification.permission);
    } else {
      setPermission("unsupported");
    }
  }, [setPermission]);

  // ---- Poll reminders every 5s and fire when due ----
  useEffect(() => {
    if (!loaded) return;

    const checkReminders = () => {
      const now = Date.now();
      let changed = false;

      reminders.forEach((reminder) => {
        const time = new Date(reminder.at).getTime();

        if (
          !reminder.done &&
          !Number.isNaN(time) &&
          time <= now &&
          !notifiedIds.current.has(reminder.id)
        ) {
          notifiedIds.current.add(reminder.id);
          changed = true;

          setNotice(`Reminder due: ${reminder.title}`);

          if (
            "Notification" in window &&
            Notification.permission === "granted"
          ) {
            showNotification("Momentum reminder", {
              body: reminder.title,
              icon: "/images/momentum-logo.png",
              tag: `momentum-${reminder.id}`,
            }).catch(() => setNotice(`Reminder due: ${reminder.title}`));
          }
        }
      });

      if (changed) {
        try {
          localStorage.setItem(
            NOTIFIED_KEY,
            JSON.stringify([...notifiedIds.current])
          );
        } catch {
          setNotice("A reminder notification could not be saved.");
        }
      }
    };

    checkReminders();
    const interval = window.setInterval(checkReminders, 5000);

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") checkReminders();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [loaded, reminders, setNotice]);

  // ---- Called by Header / RemindersSection button ----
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
          body: "Your browser notifications are working.",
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

  // ---- Helpers used by reminder toggle/delete in DashboardPage ----
  function markNotified(id: string) {
    notifiedIds.current.add(id);
    try {
      localStorage.setItem(
        NOTIFIED_KEY,
        JSON.stringify([...notifiedIds.current])
      );
    } catch {
      setNotice("Could not update reminder status.");
    }
  }

  function clearNotified(id: string) {
    notifiedIds.current.delete(id);
    try {
      localStorage.setItem(
        NOTIFIED_KEY,
        JSON.stringify([...notifiedIds.current])
      );
    } catch {
      setNotice("Could not update saved reminder information.");
    }
  }

  return {
    enableNotifications,
    markNotified,
    clearNotified,
  };
}