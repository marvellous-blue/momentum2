import {
  LayoutDashboard,
  ListTodo,
  Bell,
  Sparkles,
  FileText,
  Users,
} from "lucide-react";
import type { Section } from "./types";

export const STORAGE_KEY = "momentum_dashboard_v3";
export const NOTIFIED_KEY = "momentum_notified_reminders_v1";
export const TOUR_SEEN_KEY = "momentum_tour_seen_v1";

export const navigation: { name: Section; icon: typeof LayoutDashboard }[] = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Tasks", icon: ListTodo },
  { name: "Reminders", icon: Bell },
  { name: "Assistant", icon: Sparkles },
  { name: "Notes", icon: FileText },
  { name: "Team", icon: Users },
];

export const tourSteps: { section: Section; title: string; body: string }[] = [
  {
    section: "Overview",
    title: "Welcome to your workspace",
    body: "This is where your team shares tasks, reminders and notes. If it's a team workspace, share the code in the sidebar so others can join.",
  },
  {
    section: "Overview",
    title: "Your overview",
    body: "This is your home base. It shows tasks remaining, pending reminders, and saved notes — plus a suggested next step based on your priorities and deadlines.",
  },
  {
    section: "Tasks",
    title: "Track your tasks",
    body: "Add work with a priority and due date. Momentum sorts by what's overdue first, then by priority, so the most urgent task always surfaces to the top.",
  },
  {
    section: "Reminders",
    title: "Never miss a moment",
    body: "Give important things a date and time. The dashboard checks every few seconds and can send a browser notification when something is due.",
  },
  {
    section: "Assistant",
    title: "Talk to your assistant",
    body: "Type commands like “Add task: Finish my assignment” or “What should I do next?” — it understands simple rules and updates your workspace directly.",
  },
  {
    section: "Notes",
    title: "Save your ideas",
    body: "Write down thoughts before they get lost. Notes are saved in your browser, editable any time, and never leave your device.",
  },
  {
    section: "Team",
    title: "See who's doing what",
    body: "In a team workspace, the Team view shows each member's workload — how many tasks they have open, done, and overdue. The owner can also manage members here.",
  },
];

export const pageTitles: Record<Section, string> = {
  Overview: "Your day, in focus.",
  Tasks: "Make progress, one task at a time.",
  Reminders: "Keep the important things in view.",
  Assistant: "Let's organise your thoughts.",
  Notes: "Keep your ideas somewhere safe.",
  Team: "Who's doing what.",
};