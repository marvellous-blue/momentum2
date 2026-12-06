import Image from "next/image";
import { Bell, Menu, Sparkles } from "lucide-react";
import type { ActivityEntry, Section } from "@/lib/dashboard/types";
import { pageTitles } from "@/lib/dashboard/constants";
import { ActivityFeed } from "./ActivityFeed";

export function Header({
  section,
  fullName,
  currentUid,
  activities,
  unreadCount,
  onMarkActivitySeen,
  onOpenMobileMenu,
  onOpenTour,
  onEnableNotifications,
  notificationPermission,
  isTeam,
}: {
  section: Section;
  fullName: string;
  currentUid: string;
  activities: ActivityEntry[];
  unreadCount: number;
  onMarkActivitySeen: () => void;
  onOpenMobileMenu: () => void;
  onOpenTour: () => void;
  onEnableNotifications: () => void;
  notificationPermission: NotificationPermission | "unsupported";
  isTeam: boolean;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--deep-blue)]/10 bg-[var(--white)]/95 px-4 py-4 backdrop-blur sm:px-7 lg:px-10">
      <div className="flex items-center justify-between gap-3">

        <div className="flex items-center gap-3 lg:hidden">
          <Image
            src="/images/momentum-logo.png"
            alt="Momentum"
            width={360}
            height={120}
            className="h-20 w-auto object-contain lg:h-10"
            priority
          />
        </div>

        <div className="hidden lg:block">
          <p className="text-xs text-[var(--muted)]">
            {fullName ? `Welcome back, ${fullName}` : "Your personal workspace"}
          </p>
          <h1 className="mt-1 text-lg font-semibold">{section}</h1>
        </div>

        <div className="flex items-center gap-2">
          {isTeam && (
            <ActivityFeed
              activities={activities}
              currentUid={currentUid}
              unreadCount={unreadCount}
              onMarkSeen={onMarkActivitySeen}
            />
          )}

          <button
            onClick={onOpenTour}
            className="hidden items-center gap-2 rounded-xl border border-[var(--deep-blue)]/15 px-3 py-2 text-sm transition hover:bg-[var(--deep-blue)]/5 sm:flex"
          >
            <Sparkles size={16} className="text-[var(--teal)]" />
            <span className="hidden md:inline">Tour</span>
          </button>

          <button
            onClick={onEnableNotifications}
            className="hidden items-center gap-2 rounded-xl border border-[var(--deep-blue)]/15 px-3 py-2 text-sm transition hover:bg-[var(--deep-blue)]/5 md:flex"
          >
            <Bell size={17} />
            <span className="hidden lg:inline">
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
        <p className="text-lg text-[var(--muted)] lg:text-lg">
          {fullName ? `Welcome, ${fullName}` : "Your workspace"}
        </p>
        <h1 className="mt-1 text-2xl font-semibold">{pageTitles[section]}</h1>
      </div>
    </header>
  );
}