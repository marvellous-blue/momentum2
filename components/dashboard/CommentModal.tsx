"use client";

import { useEffect, useState, useRef } from "react";
import { X, Send, Loader2 } from "lucide-react";
import type { Task, TaskComment } from "@/lib/dashboard/types";
import { loadTaskComments, addTaskComment, logActivity } from "@/lib/dashboard/firestore";

export function CommentModal({
  open,
  onClose,
  task,
  workspaceId,
  uid,
  myName,
  isTeam,
}: {
  open: boolean;
  onClose: () => void;
  task: Task | null;
  workspaceId: string;
  uid: string;
  myName: string;
  isTeam: boolean;
}) {
  const [comments, setComments] = useState<TaskComment[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && task) {
      setLoading(true);
      loadTaskComments(workspaceId, task.id)
        .then(setComments)
        .catch(() => {})
        .finally(() => setLoading(false));
    } else {
      setComments([]);
      setText("");
    }
  }, [open, task, workspaceId]);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [comments, open]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!task || !text.trim() || sending) return;

    setSending(true);
    const newText = text.trim();
    setText("");

    try {
      const newComment = await addTaskComment(workspaceId, task.id, newText, uid, myName);
      setComments((prev) => [...prev, newComment]);

      // LOG ACTIVITY IF IT'S A TEAM WORKSPACE
      if (isTeam) {
        await logActivity(workspaceId, {
          type: "comment_added",
          actorId: uid,
          actorName: myName,
          targetId: task.id,
          targetTitle: task.title,
          meta: { commentText: newText },
        }).catch(() => {});
      }

    } catch {
      setText(newText);
    } finally {
      setSending(false);
    }
  }

  if (!open || !task) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative flex h-full max-h-[600px] w-full max-w-lg flex-col rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--deep-blue)]/10 px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--teal)]">Comments</p>
            <h2 className="mt-1 line-clamp-1 text-lg font-semibold text-[var(--deep-blue)]">{task.title}</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--ink)]/5"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[var(--cream)]/30">
          {loading ? (
            <div className="flex h-full items-center justify-center">
              <Loader2 className="animate-spin text-[var(--teal)]" size={24} />
            </div>
          ) : comments.length === 0 ? (
            <p className="py-10 text-center text-sm text-[var(--muted)]">
              No comments yet. Start the conversation!
            </p>
          ) : (
            comments.map((c) => {
              const isMe = c.createdBy === uid;
              return (
                <div key={c.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                  <div className="mb-1 flex items-center gap-2 text-[10px] text-[var(--muted)]">
                    <span className="font-semibold">{isMe ? "You" : c.createdByName}</span>
                    <span>•</span>
                    <span>{new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                      isMe
                        ? "bg-[var(--deep-blue)] text-white rounded-tr-sm"
                        : "bg-white border border-[var(--deep-blue)]/10 text-[var(--ink)] rounded-tl-sm"
                    }`}
                  >
                    {c.text}
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={handleSubmit} className="border-t border-[var(--deep-blue)]/10 p-4">
          <div className="flex gap-2">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Write a comment..."
              className="min-w-0 flex-1 rounded-xl border border-[var(--deep-blue)]/15 bg-[var(--cream)]/50 px-4 py-3 text-sm outline-none focus:border-[var(--teal)] focus:bg-white"
            />
            <button
              type="submit"
              disabled={!text.trim() || sending}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--teal)] text-white disabled:opacity-50"
            >
              {sending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}