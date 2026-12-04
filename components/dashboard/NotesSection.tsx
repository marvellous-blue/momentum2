"use client";

import { FormEvent, useMemo, useState } from "react";
import { Trash2, User, Pin, PinOff, Search } from "lucide-react";
import type { Note } from "@/lib/dashboard/types";
import { formatDate } from "@/lib/dashboard/utils";
import { PageIntro, EmptyState } from "./ui";

export function NotesSection({
  notes,
  isTeam,
  memberMap,
  onAddNote,
  onUpdateNote,
  onTogglePin,
  onDeleteNote,
}: {
  notes: Note[];
  isTeam: boolean;
  memberMap: Record<string, string>;
  onAddNote: (title: string, body: string) => void;
  onUpdateNote: (id: string, title: string, body: string) => void;
  onTogglePin: (id: string, pinned: boolean) => void;
  onDeleteNote: (id: string) => void;
}) {
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const title = noteTitle.trim();
    const body = noteBody.trim();
    if (!title || !body) {
      setError("Enter a note title and some text.");
      return;
    }
    setError("");

    if (editingNoteId) onUpdateNote(editingNoteId, title, body);
    else onAddNote(title, body);

    setEditingNoteId(null);
    setNoteTitle("");
    setNoteBody("");
  }

  function editNote(note: Note) {
    setEditingNoteId(note.id);
    setNoteTitle(note.title);
    setNoteBody(note.body);
  }

  const creatorName = (uid?: string) =>
    uid ? memberMap[uid] ?? "Unknown" : "Unknown";

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return notes;
    return notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.body.toLowerCase().includes(q)
    );
  }, [notes, search]);

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="YOUR NOTES"
        title="Keep your ideas somewhere safe."
        description={
          isTeam
            ? "Shared notes are visible to everyone in the workspace. Pin the most important ones to the top."
            : "Save ideas, thoughts, and information you want to return to later."
        }
      />

      <form
        onSubmit={submit}
        className="space-y-3 rounded-2xl border border-[var(--deep-blue)]/10 bg-white p-4 shadow-sm sm:p-5"
      >
        <input
          value={noteTitle}
          onChange={(e) => setNoteTitle(e.target.value)}
          placeholder="Note title"
          required
          className="w-full rounded-xl border border-[var(--deep-blue)]/15 px-3 py-3 text-sm outline-none focus:border-[var(--teal)]"
        />
        <textarea
          value={noteBody}
          onChange={(e) => setNoteBody(e.target.value)}
          placeholder="Write your idea here..."
          required
          rows={5}
          className="w-full resize-y rounded-xl border border-[var(--deep-blue)]/15 px-3 py-3 text-sm leading-6 outline-none focus:border-[var(--teal)]"
        />
        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            className="rounded-xl bg-[var(--deep-blue)] px-4 py-3 text-sm text-white"
          >
            {editingNoteId ? "Update note" : "Save note"}
          </button>
          {editingNoteId && (
            <button
              type="button"
              onClick={() => {
                setEditingNoteId(null);
                setNoteTitle("");
                setNoteBody("");
              }}
              className="rounded-xl border border-[var(--deep-blue)]/15 px-4 py-3 text-sm"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex items-center gap-2 rounded-xl border border-[var(--deep-blue)]/10 bg-white px-3">
        <Search size={17} className="text-[var(--muted)]" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search notes..."
          className="w-full bg-transparent py-3 text-sm outline-none"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          message={
            search
              ? "No notes match your search."
              : "No notes saved yet. Your first idea can start here."
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((note) => (
            <article
              key={note.id}
              className={`relative rounded-2xl border bg-white p-5 shadow-sm ${
                note.pinned
                  ? "border-[var(--teal)]/40 ring-1 ring-[var(--teal)]/20"
                  : "border-[var(--deep-blue)]/10"
              }`}
            >
              {note.pinned && (
                <span className="absolute right-12 top-3 inline-flex items-center gap-1 rounded-full bg-[var(--teal)]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--teal)]">
                  <Pin size={10} />
                  Pinned
                </span>
              )}
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold">{note.title}</h3>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onTogglePin(note.id, !note.pinned)}
                    aria-label={note.pinned ? "Unpin note" : "Pin note"}
                    className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--teal)]/10 hover:text-[var(--teal)]"
                  >
                    {note.pinned ? <PinOff size={16} /> : <Pin size={16} />}
                  </button>
                  <button
                    onClick={() => onDeleteNote(note.id)}
                    aria-label={`Delete ${note.title}`}
                    className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-[var(--muted)]">
                {note.body}
              </p>
              <div className="mt-5 flex items-center justify-between gap-3 border-t border-[var(--deep-blue)]/10 pt-3">
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-xs text-[var(--muted)]">
                    Updated {formatDate(note.updatedAt)}
                  </span>
                  {isTeam && note.createdBy && (
                    <span className="inline-flex items-center gap-1 text-[10px] text-[var(--muted)]">
                      <User size={10} />
                      {creatorName(note.createdBy)}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => editNote(note)}
                  className="text-sm text-[var(--teal)] hover:underline"
                >
                  Edit note
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}