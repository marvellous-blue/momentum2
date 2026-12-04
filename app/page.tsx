import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  FileText,
  ListTodo,
  Play,
  Sparkles,
  Users,
  Star,
} from "lucide-react";

const story = [
  {
    icon: ListTodo,
    label: "For you",
    title: "Tasks with a clear next step",
    text: "Priorities, due dates, and a suggested next task based on what's urgent and overdue.",
  },
  {
    icon: Users,
    label: "For your team",
    title: "One shared workspace",
    text: "Invite people with a short share code. Everyone sees the same tasks, notes and reminders.",
  },
  {
    icon: Sparkles,
    label: "For the week",
    title: "A digest that keeps you honest",
    text: "See what got done, what's overdue, and who's carrying the load — at a glance.",
  },
];

const features = [
  {
    icon: ListTodo,
    title: "Tasks that don't get lost",
    text: "Priorities, due dates, and automatic suggestions for what to do next.",
  },
  {
    icon: Users,
    title: "Team workspaces",
    text: "Share a code. Everyone sees the same tasks, notes and reminders.",
  },
  {
    icon: CheckCircle2,
    title: "Assign & track",
    text: "Assign tasks to teammates and see when they've been seen.",
  },
  {
    icon: Bell,
    title: "Reminders that ring",
    text: "Set a date and time. Browser notifications make sure nothing slips.",
  },
  {
    icon: FileText,
    title: "Notes worth keeping",
    text: "Ideas, meeting notes, client info — shared with your team or kept to yourself.",
  },
  {
    icon: Sparkles,
    title: "Weekly digest",
    text: "See what you and your team got done this week — and what's overdue.",
  },
];

const testimonials = [
  {
    quote: "Momentum helped our small student group stop losing track of who was doing what. The share code is a lifesaver.",
    name: "Ada O.",
    role: "Student Group Leader",
  },
  {
    quote: "I freelance alone, but I still needed a quiet place to see my day. The weekly digest keeps me honest.",
    name: "Tunde A.",
    role: "Freelance Designer",
  },
  {
    quote: "Assigning tasks and seeing that the person has actually seen them removes so much back-and-forth.",
    name: "Sarah M.",
    role: "Small Team Manager",
  },
];

