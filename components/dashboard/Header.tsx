import Image from "next/image";
import { Bell, Menu, Sparkles } from "lucide-react";
import type { Section } from "@/lib/dashboard/types";
import { pageTitles } from "@/lib/dashboard/constants";

export function Header({
  section,
  fullName,
  onOpenMobileMenu,
  onOpenTour,
  onEnableNotifications,
  notificationPermission,
}: {
  section: Section;
  fullName: string;
  onOpenMobileMenu: () => void;
  onOpenTour: () => void;
  onEnableNotifications: () => void;
  notificationPermission: NotificationPermission | "unsupported";
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--deep-blue)]/10 bg-[var(--white)]/95 px-4 py-4 backdrop-blur sm:px-7 lg:px-10">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 lg:hidden">
          <Image
            src="/images/momentum-logo.png"
            alt="Momentum"
            width={180}
            height={60}
            className="h-9 w-9 object-contain"
          />
        </div>

        <div className="hidden lg:block">
          <p className="text-xs text-[var(--muted)]">
            {fullName ? `Welcome back, ${fullName}` : "Your personal workspace"}
          </p>
          <h1 className="mt-1 text-lg font-semibold">{section}</h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenTour}
            className="flex items-center gap-2 rounded-xl border border-[var(--deep-blue)]/15 px-3 py-2 text-sm transition hover:bg-[var(--deep-blue)]/5"
          >
            <Sparkles size={16} className="text-[var(--teal)]" />
            <span className="hidden sm:inline">Tour</span>
          </button>

          <button
            onClick={onEnableNotifications}
            className="flex items-center gap-2 rounded-xl border border-[var(--deep-blue)]/15 px-3 py-2 text-sm transition hover:bg-[var(--deep-blue)]/5"
          >
            <Bell size={17} />
            <span className="hidden sm:inline">
              {notificationPermission === "granted"
                ? "Notifications on"
                : "Enable notifications"}
            </span>
          </button>

          <button
            onClick={onOpenMobileMenu}
            aria-label="Open menu"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--deep-blue)]/15 transition hover:bg-[var(--deep-blue)]/5 lg:hidden"
          >
            <Menu size={21} />
          </button>
        </div>
      </div>

      <div className="mt-4 lg:hidden">
        <p className="text-xs text-[var(--muted)]">
          {fullName ? `Welcome, ${fullName}` : "Your workspace"}
        </p>
        <h1 className="mt-1 text-xl font-semibold">{pageTitles[section]}</h1>
      </div>
    </header>
  );
}