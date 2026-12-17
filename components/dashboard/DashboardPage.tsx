"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { X } from "lucide-react";

import type {
  ActivityEntry,
  Note,
  Priority,
  Recurrence,
  Reminder,
  Section,
  Task,
  TaskStatus,
  Workspace,
  WorkspaceMember,
} from "@/lib/dashboard/types";
import { TOUR_SEEN_KEY, tourSteps } from "@/lib/dashboard/constants";
import {
  getUserWorkspaces,
  loadTasks,
  loadReminders,
  loadNotes,
  loadActivity,
  logActivity,
  getLastSeenActivityAt,
  markActivitySeen,
  addTaskToWorkspace,
  updateTaskInWorkspace,
  updateTaskStatus,
  deleteTaskFromWorkspace,
  assignTaskInWorkspace,
  markTaskSeen,
  addReminderToWorkspace,
  updateReminderInWorkspace,
  deleteReminderFromWorkspace,
  addNoteToWorkspace,
  updateNoteInWorkspace,
  deleteNoteFromWorkspace,
  getWorkspaceMembers,
  renameWorkspace,
  removeMemberFromWorkspace,
} from "@/lib/dashboard/firestore";

import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { MobileMenu } from "./MobileMenu";
import { TourModal } from "./TourModal";
import { OverviewSection } from "./OverviewSection";
import { TasksSection } from "./TasksSection";
import { RemindersSection } from "./RemindersSection";
import { AssistantSection } from "./AssistantSection";
import { NotesSection } from "./NotesSection";
import { TeamSection } from "./TeamSection";
import { TeamBanner } from "./TeamBanner";
import { WorkspacePill } from "./WorkspacePill";
import { ManageTeamModal } from "./ManageTeamModal";
import { useNotifications } from "./Notification";
import { WorkspaceSetup } from "./WorkspaceSetup";
import { CreateWorkspaceModal } from "./CreateWorkspaceModal";
import { InstallPrompt } from "./InstallPrompt";

function nextDueDate(dueDate: string, recurrence: Recurrence): string {
  const base = dueDate ? new Date(`${dueDate}T23:59:59`) : new Date();
  const d = new Date(base);
  if (recurrence === "daily") d.setDate(d.getDate() + 1);
  else if (recurrence === "weekly") d.setDate(d.getDate() + 7);
  else if (recurrence === "monthly") d.setDate(d.getDate() + 30);
  return d.toISOString().slice(0, 10);
}

const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "To Do",
  doing: "Doing",
  done: "Done",
};