export default function Home() {
  return (
    <div className="bg-[var(--cream)] text-[var(--ink)]">
      {/* HERO — full-width, centered, calm */}
      <section className="relative overflow-hidden px-6 pb-16 pt-12 md:pb-24 md:pt-20">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[var(--mint)]/30 blur-3xl" />
        <div className="pointer-events-none absolute -left-32 top-40 h-96 w-96 rounded-full bg-[var(--teal)]/10 blur-3xl" />

        <div className="relative mx-auto max-w-4xl text-center">
          {/* 1. Say it's free + 2. Who it's for */}
          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            <p className="inline-flex items-center gap-2 rounded-full border border-[var(--deep-blue)]/15 bg-white/60 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--teal)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--teal)]" />
              Free for individuals & small teams
            </p>
            <p className="inline-flex items-center gap-2 rounded-full border border-[var(--deep-blue)]/15 bg-white/60 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--muted)]">
              Made for freelancers & student groups
            </p>
          </div>

          <h1
            className="mt-8 text-5xl leading-[0.95] tracking-tight text-[var(--deep-blue)] sm:text-6xl md:text-7xl lg:text-[5.5rem]"
            style={{ fontFamily: "var(--heading-font)" }}
          >
            Make space for
            <br />
            <span className="text-[var(--teal)]">what matters.</span>
          </h1>

          <p className="mx-auto mt-7 max-w-xl text-base leading-7 text-[var(--muted)] md:text-lg md:leading-8">
            Tasks, reminders, notes and your team — in one quiet place. Work
            alone or together, and always know what deserves your attention
            next.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2.5 rounded-full bg-[var(--deep-blue)] px-7 py-4 text-sm font-semibold text-white transition hover:bg-[var(--ink)]"
            >
              Open Momentum <ArrowUpRight size={17} />
            </Link>
            <a
              href="#demo"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--deep-blue)]/15 bg-white px-6 py-4 text-sm font-medium text-[var(--deep-blue)] transition hover:bg-white/80"
            >
              <Play size={15} /> Watch the demo
            </a>
          </div>
        </div>
      </section>

      {/* 3. SHOW SCREENSHOTS */}
      <section className="relative px-6 pb-16 md:pb-24">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="overflow-hidden rounded-2xl border border-[var(--deep-blue)]/10 bg-white p-2 shadow-sm">
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-[var(--cream)]">
                {/* Replace with your actual screenshot: /screenshots/overview.png */}
                <Image
                  src="/screenshots/overview.png" 
                  alt="Momentum Overview screenshot"
                  fill
                  className="object-cover object-top"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
              <p className="mt-3 text-center text-sm font-medium text-[var(--deep-blue)]">Your daily overview</p>
            </div>
            <div className="overflow-hidden rounded-2xl border border-[var(--deep-blue)]/10 bg-white p-2 shadow-sm">
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-[var(--cream)]">
                 {/* Replace with your actual screenshot: /screenshots/team.png */}
                <Image
                  src="/screenshots/team.png"
                  alt="Momentum Team screenshot"
                  fill
                  className="object-cover object-top"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
              <p className="mt-3 text-center text-sm font-medium text-[var(--deep-blue)]">See who's doing what</p>
            </div>
          </div>
        </div>
      </section>

      {/* THREE-PANEL STORY */}
      <section className="px-6 pb-16 md:pb-24">
        <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-3">
          {story.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.title}
                className="group relative overflow-hidden rounded-3xl border border-[var(--deep-blue)]/10 bg-[var(--white)] p-7 transition hover:border-[var(--teal)]/40"
              >
                <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--teal)]">
                  <Icon size={14} />
                  {s.label}
                </div>
                <h3
                  className="mt-5 text-2xl leading-snug text-[var(--deep-blue)]"
                  style={{ fontFamily: "var(--heading-font)" }}
                >
                  {s.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                  {s.text}
                </p>
                <span className="pointer-events-none absolute -bottom-8 -right-8 h-24 w-24 rounded-full bg-[var(--mint)]/30 transition-transform duration-500 group-hover:scale-150" />
              </div>
            );
          })}
        </div>
      </section>

      {/* DEMO VIDEO */}
      <section id="demo" className="scroll-mt-8 px-6 pb-16 md:pb-24">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[var(--teal)]">
                See it in action
              </p>
              <h2
                className="mt-4 max-w-2xl text-4xl leading-[1] text-[var(--deep-blue)] sm:text-5xl md:text-6xl"
                style={{ fontFamily: "var(--heading-font)" }}
              >
                A closer look at Momentum.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-[var(--muted)]">
              A short walkthrough of the dashboard — organizing work, saving
              ideas, assigning tasks, and keeping the team aligned.
            </p>
          </div>

          <div className="relative mt-10">
            <div className="pointer-events-none absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-[var(--teal)]/20 via-[var(--mint)]/20 to-transparent blur-2xl" />
            <div className="relative overflow-hidden rounded-[1.75rem] border border-[var(--deep-blue)]/10 bg-[var(--ink)] shadow-[0_24px_70px_rgba(18,72,108,0.25)]">
              <video
                className="mx-auto block h-auto max-h-[80vh] w-full"
                controls
                playsInline
                disablePictureInPicture
                preload="metadata"
                aria-label="Momentum dashboard demonstration"
              >
                <source src="/dashboard-demo.webm" type="video/webm" />
                Your browser does not support video playback.
              </video>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[var(--muted)]">
                Momentum dashboard demonstration · ~1 min
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. TESTIMONIALS */}
      <section className="border-y border-[var(--deep-blue)]/10 bg-[var(--white)]">
        <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
          <p className="text-center text-xs uppercase tracking-[0.2em] text-[var(--teal)]">
            What people are saying
          </p>
          <h2
            className="mx-auto mt-4 max-w-2xl text-center text-4xl leading-[1] text-[var(--deep-blue)] sm:text-5xl"
            style={{ fontFamily: "var(--heading-font)" }}
          >
            Built for real work.
          </h2>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {testimonials.map((t, i) => (
              <div key={i} className="rounded-2xl border border-[var(--deep-blue)]/10 bg-[var(--cream)] p-6">
                <div className="flex gap-1 text-[var(--teal)]">
                  <Star size={14} fill="currentColor" />
                  <Star size={14} fill="currentColor" />
                  <Star size={14} fill="currentColor" />
                  <Star size={14} fill="currentColor" />
                  <Star size={14} fill="currentColor" />
                </div>
                <p className="mt-4 text-sm leading-6 text-[var(--ink)]">
                  "{t.quote}"
                </p>
                <div className="mt-6 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--teal)]/10 text-sm font-semibold text-[var(--teal)]">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[var(--deep-blue)]">{t.name}</p>
                    <p className="text-xs text-[var(--muted)]">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES LIST */}
      <section className="border-b border-[var(--deep-blue)]/10 bg-[var(--white)]">
        <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--teal)]">
            What's inside
          </p>
          <h2
            className="mt-4 max-w-2xl text-4xl leading-[1] text-[var(--deep-blue)] sm:text-5xl"
            style={{ fontFamily: "var(--heading-font)" }}
          >
            Built for how people actually work.
          </h2>

          <div className="mt-12 grid gap-x-10 gap-y-10 border-t border-[var(--deep-blue)]/10 pt-10 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title}>
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--mint)]/60 text-[var(--deep-blue)]">
                    <Icon size={18} />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-[var(--deep-blue)]">
                    {f.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                    {f.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CLOSING — REAL CTA (Solid Deep Blue Box) */}
      <section className="px-6 py-16 md:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="relative overflow-hidden rounded-[2rem] bg-[var(--deep-blue)] px-6 py-16 text-center shadow-xl md:px-12 md:py-24">
            {/* Subtle background pattern for the CTA */}
            <div className="pointer-events-none absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)", backgroundSize: "24px 24px" }} />
            
            <div className="relative z-10 mx-auto max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--mint)]">
                Ready when you are
              </p>
              <h2
                className="mt-4 text-4xl leading-[1] text-white sm:text-5xl md:text-6xl"
                style={{ fontFamily: "var(--heading-font)" }}
              >
                Make today a little clearer.
              </h2>
              <p className="mx-auto mt-5 max-w-lg text-base leading-7 text-white/80">
                Open a personal workspace, or create one for your team. Share
                the code and start moving together — one step at a time.
              </p>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2.5 rounded-full bg-[var(--mint)] px-8 py-4 text-sm font-bold text-[var(--deep-blue)] transition hover:bg-white"
                >
                  Open your dashboard <ArrowRight size={18} />
                </Link>
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-4 text-sm font-medium text-white transition hover:bg-white/10"
                >
                  Read our story
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}