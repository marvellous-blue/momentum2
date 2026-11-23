"use client";

import { FormEvent, useState } from "react";
import { Trash2, User } from "lucide-react";
import type { Note } from "@/lib/dashboard/types";
import { formatDate } from "@/lib/dashboard/utils";
import { PageIntro, EmptyState } from "./ui";

export function NotesSection({
  notes,
  isTeam,
  memberMap,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
}: {
  notes: Note[];
  isTeam: boolean;
  memberMap: Record<string, string>;
  onAddNote: (title: string, body: string) => void;
  onUpdateNote: (id: string, title: string, body: string) => void;
  onDeleteNote: (id: string) => void;
}) {
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [error, setError] = useState("");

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

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="YOUR NOTES"
        title="Keep your ideas somewhere safe."
        description={
          isTeam
            ? "Shared notes are visible to everyone in the workspace. Good for meeting notes, client info, and project context."
            : "Save ideas, thoughts, and information you want to return to later."
        }
      />

      <form
        onSubmit={submit}
        className="space-y-3 rounded-2xl border border-[var(--deep-blue)]/10 p-4 sm:p-5"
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

      {notes.length === 0 ? (
        <EmptyState message="No notes saved yet. Your first idea can start here." />
      ) : isTeam ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => (
            <article
              key={note.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[var(--deep-blue)]/10 bg-white"
            >
              <header className="flex items-start justify-between gap-2 border-b border-[var(--deep-blue)]/10 bg-[var(--deep-blue)]/5 px-4 py-3">
                <h3 className="min-w-0 flex-1 break-words text-sm font-semibold">
                  {note.title}
                </h3>
                <button
                  onClick={() => onDeleteNote(note.id)}
                  aria-label={`Delete ${note.title}`}
                  className="shrink-0 rounded-lg p-1 text-[var(--muted)] hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 size={15} />
                </button>
              </header>

              <p className="flex-1 whitespace-pre-wrap break-words px-4 py-3 text-sm leading-6 text-[var(--ink)]/80">
                {note.body}
              </p>

              <footer className="flex items-center justify-between gap-2 border-t border-[var(--deep-blue)]/10 px-4 py-2.5">
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-xs text-[var(--muted)]">
                    {formatDate(note.updatedAt)}
                  </span>
                  {note.createdBy && (
                    <span className="inline-flex items-center gap-1 text-[10px] text-[var(--muted)]">
                      <User size={10} />
                      {creatorName(note.createdBy)}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => editNote(note)}
                  className="text-xs font-medium text-[var(--teal)] hover:underline"
                >
                  Edit
                </button>
              </footer>
            </article>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {notes.map((note) => (
            <article
              key={note.id}
              className="rounded-2xl border border-[var(--deep-blue)]/10 p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-semibold">{note.title}</h3>
                <button
                  onClick={() => onDeleteNote(note.id)}
                  aria-label={`Delete ${note.title}`}
                  className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-[var(--muted)]">
                {note.body}
              </p>
              <div className="mt-5 flex items-center justify-between gap-3 border-t border-[var(--deep-blue)]/10 pt-3">
                <span className="text-xs text-[var(--muted)]">
                  Updated {formatDate(note.updatedAt)}
                </span>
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