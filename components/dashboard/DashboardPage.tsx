"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { X } from "lucide-react";

import type {
  Note,
  Priority,
  Reminder,
  Section,
  Task,
  Workspace,
  WorkspaceMember,
} from "@/lib/dashboard/types";
import { TOUR_SEEN_KEY, tourSteps } from "@/lib/dashboard/constants";
import {
  getUserWorkspaces,
  loadTasks,
  loadReminders,
  loadNotes,
  addTaskToWorkspace,
  updateTaskInWorkspace,
  deleteTaskFromWorkspace,
  addReminderToWorkspace,
  updateReminderInWorkspace,
  deleteReminderFromWorkspace,
  addNoteToWorkspace,
  updateNoteInWorkspace,
  deleteNoteFromWorkspace,
  getWorkspaceMembers,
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
import { TeamBanner } from "./TeamBanner";
import { ManageTeamModal } from "./ManageTeamModal";
import { useNotifications } from "./Notification";
import { WorkspaceSetup } from "./WorkspaceSetup";
import { CreateWorkspaceModal } from "./CreateWorkspaceModal";

export default function DashboardPage() {
  const [section, setSection] = useState<Section>("Overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);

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

  const memberMap = useMemo(() => {
    const map: Record<string, string> = {};
    members.forEach((m) => {
      map[m.uid] = m.name;
    });
    return map;
  }, [members]);

  const { enableNotifications, markNotified, clearNotified } = useNotifications({
    reminders,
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
    if (!activeWorkspace) return;

    let cancelled = false;
    setLoaded(false);
    setTasks([]);
    setReminders([]);
    setNotes([]);
    setMembers([]);

    (async () => {
      try {
        const [t, r, n, mem] = await Promise.all([
          loadTasks(activeWorkspace.id),
          loadReminders(activeWorkspace.id),
          loadNotes(activeWorkspace.id),
          getWorkspaceMembers(activeWorkspace.id),
        ]);
        if (cancelled) return;
        setTasks(t);
        setReminders(r);
        setNotes(n);
        setMembers(mem);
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
  }, [activeWorkspace?.id]);

  async function handleAddTask(
    title: string,
    priority: Priority,
    dueDate: string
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
    };
    setTasks((c) => [optimistic, ...c]);

    try {
      const saved = await addTaskToWorkspace(
        activeWorkspace.id,
        { title, priority, dueDate },
        uid
      );
      setTasks((c) => c.map((t) => (t.id === tempId ? saved : t)));
      setNotice("Task added.");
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
    setTasks((c) => c.map((t) => (t.id === id ? { ...t, done: nextDone } : t)));
    try {
      await updateTaskInWorkspace(activeWorkspace.id, id, { done: nextDone });
    } catch {
      setTasks((c) =>
        c.map((t) => (t.id === id ? { ...t, done: task.done } : t))
      );
      setNotice("Could not update task.");
    }
  }

  async function handleDeleteTask(id: string) {
    if (!activeWorkspace) return;
    const backup = tasks;
    setTasks((c) => c.filter((t) => t.id !== id));
    try {
      await deleteTaskFromWorkspace(activeWorkspace.id, id);
      setNotice("Task deleted.");
    } catch {
      setTasks(backup);
      setNotice("Could not delete task.");
    }
  }

  async function handleAddReminder(title: string, at: string) {
    if (!activeWorkspace) return;
    const tempId = `temp-${Date.now()}`;
    const optimistic: Reminder = {
      id: tempId,
      title,
      at,
      done: false,
      createdBy: uid,
    };
    setReminders((c) =>
      [...c, optimistic].sort(
        (a, b) => new Date(a.at).getTime() - new Date(b.at).getTime()
      )
    );
    try {
      const saved = await addReminderToWorkspace(
        activeWorkspace.id,
        { title, at },
        uid
      );
      setReminders((c) =>
        c
          .map((r) => (r.id === tempId ? saved : r))
          .sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime())
      );
      setNotice("Reminder saved.");
    } catch {
      setReminders((c) => c.filter((r) => r.id !== tempId));
      setNotice("Could not save reminder.");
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
    } catch {
      setReminders((c) =>
        c.map((r) => (r.id === id ? { ...r, done: reminder.done } : r))
      );
      setNotice("Could not update reminder.");
    }
  }

  async function handleDeleteReminder(id: string) {
    if (!activeWorkspace) return;
    const backup = reminders;
    setReminders((c) => c.filter((r) => r.id !== id));
    clearNotified(id);
    try {
      await deleteReminderFromWorkspace(activeWorkspace.id, id);
      setNotice("Reminder deleted.");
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
    } catch {
      setNotes((c) => c.map((n) => (n.id === id ? prev : n)));
      setNotice("Could not update note.");
    }
  }

  async function handleDeleteNote(id: string) {
    if (!activeWorkspace) return;
    const backup = notes;
    setNotes((c) => c.filter((n) => n.id !== id));
    try {
      await deleteNoteFromWorkspace(activeWorkspace.id, id);
      setNotice("Note deleted.");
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
    return <WorkspaceSetup uid={uid} onCreated={handleWorkspaceCreated} />;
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
        />

        <div className="min-w-0 flex-1">
          <Header
            section={section}
            fullName={fullName}
            onOpenMobileMenu={() => setMenuOpen(true)}
            onOpenTour={openTour}
            onEnableNotifications={enableNotifications}
            notificationPermission={notificationPermission}
          />

          <section className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
            {isTeam && (
              <TeamBanner
                workspace={activeWorkspace}
                memberCount={members.length}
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
                memberMap={memberMap}
                onAddTask={handleAddTask}
                onToggleTask={handleToggleTask}
                onDeleteTask={handleDeleteTask}
              />
            )}

            {section === "Reminders" && (
              <RemindersSection
                reminders={reminders}
                isTeam={isTeam}
                memberMap={memberMap}
                notificationPermission={notificationPermission}
                onAddReminder={handleAddReminder}
                onToggleReminder={handleToggleReminder}
                onDeleteReminder={handleDeleteReminder}
                onEnableNotifications={enableNotifications}
              />
            )}

            {section === "Assistant" && (
              <AssistantSection
                tasks={tasks}
                nextTask={nextTask}
                onAddTask={handleAddTask}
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
                onDeleteNote={handleDeleteNote}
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