"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  Check,
  Circle,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UserPlus,
  UserCheck,
  X,
  Sun,
  Calendar,
  Inbox,
  MessageSquare,
  List,
  Columns3,
} from "lucide-react";
import type {
  Priority,
  Recurrence,
  Task,
  TaskStatus,
  WorkspaceMember,
} from "@/lib/dashboard/types";
import { getPriorityLabel } from "@/lib/dashboard/utils";
import { PageIntro, EmptyState } from "./ui";
import { AssignTaskModal } from "./AssignTaskModal";
import { CommentModal } from "./CommentModal";
import { BoardView } from "./BoardView";

const priorityOrder: Record<Priority, number> = { high: 0, normal: 1, low: 2 };

function recurrenceLabel(r?: Recurrence) {
  if (!r || r === "none") return null;
  if (r === "daily") return "Daily";
  if (r === "weekly") return "Weekly";
  if (r === "monthly") return "Monthly";
  return null;
}

function getTaskGroup(task: Task) {
  if (task.done) return "completed";
  if (!task.dueDate) return "no-date";

  const now = new Date();
  const todayEnd = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59
  );
  const due = new Date(`${task.dueDate}T23:59:59`);

  if (due < now) return "overdue";
  if (due <= todayEnd) return "today";

  return "later";
}

type ViewMode = "list" | "board";

