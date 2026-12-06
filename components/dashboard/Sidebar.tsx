import Image from "next/image";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { ArrowRight, Copy, Plus, Sparkles, Check, UserPlus } from "lucide-react";
import { useState } from "react";
import type { Section, Workspace } from "@/lib/dashboard/types";
import { navigation } from "@/lib/dashboard/constants";

export function Sidebar({
  section,
  onChangeSection,
  fullName,
  pendingReminders,
  tourOpen,
  tourSection,
  workspace,
  workspaces,
  onChangeWorkspace,
  onNewWorkspace,
  onOpenTour,
  isOwner,
  onOpenManage,
}: {
  section: Section;
  onChangeSection: (s: Section) => void;
  fullName: string;
  pendingReminders: number;
  tourOpen: boolean;
  tourSection: Section | null;
  workspace: Workspace;
  workspaces: Workspace[];
  onChangeWorkspace: (id: string) => void;
  onNewWorkspace: () => void;
  onOpenTour: () => void;
  isOwner: boolean;
  onOpenManage: () => void;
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

  return (
    <aside className="hidden w-[250px] shrink-0 flex-col border-r border-[var(--deep-blue)]/10 px-5 py-7 lg:flex">
      <a href="/" className="mb-8 flex items-center gap-3">
        <Image
          src="/images/momentum-logo.png"
          alt="Momentum"
          width={200}
          height={90}
          className="h-auto w-32 sm:w-48"
          priority
        />
      </a>

      <div className="mb-4">
        <p className="mb-2 px-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
          Workspace
        </p>
        <select
          value={workspace.id}
          onChange={(e) => onChangeWorkspace(e.target.value)}
          className="w-full rounded-xl border border-[var(--deep-blue)]/15 bg-white px-3 py-2.5 text-sm outline-none focus:border-[var(--teal)]"
        >
          {workspaces.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name} {w.type === "team" ? "· team" : ""}
            </option>
          ))}
        </select>

        {workspace.type === "team" && (
          <>
            <button
              onClick={copyCode}
              className="mt-2 flex w-full items-center gap-2 rounded-lg border border-dashed border-[var(--teal)] bg-[var(--teal)]/5 px-2.5 py-2 text-xs"
              title="Share this code so others can join"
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

            {isOwner && (
              <button
                onClick={onOpenManage}
                className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--teal)]/10 px-2.5 py-2 text-xs font-medium text-[var(--teal)] hover:bg-[var(--teal)]/15"
              >
                <UserPlus size={12} />
                Invite teammates
              </button>
            )}
          </>
        )}
      </div>

      <nav className="flex flex-col gap-1">
        {navigation.map(({ name, icon: Icon }) => (
          <button
            key={name}
            onClick={() => onChangeSection(name)}
            className={`flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${
              section === name
                ? "bg-[var(--deep-blue)] text-white"
                : "text-[var(--muted)] hover:bg-[var(--deep-blue)]/5 hover:text-[var(--ink)]"
            } ${
              tourOpen && tourSection === name
                ? "ring-2 ring-[var(--teal)] ring-offset-2 ring-offset-[var(--cream)]"
                : ""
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

      <button
        onClick={onNewWorkspace}
        className="mt-4 flex items-center gap-2 rounded-xl border border-dashed border-[var(--deep-blue)]/25 px-3 py-2.5 text-sm text-[var(--muted)] transition hover:bg-[var(--deep-blue)]/5 hover:text-[var(--ink)]"
      >
        <Plus size={16} />
        New workspace
      </button>

      <button
        onClick={onOpenTour}
        className="mt-2 flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-[var(--muted)] transition hover:bg-[var(--deep-blue)]/5 hover:text-[var(--ink)]"
      >
        <Sparkles size={16} className="text-[var(--teal)]" />
        Tour
      </button>

      {fullName && (
        <p className="mt-6 px-3 text-sm text-[var(--muted)]">
          Signed in as{" "}
          <span className="font-semibold text-[var(--ink)]">{fullName}</span>
        </p>
      )}

      <button
        onClick={async () => {
          await signOut(auth);
          router.replace("/login");
        }}
        className="mt-3 flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-[var(--muted)] transition hover:bg-red-50 hover:text-red-600"
      >
        Log out
      </button>

      <div className="mt-auto border-t border-[var(--deep-blue)]/10 pt-5">
        <p className="text-sm font-medium">One step at a time.</p>
        <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
          You don&apos;t need to do everything at once.
        </p>
        <a
          href="/"
          className="mt-4 inline-flex items-center gap-2 text-sm text-[var(--teal)] hover:underline"
        >
          Momentum home <ArrowRight size={15} />
        </a>
      </div>
    </aside>
  );
}