export default function DashboardPage() {
  const [section, setSection] = useState<Section>("Overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [activities, setActivities] = useState<ActivityEntry[]>([]);
  const [lastSeenAt, setLastSeenAt] = useState<number>(0);

  const [notice, setNotice] = useState("");
  const [notificationPermission, setNotificationPermission] =
    useState<NotificationPermission | "unsupported">("default");

  const [tourOpen, setTourOpen] = useState(false);
  const [tourStep, setTourStep] = useState(0);

  const [checking, setChecking] = useState(true);
  const [uid, setUid] = useState("");
  const [fullName, setFullName] = useState("");
  const router = useRouter();

  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>("");
  const [loadingWorkspaces, setLoadingWorkspaces] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);
  const [members, setMembers] = useState<WorkspaceMember[]>([]);

  const activeWorkspace =
    workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0];

  const isTeam = activeWorkspace?.type === "team";
  const isOwner = activeWorkspace?.ownerId === uid;

  const memberMap = useMemo(() => {
    const map: Record<string, string> = {};
    members.forEach((m) => {
      map[m.uid] = m.name;
    });
    return map;
  }, [members]);

  const myName = fullName || memberMap[uid] || "Member";

  const unreadCount = useMemo(() => {
    return activities.filter(
      (a) => a.actorId !== uid && a.createdAt > lastSeenAt
    ).length;
  }, [activities, uid, lastSeenAt]);

  const { enableNotifications, markNotified, clearNotified } = useNotifications({
    reminders,
    tasks,
    loaded,
    permission: notificationPermission,
    setPermission: setNotificationPermission,
    setNotice,
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.replace("/login");
        return;
      }
      setUid(user.uid);

      try {
        const snap = await getDoc(doc(db, "users", user.uid));
        if (snap.exists()) setFullName(snap.data().fullName || "");
      } catch {}

      try {
        const list = await getUserWorkspaces(user.uid);
        setWorkspaces(list);
        if (list.length > 0) setActiveWorkspaceId(list[0].id);
      } catch {
        setNotice("Could not load your workspaces.");
      } finally {
        setLoadingWorkspaces(false);
        setChecking(false);
      }
    });
    return () => unsubscribe();
  }, [router]);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  useEffect(() => {
    try {
      if (!localStorage.getItem(TOUR_SEEN_KEY)) {
        setTourOpen(true);
        localStorage.setItem(TOUR_SEEN_KEY, "1");
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (!activeWorkspace || !uid) return;

    let cancelled = false;
    setLoaded(false);
    setTasks([]);
    setReminders([]);
    setNotes([]);
    setActivities([]);
    setMembers([]);

    (async () => {
      try {
        const [t, r, n, mem, act, seen] = await Promise.all([
          loadTasks(activeWorkspace.id),
          loadReminders(activeWorkspace.id),
          loadNotes(activeWorkspace.id),
          getWorkspaceMembers(activeWorkspace.id),
          loadActivity(activeWorkspace.id),
          getLastSeenActivityAt(activeWorkspace.id, uid),
        ]);
        if (cancelled) return;
        setTasks(t);
        setReminders(r);
        setNotes(n);
        setMembers(mem);
        setActivities(act);
        setLastSeenAt(seen);

        const myAssigned = t.filter(
          (task) =>
            task.assignedTo === uid && !(task.seenBy ?? []).includes(uid)
        );
        if (myAssigned.length > 0) {
          await Promise.all(
            myAssigned.map((task) =>
              markTaskSeen(
                activeWorkspace.id,
                task.id,
                task.seenBy ?? [],
                uid
              ).catch(() => {})
            )
          );
          setTasks((current) =>
            current.map((task) =>
              task.assignedTo === uid &&
              !(task.seenBy ?? []).includes(uid)
                ? { ...task, seenBy: [...(task.seenBy ?? []), uid] }
                : task
            )
          );
        }
      } catch {
        if (cancelled) return;
        setNotice("Could not load this workspace's data.");
      } finally {
        if (!cancelled) setLoaded(true);
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeWorkspace?.id, uid]);

  async function refreshActivity() {
    if (!activeWorkspace || !uid) return;
    try {
      const act = await loadActivity(activeWorkspace.id);
      setActivities(act);
    } catch {}
  }

  async function handleMarkActivitySeen() {
    if (!activeWorkspace || !uid) return;
    const now = Date.now();
    setLastSeenAt(now);
    try {
      await markActivitySeen(activeWorkspace.id, uid);
    } catch {}
  }

  async function handleRenameWorkspace(newName: string) {
    if (!activeWorkspace || !isOwner) return;
    const prev = activeWorkspace.name;
    setWorkspaces((c) =>
      c.map((w) => (w.id === activeWorkspace.id ? { ...w, name: newName } : w))
    );
    try {
      await renameWorkspace(activeWorkspace.id, newName);
      setNotice("Workspace renamed.");
    } catch {
      setWorkspaces((c) =>
        c.map((w) =>
          w.id === activeWorkspace.id ? { ...w, name: prev } : w
        )
      );
      throw new Error("rename failed");
    }
  }

  async function handleRemoveMember(memberUid: string) {
    if (!activeWorkspace || !isOwner) return;
    const backup = members;
    setMembers((c) => c.filter((m) => m.uid !== memberUid));
    try {
      await removeMemberFromWorkspace(activeWorkspace.id, memberUid);
      setNotice("Member removed.");
    } catch {
      setMembers(backup);
      throw new Error("remove failed");
    }
  }

  async function handleAddTask(
    title: string,
    priority: Priority,
    dueDate: string,
    recurrence: Recurrence = "none"
  ) {
    if (!activeWorkspace) return;
    const tempId = `temp-${Date.now()}`;
    const optimistic: Task = {
      id: tempId,
      title,
      priority,
      dueDate,
      done: false,
      createdBy: uid,
      seenBy: [],
      createdAt: Date.now(),
      recurrence,
      status: "todo",
    };
    setTasks((c) => [optimistic, ...c]);

    try {
      const saved = await addTaskToWorkspace(
        activeWorkspace.id,
        { title, priority, dueDate, recurrence },
        uid
      );
      setTasks((c) => c.map((t) => (t.id === tempId ? saved : t)));
      setNotice("Task added.");
      if (isTeam) {
        await logActivity(activeWorkspace.id, {
          type: "task_added",
          actorId: uid,
          actorName: myName,
          targetId: saved.id,
          targetTitle: saved.title,
        }).catch(() => {});
        refreshActivity();
      }
    } catch {
      setTasks((c) => c.filter((t) => t.id !== tempId));
      setNotice("Could not save task. Please try again.");
    }
  }

  async function handleToggleTask(id: string) {
    if (!activeWorkspace) return;
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    const nextDone = !task.done;
    const now = Date.now();

    setTasks((c) =>
      c.map((t) =>
        t.id === id
          ? {
              ...t,
              done: nextDone,
              completedAt: nextDone ? now : undefined,
              status: nextDone ? "done" : t.status === "done" ? "todo" : t.status,
            }
          : t
      )
    );

    try {
      await updateTaskInWorkspace(activeWorkspace.id, id, {
        done: nextDone,
        completedAt: nextDone ? serverTimestamp() : null,
        status: nextDone ? "done" : "todo",
      });

      if (isTeam && nextDone && !task.done) {
        await logActivity(activeWorkspace.id, {
          type: "task_done",
          actorId: uid,
          actorName: myName,
          targetId: id,
          targetTitle: task.title,
        }).catch(() => {});
        refreshActivity();
      }

      if (nextDone && task.recurrence && task.recurrence !== "none") {
        const nextDate = nextDueDate(task.dueDate, task.recurrence);
        const newTask = await addTaskToWorkspace(
          activeWorkspace.id,
          {
            title: task.title,
            priority: task.priority,
            dueDate: nextDate,
            recurrence: task.recurrence,
          },
          uid
        );
        setTasks((c) => [newTask, ...c]);
        if (isTeam) {
          await logActivity(activeWorkspace.id, {
            type: "task_added",
            actorId: uid,
            actorName: myName,
            targetId: newTask.id,
            targetTitle: `${newTask.title} (recurring)`,
          }).catch(() => {});
          refreshActivity();
        }
        setNotice(`Task completed. Next one due ${nextDate}.`);
      }
    } catch {
      setTasks((c) =>
        c.map((t) =>
          t.id === id
            ? { ...t, done: task.done, completedAt: task.completedAt }
            : t
        )
      );
      setNotice("Could not update task.");
    }
  }

  async function handleMoveTask(id: string, status: TaskStatus) {
    if (!activeWorkspace) return;
    const task = tasks.find((t) => t.id === id);
    if (!task) return;

    const currentStatus = task.status ?? (task.done ? "done" : "todo");
    if (currentStatus === status) return;

    const now = Date.now();
    setTasks((c) =>
      c.map((t) =>
        t.id === id
          ? {
              ...t,
              status,
              done: status === "done",
              completedAt: status === "done" ? now : undefined,
            }
          : t
      )
    );

    try {
      await updateTaskStatus(activeWorkspace.id, id, status);
      setNotice(`Moved to ${STATUS_LABELS[status]}.`);

      if (isTeam) {
        await logActivity(activeWorkspace.id, {
          type: "task_status_changed",
          actorId: uid,
          actorName: myName,
          targetId: id,
          targetTitle: task.title,
          meta: {
            fromStatus: STATUS_LABELS[currentStatus as TaskStatus],
            toStatus: STATUS_LABELS[status],
          },
        }).catch(() => {});
        refreshActivity();
      }

      if (
        status === "done" &&
        task.recurrence &&
        task.recurrence !== "none"
      ) {
        const nextDate = nextDueDate(task.dueDate, task.recurrence);
        const newTask = await addTaskToWorkspace(
          activeWorkspace.id,
          {
            title: task.title,
            priority: task.priority,
            dueDate: nextDate,
            recurrence: task.recurrence,
          },
          uid
        );
        setTasks((c) => [newTask, ...c]);
        if (isTeam) {
          await logActivity(activeWorkspace.id, {
            type: "task_added",
            actorId: uid,
            actorName: myName,
            targetId: newTask.id,
            targetTitle: `${newTask.title} (recurring)`,
          }).catch(() => {});
          refreshActivity();
        }
      }
    } catch {
      setTasks((c) =>
        c.map((t) =>
          t.id === id
            ? {
                ...t,
                status: currentStatus as TaskStatus,
                done: task.done,
                completedAt: task.completedAt,
              }
            : t
        )
      );
      setNotice("Could not move task.");
    }
  }

  async function handleDeleteTask(id: string) {
    if (!activeWorkspace) return;
    const task = tasks.find((t) => t.id === id);
    const backup = tasks;
    setTasks((c) => c.filter((t) => t.id !== id));
    try {
      await deleteTaskFromWorkspace(activeWorkspace.id, id);
      setNotice("Task deleted.");
      if (isTeam && task) {
        await logActivity(activeWorkspace.id, {
          type: "task_deleted",
          actorId: uid,
          actorName: myName,
          targetId: id,
          targetTitle: task.title,
        }).catch(() => {});
        refreshActivity();
      }
    } catch {
      setTasks(backup);
      setNotice("Could not delete task.");
    }
  }

  async function handleAssignTask(taskId: string, assignedTo: string | null) {
    if (!activeWorkspace) return;
    const prev = tasks.find((t) => t.id === taskId);
    if (!prev) return;

    const nextSeenBy = assignedTo === uid ? [uid] : [];

    setTasks((c) =>
      c.map((t) =>
        t.id === taskId
          ? { ...t, assignedTo: assignedTo ?? undefined, seenBy: nextSeenBy }
          : t
      )
    );
    try {
      await assignTaskInWorkspace(activeWorkspace.id, taskId, assignedTo);
      if (assignedTo === uid) {
        await markTaskSeen(activeWorkspace.id, taskId, [], uid).catch(() => {});
      }
      setNotice(assignedTo ? "Task assigned." : "Assignment removed.");
      if (isTeam && assignedTo) {
        await logActivity(activeWorkspace.id, {
          type: "task_assigned",
          actorId: uid,
          actorName: myName,
          targetId: taskId,
          targetTitle: prev.title,
          meta: {
            assignedToName: memberMap[assignedTo] ?? "someone",
          },
        }).catch(() => {});
        refreshActivity();
      }
    } catch {
      setTasks((c) => c.map((t) => (t.id === taskId ? prev : t)));
      setNotice("Could not assign task.");
    }
  }

  async function handleAddReminder(
    title: string,
    at: string,
    recurrence: Recurrence = "none"
  ) {
    if (!activeWorkspace) return;
    const tempId = `temp-${Date.now()}`;
    const optimistic: Reminder = {
      id: tempId,
      title,
      at,
      done: false,
      createdBy: uid,
      recurrence,
    };
    setReminders((c) =>
      [...c, optimistic].sort(
        (a, b) => new Date(a.at).getTime() - new Date(b.at).getTime()
      )
    );
    try {
      const saved = await addReminderToWorkspace(
        activeWorkspace.id,
        { title, at, recurrence },
        uid
      );
      setReminders((c) =>
        c
          .map((r) => (r.id === tempId ? saved : r))
          .sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime())
      );
      setNotice("Reminder saved.");
      if (isTeam) {
        await logActivity(activeWorkspace.id, {
          type: "reminder_added",
          actorId: uid,
          actorName: myName,
          targetId: saved.id,
          targetTitle: saved.title,
        }).catch(() => {});
        refreshActivity();
      }
    } catch {
      setReminders((c) => c.filter((r) => r.id !== tempId));
      setNotice("Could not save reminder.");
    }
  }

  async function handleUpdateReminder(id: string, patch: Partial<Reminder>) {
    if (!activeWorkspace) return;
    const prev = reminders.find((r) => r.id === id);
    if (!prev) return;

    setReminders((c) => c.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    try {
      await updateReminderInWorkspace(activeWorkspace.id, id, {
        title: patch.title,
        at: patch.at,
        recurrence: patch.recurrence,
      });
      setNotice("Reminder updated.");
      if (isTeam) {
        await logActivity(activeWorkspace.id, {
          type: "reminder_updated",
          actorId: uid,
          actorName: myName,
          targetId: id,
          targetTitle: patch.title ?? prev.title,
        }).catch(() => {});
        refreshActivity();
      }
    } catch {
      setReminders((c) => c.map((r) => (r.id === id ? prev : r)));
      setNotice("Could not update reminder.");
    }
  }

  async function handleSnoozeReminder(id: string, until: string) {
    if (!activeWorkspace) return;
    const prev = reminders.find((r) => r.id === id);
    if (!prev) return;

    setReminders((c) =>
      c.map((r) => (r.id === id ? { ...r, snoozedUntil: until } : r))
    );
    try {
      await updateReminderInWorkspace(activeWorkspace.id, id, {
        snoozedUntil: until,
      });
      setNotice("Reminder snoozed.");
      if (isTeam) {
        await logActivity(activeWorkspace.id, {
          type: "reminder_snoozed",
          actorId: uid,
          actorName: myName,
          targetId: id,
          targetTitle: prev.title,
        }).catch(() => {});
        refreshActivity();
      }
    } catch {
      setReminders((c) => c.map((r) => (r.id === id ? prev : r)));
      setNotice("Could not snooze reminder.");
    }
  }

  async function handleAssignReminder(
    id: string,
    assignedTo: string | null
  ) {
    if (!activeWorkspace) return;
    const prev = reminders.find((r) => r.id === id);
    if (!prev) return;

    setReminders((c) =>
      c.map((r) =>
        r.id === id ? { ...r, assignedTo: assignedTo ?? undefined } : r
      )
    );
    try {
      await updateReminderInWorkspace(activeWorkspace.id, id, { assignedTo });
      setNotice(assignedTo ? "Reminder assigned." : "Assignment removed.");
      if (isTeam && assignedTo) {
        await logActivity(activeWorkspace.id, {
          type: "reminder_assigned",
          actorId: uid,
          actorName: myName,
          targetId: id,
          targetTitle: prev.title,
          meta: { assignedToName: memberMap[assignedTo] ?? "someone" },
        }).catch(() => {});
        refreshActivity();
      }
    } catch {
      setReminders((c) => c.map((r) => (r.id === id ? prev : r)));
      setNotice("Could not assign reminder.");
    }
  }

  async function handleToggleReminder(id: string) {
    if (!activeWorkspace) return;
    const reminder = reminders.find((r) => r.id === id);
    if (!reminder) return;
    const nextDone = !reminder.done;
    if (nextDone) markNotified(id);
    else clearNotified(id);
    setReminders((c) =>
      c.map((r) => (r.id === id ? { ...r, done: nextDone } : r))
    );
    try {
      await updateReminderInWorkspace(activeWorkspace.id, id, {
        done: nextDone,
      });
      if (isTeam && nextDone && !reminder.done) {
        await logActivity(activeWorkspace.id, {
          type: "reminder_done",
          actorId: uid,
          actorName: myName,
          targetId: id,
          targetTitle: reminder.title,
        }).catch(() => {});
        refreshActivity();
      }
    } catch {
      setReminders((c) =>
        c.map((r) => (r.id === id ? { ...r, done: reminder.done } : r))
      );
      setNotice("Could not update reminder.");
    }
  }

  async function handleDeleteReminder(id: string) {
    if (!activeWorkspace) return;
    const reminder = reminders.find((r) => r.id === id);
    const backup = reminders;
    setReminders((c) => c.filter((r) => r.id !== id));
    clearNotified(id);
    try {
      await deleteReminderFromWorkspace(activeWorkspace.id, id);
      setNotice("Reminder deleted.");
      if (isTeam && reminder) {
        await logActivity(activeWorkspace.id, {
          type: "reminder_deleted",
          actorId: uid,
          actorName: myName,
          targetId: id,
          targetTitle: reminder.title,
        }).catch(() => {});
        refreshActivity();
      }
    } catch {
      setReminders(backup);
      setNotice("Could not delete reminder.");
    }
  }

  async function handleAddNote(title: string, body: string) {
    if (!activeWorkspace) return;
    const tempId = `temp-${Date.now()}`;
    const optimistic: Note = {
      id: tempId,
      title,
      body,
      updatedAt: new Date().toISOString(),
      createdBy: uid,
      pinned: false,
    };
    setNotes((c) => [optimistic, ...c]);
    try {
      const saved = await addNoteToWorkspace(
        activeWorkspace.id,
        { title, body },
        uid
      );
      setNotes((c) => c.map((n) => (n.id === tempId ? saved : n)));
      setNotice("Note saved.");
      if (isTeam) {
        await logActivity(activeWorkspace.id, {
          type: "note_added",
          actorId: uid,
          actorName: myName,
          targetId: saved.id,
          targetTitle: saved.title,
        }).catch(() => {});
        refreshActivity();
      }
    } catch {
      setNotes((c) => c.filter((n) => n.id !== tempId));
      setNotice("Could not save note.");
    }
  }

  async function handleUpdateNote(id: string, title: string, body: string) {
    if (!activeWorkspace) return;
    const prev = notes.find((n) => n.id === id);
    if (!prev) return;
    const optimistic = {
      ...prev,
      title,
      body,
      updatedAt: new Date().toISOString(),
    };
    setNotes((c) => c.map((n) => (n.id === id ? optimistic : n)));
    try {
      await updateNoteInWorkspace(activeWorkspace.id, id, { title, body });
      setNotice("Note updated.");
      if (isTeam) {
        await logActivity(activeWorkspace.id, {
          type: "note_updated",
          actorId: uid,
          actorName: myName,
          targetId: id,
          targetTitle: title,
        }).catch(() => {});
        refreshActivity();
      }
    } catch {
      setNotes((c) => c.map((n) => (n.id === id ? prev : n)));
      setNotice("Could not update note.");
    }
  }

  async function handleTogglePin(id: string, pinned: boolean) {
    if (!activeWorkspace) return;
    const prev = notes.find((n) => n.id === id);
    if (!prev) return;
    setNotes((c) => {
      const updated = c.map((n) => (n.id === id ? { ...n, pinned } : n));
      return [...updated].sort((a, b) => {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
        return (
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
      });
    });
    try {
      await updateNoteInWorkspace(activeWorkspace.id, id, { pinned });
      setNotice(pinned ? "Note pinned." : "Note unpinned.");
      if (isTeam) {
        await logActivity(activeWorkspace.id, {
          type: pinned ? "note_pinned" : "note_unpinned",
          actorId: uid,
          actorName: myName,
          targetId: id,
          targetTitle: prev.title,
        }).catch(() => {});
        refreshActivity();
      }
    } catch {
      setNotes((c) => c.map((n) => (n.id === id ? prev : n)));
      setNotice("Could not update note.");
    }
  }

  async function handleDeleteNote(id: string) {
    if (!activeWorkspace) return;
    const note = notes.find((n) => n.id === id);
    const backup = notes;
    setNotes((c) => c.filter((n) => n.id !== id));
    try {
      await deleteNoteFromWorkspace(activeWorkspace.id, id);
      setNotice("Note deleted.");
      if (isTeam && note) {
        await logActivity(activeWorkspace.id, {
          type: "note_deleted",
          actorId: uid,
          actorName: myName,
          targetId: id,
          targetTitle: note.title,
        }).catch(() => {});
        refreshActivity();
      }
    } catch {
      setNotes(backup);
      setNotice("Could not delete note.");
    }
  }

  const remainingTasks = tasks.filter((t) => !t.done);
  const completedTasks = tasks.filter((t) => t.done).length;
  const pendingReminders = reminders.filter((r) => !r.done);

  const nextTask = useMemo(() => {
    const order: Record<Priority, number> = { high: 0, normal: 1, low: 2 };
    return [...remainingTasks].sort((a, b) => {
      const aDue = a.dueDate
        ? new Date(`${a.dueDate}T23:59:59`).getTime()
        : Infinity;
      const bDue = b.dueDate
        ? new Date(`${b.dueDate}T23:59:59`).getTime()
        : Infinity;
      const aOver = aDue < Date.now();
      const bOver = bDue < Date.now();
      if (aOver !== bOver) return aOver ? -1 : 1;
      if (order[a.priority] !== order[b.priority])
        return order[a.priority] - order[b.priority];
      return aDue - bDue;
    })[0];
  }, [remainingTasks]);

  function changeSection(name: Section) {
    setSection(name);
    setMenuOpen(false);
  }

  function openTour() {
    setTourStep(0);
    setTourOpen(true);
    changeSection(tourSteps[0].section);
  }
  function closeTour() {
    setTourOpen(false);
    setTourStep(0);
  }
  function nextStep() {
    setTourStep((s) => {
      const n = Math.min(s + 1, tourSteps.length - 1);
      changeSection(tourSteps[n].section);
      return n;
    });
  }
  function prevStep() {
    setTourStep((s) => {
      const p = Math.max(s - 1, 0);
      changeSection(tourSteps[p].section);
      return p;
    });
  }
  function goToStep(i: number) {
    setTourStep(i);
    changeSection(tourSteps[i].section);
  }

  function handleWorkspaceCreated(ws: Workspace) {
    setWorkspaces((c) => [...c, ws]);
    setActiveWorkspaceId(ws.id);
    setCreateOpen(false);
  }

  if (checking || loadingWorkspaces) return null;

  if (workspaces.length === 0) {
    return (
      <WorkspaceSetup
        uid={uid}
        myName={myName}
        onCreated={handleWorkspaceCreated}
      />
    );
  }

  if (!activeWorkspace) return null;

  return (
    <div className="relative min-h-screen bg-[var(--cream)] text-[var(--ink)]">
      <div className="flex min-h-screen">
        <Sidebar
          section={section}
          onChangeSection={changeSection}
          fullName={fullName}
          pendingReminders={pendingReminders.length}
          tourOpen={tourOpen}
          tourSection={tourSteps[tourStep]?.section ?? null}
          workspace={activeWorkspace}
          workspaces={workspaces}
          onChangeWorkspace={setActiveWorkspaceId}
          onNewWorkspace={() => setCreateOpen(true)}
          onOpenTour={openTour}
          isOwner={isOwner}
          onOpenManage={() => setManageOpen(true)}
        />

        <div className="min-w-0 flex-1">
          <Header
            section={section}
            fullName={fullName}
            currentUid={uid}
            activities={activities}
            unreadCount={unreadCount}
            onMarkActivitySeen={handleMarkActivitySeen}
            onOpenMobileMenu={() => setMenuOpen(true)}
            onOpenTour={openTour}
            onEnableNotifications={enableNotifications}
            notificationPermission={notificationPermission}
            isTeam={isTeam}
          />

          <section className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
            <WorkspacePill
              workspace={activeWorkspace}
              memberCount={members.length}
              isOwner={isOwner}
              onManage={() => setManageOpen(true)}
            />

            <InstallPrompt />

            {isTeam && section !== "Team" && (
              <TeamBanner
                workspace={activeWorkspace}
                memberCount={members.length}
                isOwner={isOwner}
                onManage={() => setManageOpen(true)}
              />
            )}

            {notice && (
              <div
                role="status"
                className="flex items-center justify-between gap-3 rounded-xl border border-[var(--teal)]/30 bg-[var(--teal)]/10 px-4 py-3 text-sm"
              >
                <span>{notice}</span>
                <button
                  onClick={() => setNotice("")}
                  aria-label="Dismiss message"
                  className="shrink-0"
                >
                  <X size={16} />
                </button>
              </div>
            )}

            {!loaded && (
              <p className="text-sm text-[var(--muted)]">
                Loading workspace data…
              </p>
            )}

            {section === "Overview" && (
              <OverviewSection
                tasks={tasks}
                notes={notes}
                remainingTasks={remainingTasks}
                completedTasks={completedTasks}
                pendingReminders={pendingReminders}
                nextTask={nextTask}
                members={members}
                isTeam={isTeam}
                memberMap={memberMap}
                onToggleTask={handleToggleTask}
                onDeleteTask={handleDeleteTask}
                onToggleReminder={handleToggleReminder}
                onDeleteReminder={handleDeleteReminder}
                onGoToTasks={() => changeSection("Tasks")}
                onGoToReminders={() => changeSection("Reminders")}
                onGoToAssistant={() => changeSection("Assistant")}
              />
            )}

            {section === "Tasks" && (
              <TasksSection
                tasks={tasks}
                isTeam={isTeam}
                isOwner={isOwner}
                uid={uid}
                memberMap={memberMap}
                members={members}
                onAddTask={handleAddTask}
                onToggleTask={handleToggleTask}
                onDeleteTask={handleDeleteTask}
                onAssignTask={handleAssignTask}
                onMoveTask={handleMoveTask}
                workspaceId={activeWorkspace.id}
                myName={myName}
              />
            )}

            {section === "Reminders" && (
              <RemindersSection
                reminders={reminders}
                isTeam={isTeam}
                isOwner={isOwner}
                uid={uid}
                memberMap={memberMap}
                members={members}
                notificationPermission={notificationPermission}
                onAddReminder={handleAddReminder}
                onUpdateReminder={handleUpdateReminder}
                onSnoozeReminder={handleSnoozeReminder}
                onAssignReminder={handleAssignReminder}
                onToggleReminder={handleToggleReminder}
                onDeleteReminder={handleDeleteReminder}
                onEnableNotifications={enableNotifications}
              />
            )}

            {section === "Assistant" && (
              <AssistantSection
                tasks={tasks}
                nextTask={nextTask}
                notes={notes}
                reminders={reminders}
                members={members}
                isTeam={isTeam}
                isOwner={isOwner}
                onAddTask={handleAddTask}
                onToggleTask={handleToggleTask}
                onDeleteTask={handleDeleteTask}
                onAssignTask={handleAssignTask}
                onAddReminder={handleAddReminder}
                onToggleReminder={handleToggleReminder}
                onDeleteReminder={handleDeleteReminder}
                onAssignReminder={handleAssignReminder}
                onAddNote={handleAddNote}
                onGoToReminders={() => changeSection("Reminders")}
              />
            )}

            {section === "Notes" && (
              <NotesSection
                notes={notes}
                isTeam={isTeam}
                memberMap={memberMap}
                onAddNote={handleAddNote}
                onUpdateNote={handleUpdateNote}
                onTogglePin={handleTogglePin}
                onDeleteNote={handleDeleteNote}
              />
            )}

            {section === "Team" && isTeam && (
              <TeamSection
                members={members}
                tasks={tasks}
                workspaceName={activeWorkspace.name}
                currentUid={uid}
                onManageTeam={() => setManageOpen(true)}
              />
            )}
          </section>
        </div>
      </div>

      <MobileMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        section={section}
        onChangeSection={changeSection}
        fullName={fullName}
        pendingReminders={pendingReminders.length}
        workspace={activeWorkspace}
        workspaces={workspaces}
        onChangeWorkspace={setActiveWorkspaceId}
        onNewWorkspace={() => setCreateOpen(true)}
        onOpenTour={openTour}
      />

      {createOpen && (
        <CreateWorkspaceModal
          uid={uid}
          currentName={myName}
          onClose={() => setCreateOpen(false)}
          onCreated={handleWorkspaceCreated}
        />
      )}

      <ManageTeamModal
        open={manageOpen}
        onClose={() => setManageOpen(false)}
        members={members}
        workspaceName={activeWorkspace.name}
        workspaceCode={activeWorkspace.workspaceCode}
        workspaceId={activeWorkspace.id}
        currentUid={uid}
        currentName={myName}
        isOwner={isOwner}
        onRename={handleRenameWorkspace}
        onRemoveMember={handleRemoveMember}
      />

      <TourModal
        open={tourOpen}
        step={tourStep}
        onClose={closeTour}
        onNext={nextStep}
        onPrev={prevStep}
        onGoToStep={goToStep}
      />
    </div>
  );
}