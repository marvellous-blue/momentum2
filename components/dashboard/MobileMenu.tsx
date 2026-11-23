"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import {
  ArrowRight,
  Check,
  Copy,
  Plus,
  Sparkles,
  X,
} from "lucide-react";
import type { Section, Workspace } from "@/lib/dashboard/types";
import { navigation } from "@/lib/dashboard/constants";

export function MobileMenu({
  open,
  onClose,
  section,
  onChangeSection,
  fullName,
  pendingReminders,
  workspace,
  workspaces,
  onChangeWorkspace,
  onNewWorkspace,
  onOpenTour,
}: {
  open: boolean;
  onClose: () => void;
  section: Section;
  onChangeSection: (s: Section) => void;
  fullName: string;
  pendingReminders: number;
  workspace: Workspace;
  workspaces: Workspace[];
  onChangeWorkspace: (id: string) => void;
  onNewWorkspace: () => void;
  onOpenTour: () => void;
}) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(workspace.workspaceCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {}
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[55] flex lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
    >
      {/* backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* drawer */}
      <div className="relative ml-auto flex h-full w-[85%] max-w-sm flex-col overflow-y-auto bg-white p-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
            Menu
          </p>
          <button
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--ink)]/5"
          >
            <X size={20} />
          </button>
        </div>

        {/* Workspace */}
        <div className="mt-5">
          <p className="mb-2 px-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
            Workspace
          </p>
          <select
            value={workspace.id}
            onChange={(e) => {
              onChangeWorkspace(e.target.value);
              onClose();
            }}
            className="w-full rounded-xl border border-[var(--deep-blue)]/15 bg-white px-3 py-2.5 text-sm outline-none focus:border-[var(--teal)]"
          >
            {workspaces.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name} {w.type === "team" ? "· team" : ""}
              </option>
            ))}
          </select>

          {workspace.type === "team" && (
            <button
              onClick={copyCode}
              className="mt-2 flex w-full items-center gap-2 rounded-lg border border-dashed border-[var(--teal)] bg-[var(--teal)]/5 px-2.5 py-2 text-xs"
            >
              <span className="font-mono tracking-wider text-[var(--ink)]">
                {workspace.workspaceCode}
              </span>
              {copied ? (
                <Check size={12} className="ml-auto" />
              ) : (
                <Copy size={12} className="ml-auto text-[var(--muted)]" />
              )}
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="mt-5 flex flex-col gap-1">
          {navigation.map(({ name, icon: Icon }) => (
            <button
              key={name}
              onClick={() => {
                onChangeSection(name);
                onClose();
              }}
              className={`flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${
                section === name
                  ? "bg-[var(--deep-blue)] text-white"
                  : "text-[var(--muted)] hover:bg-[var(--deep-blue)]/5 hover:text-[var(--ink)]"
              }`}
            >
              <Icon size={18} strokeWidth={1.8} />
              {name}
              {name === "Reminders" && pendingReminders > 0 && (
                <span className="ml-auto text-xs">{pendingReminders}</span>
              )}
            </button>
          ))}
        </nav>

        {/* Actions */}
        <button
          onClick={() => {
            onClose();
            onNewWorkspace();
          }}
          className="mt-4 flex items-center gap-2 rounded-xl border border-dashed border-[var(--deep-blue)]/25 px-3 py-2.5 text-sm text-[var(--muted)] transition hover:bg-[var(--deep-blue)]/5 hover:text-[var(--ink)]"
        >
          <Plus size={16} />
          New workspace
        </button>

        <button
          onClick={() => {
            onClose();
            onOpenTour();
          }}
          className="mt-2 flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-[var(--muted)] transition hover:bg-[var(--deep-blue)]/5 hover:text-[var(--ink)]"
        >
          <Sparkles size={16} className="text-[var(--teal)]" />
          Tour
        </button>

        {fullName && (
          <p className="mt-5 px-3 text-sm text-[var(--muted)]">
            Signed in as{" "}
            <span className="font-semibold text-[var(--ink)]">{fullName}</span>
          </p>
        )}

        <button
          onClick={async () => {
            await signOut(auth);
            router.replace("/login");
          }}
          className="mt-2 flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-[var(--muted)] transition hover:bg-red-50 hover:text-red-600"
        >
          Log out
        </button>

        <a
          href="/"
          className="mt-2 inline-flex items-center gap-2 px-3 py-2 text-sm text-[var(--teal)] hover:underline"
        >
          Momentum home <ArrowRight size={15} />
        </a>
      </div>
    </div>
  );
}