export function TasksSection({
  tasks,
  isTeam,
  isOwner,
  uid,
  memberMap,
  members,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onAssignTask,
  onMoveTask,
  workspaceId,
  myName,
}: {
  tasks: Task[];
  isTeam: boolean;
  isOwner: boolean;
  uid: string;
  memberMap: Record<string, string>;
  members: WorkspaceMember[];
  onAddTask: (
    title: string,
    priority: Priority,
    dueDate: string,
    recurrence: Recurrence
  ) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onAssignTask: (taskId: string, assignedTo: string | null) => void;
  onMoveTask: (id: string, status: TaskStatus) => void;
  workspaceId: string;
  myName: string;
}) {
  const [formOpen, setFormOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskPriority, setTaskPriority] = useState<Priority>("normal");
  const [taskDueDate, setTaskDueDate] = useState("");
  const [taskRecurrence, setTaskRecurrence] = useState<Recurrence>("none");
  const [taskSearch, setTaskSearch] = useState("");
  const [assignTask, setAssignTask] = useState<Task | null>(null);
  const [commentTask, setCommentTask] = useState<Task | null>(null);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [view, setView] = useState<ViewMode>("list");

  const groupedTasks = useMemo(() => {
    const searchFiltered = tasks.filter((t) =>
      t.title.toLowerCase().includes(taskSearch.toLowerCase())
    );

    const groups = {
      overdue: [] as Task[],
      today: [] as Task[],
      later: [] as Task[],
      "no-date": [] as Task[],
      completed: [] as Task[],
    };

    searchFiltered.forEach((task) => {
      const group = getTaskGroup(task);
      groups[group as keyof typeof groups].push(task);
    });

    const sortFn = (a: Task, b: Task) => {
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }
      const aDue = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
      const bDue = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
      return aDue - bDue;
    };

    groups.overdue.sort(sortFn);
    groups.today.sort(sortFn);
    groups.later.sort(sortFn);
    groups["no-date"].sort(sortFn);
    groups.completed.sort(
      (a, b) => (b.completedAt || 0) - (a.completedAt || 0)
    );

    return groups;
  }, [tasks, taskSearch]);

  const boardTasks = useMemo(() => {
    if (!taskSearch) return tasks;
    return tasks.filter((t) =>
      t.title.toLowerCase().includes(taskSearch.toLowerCase())
    );
  }, [tasks, taskSearch]);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const title = taskTitle.trim();
    if (!title) return;
    onAddTask(title, taskPriority, taskDueDate, taskRecurrence);
    setTaskTitle("");
    setTaskPriority("normal");
    setTaskDueDate("");
    setTaskRecurrence("none");
    setFormOpen(false);
  }

  function openAssign(task: Task) {
    if (!isTeam || !isOwner) return;
    setAssignTask(task);
    setMenuOpenId(null);
  }

  function openComments(task: Task) {
    setCommentTask(task);
    setMenuOpenId(null);
  }

  function handleDelete(id: string) {
    onDeleteTask(id);
    setMenuOpenId(null);
  }

  function handleToggle(id: string) {
    onToggleTask(id);
    setMenuOpenId(null);
  }

  const renderGroup = (
    title: string,
    groupTasks: Task[],
    icon: React.ReactNode,
    hideIfEmpty = true
  ) => {
    if (hideIfEmpty && groupTasks.length === 0) return null;
    return (
      <div className="space-y-3 pt-6 first:pt-0">
        <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[var(--muted)]">
          {icon}
          {title}{" "}
          <span className="text-[var(--teal)]">({groupTasks.length})</span>
        </h3>
        {groupTasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            isTeam={isTeam}
            isOwner={isOwner}
            uid={uid}
            memberMap={memberMap}
            menuOpen={menuOpenId === task.id}
            onToggleMenu={() =>
              setMenuOpenId((id) => (id === task.id ? null : task.id))
            }
            onToggle={() => handleToggle(task.id)}
            onDelete={() => handleDelete(task.id)}
            onAssign={() => openAssign(task)}
            onComment={() => openComments(task)}
          />
        ))}
      </div>
    );
  };

  const totalToday = groupedTasks.overdue.length + groupedTasks.today.length;

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="YOUR TASK LIST"
        title="Make progress, one task at a time."
        description={
          isTeam
            ? isOwner
              ? "Shared with your team. Assign work so everyone knows what to do."
              : "Shared with your team. See what's yours and what's open."
            : "Add deadlines and priorities. Momentum uses them to suggest what you might want to do next."
        }
      />

      {/* View toggle */}
      <div className="flex items-center justify-end">
        <div className="inline-flex rounded-xl border border-[var(--deep-blue)]/15 bg-white p-1">
          <button
            onClick={() => setView("list")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              view === "list"
                ? "bg-[var(--deep-blue)] text-white"
                : "text-[var(--muted)] hover:bg-[var(--deep-blue)]/5"
            }`}
          >
            <List size={14} />
            List
          </button>
          <button
            onClick={() => setView("board")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              view === "board"
                ? "bg-[var(--deep-blue)] text-white"
                : "text-[var(--muted)] hover:bg-[var(--deep-blue)]/5"
            }`}
          >
            <Columns3 size={14} />
            Board
          </button>
        </div>
      </div>

      {!formOpen ? (
        <button
          onClick={() => setFormOpen(true)}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--deep-blue)]/25 bg-[var(--cream)]/50 px-4 py-4 text-sm font-medium text-[var(--muted)] transition hover:bg-[var(--cream)] hover:text-[var(--ink)]"
        >
          <Plus size={18} />
          New task
        </button>
      ) : (
        <form
          onSubmit={submit}
          className="space-y-3 rounded-2xl border border-[var(--deep-blue)]/15 bg-white p-4 shadow-sm sm:p-5"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">New task</p>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="Close form"
              className="rounded-lg p-1 text-[var(--muted)] hover:bg-[var(--ink)]/5"
            >
              <X size={16} />
            </button>
          </div>
          <input
            autoFocus
            value={taskTitle}
            onChange={(e) => setTaskTitle(e.target.value)}
            placeholder="What needs to get done?"
            required
            className="w-full rounded-xl border border-[var(--deep-blue)]/15 px-3 py-3 text-sm outline-none focus:border-[var(--teal)]"
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <select
              value={taskPriority}
              onChange={(e) => setTaskPriority(e.target.value as Priority)}
              className="rounded-xl border border-[var(--deep-blue)]/15 bg-white px-3 py-3 text-sm outline-none focus:border-[var(--teal)]"
            >
              <option value="high">High priority</option>
              <option value="normal">Normal priority</option>
              <option value="low">Low priority</option>
            </select>
            <input
              type="date"
              value={taskDueDate}
              onChange={(e) => setTaskDueDate(e.target.value)}
              className="rounded-xl border border-[var(--deep-blue)]/15 bg-white px-3 py-3 text-sm outline-none focus:border-[var(--teal)]"
            />
            <select
              value={taskRecurrence}
              onChange={(e) =>
                setTaskRecurrence(e.target.value as Recurrence)
              }
              className="rounded-xl border border-[var(--deep-blue)]/15 bg-white px-3 py-3 text-sm outline-none focus:border-[var(--teal)]"
            >
              <option value="none">Doesn&apos;t repeat</option>
              <option value="daily">Repeats daily</option>
              <option value="weekly">Repeats weekly</option>
              <option value="monthly">Repeats monthly</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-xl border border-[var(--deep-blue)]/15 px-4 py-2.5 text-sm hover:bg-[var(--cream)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--deep-blue)] px-4 py-2.5 text-sm text-white hover:opacity-90"
            >
              <Plus size={16} />
              Add task
            </button>
          </div>
        </form>
      )}

      <div className="flex items-center gap-2 rounded-xl border border-[var(--deep-blue)]/10 bg-white px-3">
        <Search size={17} className="text-[var(--muted)]" />
        <input
          value={taskSearch}
          onChange={(e) => setTaskSearch(e.target.value)}
          placeholder="Find a task..."
          className="w-full bg-transparent py-3 text-sm outline-none"
        />
      </div>

      {!taskSearch && totalToday > 0 && view === "list" && (
        <div className="rounded-2xl border border-[var(--teal)]/20 bg-[var(--mint)]/20 p-5">
          <div className="flex items-center gap-2 text-[var(--teal)]">
            <Sun size={20} />
            <h3 className="text-lg font-semibold text-[var(--deep-blue)]">
              Today's Focus
            </h3>
          </div>
          <p className="mt-1 text-sm text-[var(--deep-blue)]/70">
            You have {totalToday} {totalToday === 1 ? "task" : "tasks"} that
            need your attention today.
          </p>
        </div>
      )}

      {tasks.length === 0 ? (
        <div className="rounded-2xl border border-[var(--deep-blue)]/10 bg-[var(--cream)] p-4 sm:p-5">
          <EmptyState message="No tasks yet. Add one above." />
        </div>
      ) : view === "list" ? (
        <div className="pb-10">
          {renderGroup(
            "Overdue",
            groupedTasks.overdue,
            <Calendar size={16} className="text-red-500" />
          )}
          {renderGroup(
            "Today",
            groupedTasks.today,
            <Sun size={16} className="text-[var(--teal)]" />
          )}
          {renderGroup("Later", groupedTasks.later, <Calendar size={16} />)}
          {renderGroup(
            "No Due Date",
            groupedTasks["no-date"],
            <Inbox size={16} />
          )}
          {renderGroup(
            "Completed",
            groupedTasks.completed,
            <Check size={16} />
          )}
        </div>
      ) : (
        <BoardView
          tasks={boardTasks}
          memberMap={memberMap}
          onMoveTask={onMoveTask}
          onDeleteTask={handleDelete}
          onComment={openComments}
          onToggle={handleToggle}
        />
      )}

      <AssignTaskModal
        open={!!assignTask}
        task={assignTask}
        members={members}
        onClose={() => setAssignTask(null)}
        onAssign={onAssignTask}
      />

      <CommentModal
        open={!!commentTask}
        task={commentTask}
        onClose={() => setCommentTask(null)}
        workspaceId={workspaceId}
        uid={uid}
        myName={myName}
        isTeam={isTeam}
      />
    </div>
  );
}

