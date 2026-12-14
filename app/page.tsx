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
} from "lucide-react";
import FeatureTabs from "@/components/FeatureTabs";
import Testimonials from "@/components/Testimonials";


const delay = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

export default function Home() {
  return (
    <div className="bg-[var(--cream)] text-[var(--ink)]">
      <section className="px-6 pt-12 md:pt-20">
        <div className="mx-auto max-w-4xl text-center">
          <p
            className="rise inline-flex items-center gap-2 rounded-full border border-[var(--deep-blue)]/15 bg-white/70 px-4 py-1.5 text-sm font-medium text-[var(--teal)]"
            style={delay(0)}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--teal)]" />
            Free for individuals and small teams
          </p>

          <h1
            className="rise font-display mt-8 text-5xl leading-[0.95] tracking-tight text-[var(--deep-blue)] sm:text-6xl md:text-7xl lg:text-[5.5rem]"
            style={delay(100)}
          >
            Make space for
            <br />
            what matters.
          </h1>

          <p
            className="rise mx-auto mt-7 max-w-xl text-base leading-7 text-[var(--muted)] md:text-lg md:leading-8"
            style={delay(220)}
          >
            Tasks, reminders, notes and your team in one quiet place. Work alone
            or together, and always know what deserves your attention next.
          </p>

          <div
            className="rise mt-10 flex flex-wrap items-center justify-center gap-4"
            style={delay(340)}
          >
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

          <p className="rise mt-6 text-sm text-[var(--muted)]" style={delay(420)}>
            Made for freelancers and student groups.
          </p>
        </div>

        
        <div
          className="rise relative mx-auto mt-16 max-w-6xl pb-20 md:pb-32"
          style={delay(560)}
        >
          <div className="rounded-2xl border border-[var(--deep-blue)]/10 bg-white p-2 shadow-[0_30px_80px_rgba(18,72,108,0.18)]">
            <div className="flex items-center gap-1.5 px-3 py-2.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--deep-blue)]/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--deep-blue)]/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--deep-blue)]/15" />
              <span className="ml-3 text-xs text-[var(--muted)]">Your daily overview</span>
            </div>
            <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-[var(--cream)]">
              <Image
                src="/screenshots/overview.png"
                alt="Momentum daily overview screenshot"
                fill
                priority
                className="object-cover object-top"
                sizes="(max-width: 1152px) 100vw, 1152px"
              />
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-[var(--deep-blue)]/10 bg-white p-2 shadow-[0_24px_60px_rgba(18,72,108,0.22)] md:absolute md:-bottom-2 md:right-8 md:mt-0 md:w-[44%]">
            <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-[var(--cream)]">
              <Image
                src="/screenshots/team.png"
                alt="Momentum team screenshot"
                fill
                className="object-cover object-top"
                sizes="(max-width: 768px) 100vw, 40vw"
              />
            </div>
            <p className="px-2 pb-1.5 pt-3 text-sm font-medium text-[var(--deep-blue)]">
              See who&apos;s doing what
            </p>
          </div>
        </div>
      </section>

      
      <section className="bg-[var(--deep-blue)] px-6 py-20 md:py-28">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display max-w-2xl text-4xl leading-[1.05] text-white sm:text-5xl md:text-6xl">
            One place for you, your team, and your week.
          </h2>
          <div className="mt-12 md:mt-16">
            <FeatureTabs />
          </div>
        </div>
      </section>

      {/* 3. WHAT'S INSIDE: bento grid, cards deliberately different sizes */}
      <section className="px-6 py-20 md:py-28">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display max-w-2xl text-4xl leading-[1.05] text-[var(--deep-blue)] sm:text-5xl md:text-6xl">
            Built for how people actually work.
          </h2>

          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {/* Tasks: wide, with a small preview */}
            <div className="rounded-3xl border border-[var(--deep-blue)]/10 bg-white p-8 lg:col-span-2">
              <ListTodo className="text-[var(--teal)]" size={24} />
              <h3 className="mt-4 text-xl font-semibold text-[var(--deep-blue)]">
                Tasks that don&apos;t get lost
              </h3>
              <p className="mt-2 max-w-md text-sm leading-6 text-[var(--muted)]">
                Priorities, due dates, and automatic suggestions for what to do next.
              </p>
              <ul className="mt-8 space-y-2.5">
                {["Send invoice to client", "Review team notes", "Book venue for Friday"].map(
                  (t, i) => (
                    <li
                      key={t}
                      className="flex items-center gap-3 rounded-xl bg-[var(--cream)] px-4 py-3 text-sm"
                    >
                      <span
                        className={`h-4 w-4 shrink-0 rounded-full border-2 ${
                          i === 0
                            ? "border-[var(--teal)] bg-[var(--teal)]"
                            : "border-[var(--deep-blue)]/25"
                        }`}
                      />
                      <span className={i === 0 ? "text-[var(--muted)] line-through" : ""}>{t}</span>
                      {i === 1 && (
                        <span className="ml-auto text-xs font-medium text-[var(--teal)]">
                          Next up
                        </span>
                      )}
                    </li>
                  ),
                )}
              </ul>
            </div>

          
            <div className="rounded-3xl bg-[var(--mint)]/45 p-8">
              <Users className="text-[var(--deep-blue)]" size={24} />
              <h3 className="mt-4 text-xl font-semibold text-[var(--deep-blue)]">
                Team workspaces
              </h3>
              <p className="mt-2 text-sm leading-6 text-[var(--deep-blue)]/75">
                Share a code. Everyone sees the same tasks, notes and reminders.
              </p>
            </div>

            {[
              {
                icon: CheckCircle2,
                title: "Assign and track",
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
                text: "Ideas, meeting notes, client info, shared with your team or kept to yourself.",
              },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-2xl border border-[var(--deep-blue)]/10 bg-white p-7"
                >
                  <Icon className="text-[var(--teal)]" size={22} />
                  <h3 className="mt-4 text-lg font-semibold text-[var(--deep-blue)]">{f.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{f.text}</p>
                </div>
              );
            })}

      
            <div className="flex flex-col gap-4 rounded-3xl bg-[var(--teal)] p-8 text-white md:flex-row md:items-center md:justify-between lg:col-span-3">
              <div className="flex items-start gap-4">
                <Sparkles size={26} className="mt-1 shrink-0" />
                <div>
                  <h3 className="text-xl font-semibold">Weekly digest</h3>
                  <p className="mt-2 max-w-xl text-sm leading-6 text-white/85">
                    See what you and your team got done this week, and what&apos;s overdue.
                  </p>
                </div>
              </div>
            </div>
          </div> 
        </div>
      </section>

    
      <section id="demo" className="scroll-mt-8 bg-white px-6 py-20 md:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <h2 className="font-display max-w-2xl text-4xl leading-[1.05] text-[var(--deep-blue)] sm:text-5xl md:text-6xl">
              A closer look at Momentum.
            </h2>
            <p className="max-w-sm text-sm leading-6 text-[var(--muted)]">
              A one-minute walkthrough of the dashboard: organizing work, saving ideas, assigning
              tasks, and keeping the team aligned.
            </p>
          </div>

          <div className="mt-10 overflow-hidden rounded-[1.75rem] border border-[var(--deep-blue)]/10 bg-[var(--ink)] shadow-[0_24px_70px_rgba(18,72,108,0.25)]">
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
        </div>
      </section>

      <section className="px-6 py-20 md:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <h2 className="font-display max-w-2xl text-4xl leading-[1.05] text-[var(--deep-blue)] sm:text-5xl md:text-6xl">
              Built for real work.
            </h2>
            <p className="max-w-sm text-sm leading-6 text-[var(--muted)]">
              Real words from the people using Momentum. Used it yourself? Add yours.
            </p>
          </div>
          <div className="mt-12">
            <Testimonials />
          </div>
        </div>
      </section>

      
      <section className="px-6 pb-20 md:pb-28">
        <div className="mx-auto max-w-6xl">
          <div className="rounded-[2rem] bg-[var(--deep-blue)] px-6 py-16 text-center md:px-12 md:py-24">
            <div className="mx-auto max-w-2xl">
              <h2 className="font-display text-4xl leading-[1.05] text-white sm:text-5xl md:text-6xl">
                Make today a little clearer.
              </h2>
              <p className="mx-auto mt-5 max-w-lg text-base leading-7 text-white/80">
                Open a personal workspace, or create one for your team. Share the code and start
                moving together, one step at a time.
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
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-4 text-sm font-medium text-white transition hover:bg-white/10"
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