"use client";

import Image from "next/image";
import { useState, type KeyboardEvent } from "react";
import { ListTodo, Sparkles, Users } from "lucide-react";

const tabs = [
  {
    id: "you",
    icon: ListTodo,
    label: "For you",
    title: "Tasks with a clear next step",
    text: "Priorities, due dates, and a suggested next task based on what's urgent and overdue.",
    image: "/screenshots/overview.png",
    alt: "Momentum daily overview with prioritised tasks",
  },
  {
    id: "team",
    icon: Users,
    label: "For your team",
    title: "One shared workspace",
    text: "Invite people with a short share code. Everyone sees the same tasks, notes and reminders.",
    image: "/screenshots/team.png",
    alt: "Momentum team workspace showing who is doing what",
  },
  {
    id: "week",
    icon: Sparkles,
    label: "For the week",
    title: "A digest that keeps you honest",
    text: "See what got done, what's overdue, and who's carrying the load, at a glance.",
    // Swap in a digest screenshot when you have one, e.g. /screenshots/digest.png
    image: "/screenshots/overview.png",
    alt: "Momentum weekly digest",
  },
];

export default function FeatureTabs() {
  const [active, setActive] = useState(0);

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      setActive((a) => (a + 1) % tabs.length);
    }
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      setActive((a) => (a - 1 + tabs.length) % tabs.length);
    }
  }

  const current = tabs[active];

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
      <div
        role="tablist"
        aria-label="Momentum for you, your team, and your week"
        onKeyDown={onKeyDown}
        className="flex flex-col gap-2"
      >
        {tabs.map((t, i) => {
          const Icon = t.icon;
          const isActive = i === active;
          return (
            <button
              key={t.id}
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={isActive}
              aria-controls={`panel-${t.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => setActive(i)}
              className={`rounded-2xl border-l-4 px-6 py-5 text-left ${
                isActive
                  ? "border-[var(--mint)] bg-white/10"
                  : "border-transparent hover:bg-white/5"
              }`}
            >
              <span
                className={`flex items-center gap-2.5 text-base font-medium ${
                  isActive ? "text-[var(--mint)]" : "text-white/70"
                }`}
              >
                <Icon size={18} />
                {t.label}
              </span>
              {isActive && (
                <span className="swap mt-3 block">
                  <span className="font-display block text-3xl leading-tight text-white">
                    {t.title}
                  </span>
                  <span className="mt-3 block max-w-md text-base leading-7 text-white/75">
                    {t.text}
                  </span>
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`panel-${current.id}`}
        aria-labelledby={`tab-${current.id}`}
      >
        <div
          key={current.id}
          className="swap rounded-2xl bg-white p-2 shadow-[0_30px_80px_rgba(0,0,0,0.35)]"
        >
          <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-[var(--cream)]">
            <Image
              src={current.image}
              alt={current.alt}
              fill
              className="object-cover object-top"
              sizes="(max-width: 1024px) 100vw, 58vw"
            />
          </div>
        </div>
      </div>
    </div>
  );
}