function TaskCard({
  task,
  isTeam,
  isOwner,
  uid,
  memberMap,
  menuOpen,
  onToggleMenu,
  onToggle,
  onDelete,
  onAssign,
  onComment,
}: {
  task: Task;
  isTeam: boolean;
  isOwner: boolean;
  uid: string;
  memberMap: Record<string, string>;
  menuOpen: boolean;
  onToggleMenu: () => void;
  onToggle: () => void;
  onDelete: () => void;
  onAssign: () => void;
  onComment: () => void;
}) {
  const overdue =
    !task.done &&
    task.dueDate &&
    new Date(`${task.dueDate}T23:59:59`).getTime() < Date.now();

  const creatorName = task.createdBy
    ? memberMap[task.createdBy] ?? "Member"
    : null;
  const assigneeName = task.assignedTo
    ? memberMap[task.assignedTo] ?? "Member"
    : null;
  const assignedToMe = task.assignedTo === uid;

  const seenBy = task.seenBy ?? [];
  const assigneeHasSeen = task.assignedTo
    ? seenBy.includes(task.assignedTo)
    : false;

  const recur = recurrenceLabel(task.recurrence);

  return (
    <div
      className={`rounded-2xl border border-[var(--deep-blue)]/10 bg-white p-4 shadow-sm transition-all sm:p-5 ${
        task.done ? "opacity-60" : ""
      }`}
    >
      <div className="flex items-start gap-3">
        <button
          onClick={onToggle}
          aria-label={task.done ? "Mark incomplete" : "Complete task"}
          className={`mt-0.5 shrink-0 ${
            task.done
              ? "text-[var(--teal)]"
              : "text-[var(--deep-blue)]/40 hover:text-[var(--teal)]"
          }`}
        >
          {task.done ? <Check size={22} /> : <Circle size={22} />}
        </button>

        <div className="min-w-0 flex-1">
          <p
            className={`break-words text-base font-medium ${
              task.done ? "text-[var(--muted)] line-through" : ""
            }`}
          >
            {task.title}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium ${
                task.priority === "high"
                  ? "bg-red-50 text-red-700"
                  : task.priority === "low"
                    ? "bg-[var(--teal)]/10 text-[var(--teal)]"
                    : "bg-[var(--deep-blue)]/5 text-[var(--ink)]"
              }`}
            >
              {getPriorityLabel(task.priority)}
            </span>
            {task.dueDate ? (
              <span className={overdue ? "font-medium text-red-600" : ""}>
                {overdue ? "Overdue · " : "Due "}
                {new Date(`${task.dueDate}T23:59:59`).toLocaleDateString(
                  undefined,
                  { day: "numeric", month: "short" }
                )}
              </span>
            ) : (
              <span>No due date</span>
            )}
            {recur && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--deep-blue)]/10 px-2 py-0.5 font-medium text-[var(--deep-blue)]">
                <RefreshCw size={10} />
                {recur}
              </span>
            )}
          </div>
        </div>

        <div className="relative flex shrink-0 items-center gap-1">
          <button
            onClick={onComment}
            className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--deep-blue)]/5"
            title="Comments"
          >
            <MessageSquare size={16} />
          </button>

          <button
            onClick={onToggleMenu}
            aria-label="Task menu"
            className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--deep-blue)]/5"
          >
            <MoreHorizontal size={18} />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-9 z-20 w-44 overflow-hidden rounded-xl border border-[var(--deep-blue)]/10 bg-white shadow-lg">
              {isTeam && isOwner && (
                <button
                  onClick={onAssign}
                  className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm hover:bg-[var(--deep-blue)]/5"
                >
                  <UserPlus size={14} />
                  {task.assignedTo ? "Reassign" : "Assign"}
                </button>
              )}
              <button
                onClick={onToggle}
                className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm hover:bg-[var(--deep-blue)]/5"
              >
                <Check size={14} />
                {task.done ? "Mark incomplete" : "Mark done"}
              </button>
              <button
                onClick={onDelete}
                className="flex w-full items-center gap-2 border-t border-[var(--deep-blue)]/10 px-3 py-2.5 text-left text-sm text-red-600 hover:bg-red-50"
              >
                <Trash2 size={14} />
                Delete task
              </button>
            </div>
          )}
        </div>
      </div>

      {isTeam && (creatorName || assigneeName || isOwner) && (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--deep-blue)]/10 pt-3 text-xs">
          {creatorName && (
            <span className="inline-flex items-center gap-1.5 text-[var(--muted)]">
              <span className="text-[10px] uppercase tracking-wider">
                Created by
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-[var(--ink)]">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--deep-blue)]/10 text-[10px] font-semibold">
                  {creatorName.charAt(0).toUpperCase()}
                </span>
                {creatorName}
              </span>
            </span>
          )}

          {(creatorName || assigneeName) && (
            <span className="text-[var(--muted)]">→</span>
          )}

          {assigneeName ? (
            <div className="inline-flex flex-wrap items-center gap-2">
              <button
                disabled={!isOwner}
                onClick={onAssign}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1 ${
                  assignedToMe
                    ? "bg-[var(--teal)]/10"
                    : "bg-[var(--deep-blue)]/5"
                } ${isOwner ? "hover:bg-[var(--deep-blue)]/10" : ""}`}
              >
                <span className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
                  Assigned to
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-medium ${
                    assignedToMe ? "text-[var(--teal)]" : "text-[var(--ink)]"
                  }`}
                >
                  <UserCheck size={12} />
                  {assignedToMe ? "You" : assigneeName}
                </span>
              </button>

              {(isOwner || assignedToMe) && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                    assigneeHasSeen
                      ? "bg-[var(--teal)]/10 text-[var(--teal)]"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {assigneeHasSeen ? "Seen" : "Not seen yet"}
                </span>
              )}
            </div>
          ) : isOwner ? (
            <button
              onClick={onAssign}
              className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[var(--deep-blue)]/25 px-2.5 py-1 text-[var(--muted)] hover:bg-[var(--deep-blue)]/5"
            >
              <UserPlus size={12} />
              Assign to someone
            </button>
          ) : (
            <span className="inline-flex items-center gap-1 text-[var(--muted)]">
              <span className="text-[10px] uppercase tracking-wider">
                Assigned to
              </span>
              <span className="italic">Unassigned</span>
            </span>
          )}
        </div>
      )}
    </div>
  );
}