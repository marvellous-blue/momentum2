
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
    label: "PERSONAL PRODUCTIVITY",
    title: "Know what to do next.",
    text: "Keep priorities, deadlines and daily tasks organized in one clear space.",
  },
  {
    icon: Users,
    label: "TEAM COLLABORATION",
    title: "Make teamwork simpler.",
    text: "Bring people into a shared workspace and keep everyone moving together.",
  },
  {
    icon: Sparkles,
    label: "WEEKLY CLARITY",
    title: "See the bigger picture.",
    text: "Understand your progress, unfinished work and team activity every week.",
  },
];

const features = [
  {
    icon: ListTodo,
    title: "Organized tasks",
    text: "Create tasks, set priorities and deadlines, and always know what needs your attention.",
  },
  {
    icon: Users,
    title: "Shared workspaces",
    text: "Invite teammates using a simple share code and manage work together.",
  },
  {
    icon: CheckCircle2,
    title: "Task assignments",
    text: "Assign responsibilities and keep track of task progress across your team.",
  },
  {
    icon: Bell,
    title: "Smart reminders",
    text: "Set reminders for important deadlines and get browser notifications.",
  },
  {
    icon: FileText,
    title: "Notes and ideas",
    text: "Keep meeting notes, important information and personal ideas in one place.",
  },
  {
    icon: Sparkles,
    title: "Weekly digest",
    text: "Review completed tasks, overdue work and your team's weekly progress.",
  },
];

const testimonials = [
  {
    quote:
      "Momentum helped our small student group stop losing track of who was doing what. The share code is a lifesaver.",
    name: "Ada O.",
    role: "Student Group Leader",
  },
  {
    quote:
      "I freelance alone, but I still needed a quiet place to see my day. The weekly digest keeps me honest.",
    name: "Tunde A.",
    role: "Freelance Designer",
  },
  {
    quote:
      "Assigning tasks and seeing that the person has actually seen them removes so much back-and-forth.",
    name: "Sarah M.",
    role: "Small Team Manager",
  },
];

export default function Home() {
  return (
    <main className="overflow-hidden bg-[#F6F8F6] text-[#172B4D]">

      {/* HERO */}
      <section className="relative px-6 pb-20 pt-20 md:pb-28 md:pt-28">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[550px] w-[550px] rounded-full bg-[#347C70]/[0.07] blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1fr_0.9fr] lg:gap-16">

          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#347C70]/20 bg-white px-4 py-2 text-xs font-semibold text-[#347C70] shadow-sm">
              <Sparkles size={14} />
              A calmer way to get things done
            </div>

            <h1
              className="mt-8 text-5xl font-medium leading-[1.08] tracking-[-0.045em] sm:text-6xl md:text-7xl"
              style={{ fontFamily: "var(--heading-font)" }}
            >
              Bring your work
              <br />
              into <span className="text-[#347C70]">focus.</span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-[#64748B] md:text-lg">
              Tasks, reminders, notes and your team — all in one organized
              workspace. Whether you're working independently or collaborating
              with others, Momentum helps you stay focused on what matters.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/dashboard"
                className="group inline-flex items-center gap-3 rounded-xl bg-[#172B4D] px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-[#172B4D]/10 transition duration-300 hover:-translate-y-1 hover:bg-[#234263]"
              >
                Get started with Momentum
                <ArrowUpRight size={17} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>

              <a
                href="#demo"
                className="inline-flex items-center gap-3 rounded-xl border border-[#DCE5E0] bg-white px-7 py-4 text-sm font-semibold text-[#172B4D] transition hover:border-[#347C70]/40 hover:bg-[#F0F5F1]"
              >
                <Play size={15} className="text-[#347C70]" />
                Watch the demo
              </a>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-[#64748B]">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-[#347C70]" />
                Free to get started
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-[#347C70]" />
                Personal and team workspaces
              </span>
            </div>
          </div>

          {/* HERO PREVIEW */}
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-5 rounded-[2rem] bg-[#347C70]/10 blur-2xl" />

            <div className="relative rounded-2xl border border-[#E3EAE5] bg-white p-3 shadow-[0_25px_80px_rgba(23,43,77,0.12)]">
              <div className="flex items-center justify-between border-b border-[#EEF1EE] px-3 pb-4 pt-2">
                <div>
                  <p className="text-sm font-bold text-[#172B4D]">
                    Momentum
                  </p>
                  <p className="mt-1 text-[11px] text-[#94A3B8]">
                    Your workspace at a glance
                  </p>
                </div>

                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF3EE] text-[#347C70]">
                  <Sparkles size={17} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3">
                <div className="rounded-xl bg-[#F6F8F6] p-4">
                  <ListTodo size={19} className="text-[#347C70]" />
                  <p className="mt-4 text-2xl font-bold text-[#172B4D]">Tasks</p>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Stay organized
                  </p>
                </div>

                <div className="rounded-xl bg-[#F6F8F6] p-4">
                  <Bell size={19} className="text-[#347C70]" />
                  <p className="mt-4 text-2xl font-bold text-[#172B4D]">
                    Reminders
                  </p>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Never miss a date
                  </p>
                </div>
              </div>

              <div className="mx-3 mb-3 rounded-xl border border-[#E9EFEB] p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-[#172B4D]">
                    Your daily focus
                  </p>
                  <span className="rounded-full bg-[#EAF3EE] px-3 py-1 text-[10px] font-semibold text-[#347C70]">
                    Stay on track
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  {[
                    "Plan your priorities",
                    "Review your tasks",
                    "Keep your team updated",
                  ].map((task) => (
                    <div key={task} className="flex items-center gap-3">
                      <div className="flex h-5 w-5 items-center justify-center rounded-md border border-[#B7CFC3]">
                        <CheckCircle2 size={13} className="text-[#347C70]" />
                      </div>
                      <span className="text-xs text-[#64748B]">{task}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mx-3 mb-3 flex items-center gap-3 rounded-xl bg-[#EAF3EE] p-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#347C70]">
                  <Users size={17} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#172B4D]">
                    Work better together
                  </p>
                  <p className="mt-1 text-[10px] text-[#64748B]">
                    Your team, your tasks, one workspace.
                  </p>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-5 -left-5 hidden items-center gap-3 rounded-xl border border-[#E3EAE5] bg-white p-4 shadow-lg sm:flex">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF3EE] text-[#347C70]">
                <CheckCircle2 size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-[#172B4D]">
                  Everything in one place
                </p>
                <p className="mt-1 text-[10px] text-[#64748B]">
                  Less clutter. More clarity.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PRODUCT SCREENSHOTS */}
      <section className="border-y border-[#E5EBE6] bg-white px-6 py-20 md:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#347C70]">
              YOUR WORKSPACE
            </p>

            <h2
              className="mt-4 text-4xl leading-tight tracking-tight text-[#172B4D] sm:text-5xl"
              style={{ fontFamily: "var(--heading-font)" }}
            >
              Everything organized.
              <br />
              Nothing overlooked.
            </h2>

            <p className="mt-5 text-sm leading-7 text-[#64748B] md:text-base">
              Get a clearer view of your daily responsibilities and the people
              you're working with.
            </p>
          </div>

          <div className="mt-12 grid gap-7 md:grid-cols-2">
            <div className="group overflow-hidden rounded-2xl border border-[#E5EBE6] bg-[#F6F8F6] p-2 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-white">
                <Image
                  src="/screenshots/overview.png"
                  alt="Momentum dashboard overview"
                  fill
                  className="object-cover object-top transition duration-500 group-hover:scale-[1.02]"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
              <div className="px-4 py-4">
                <h3 className="text-sm font-bold text-[#172B4D]">
                  Your daily overview
                </h3>
                <p className="mt-1 text-xs text-[#64748B]">
                  Keep your tasks and priorities within reach.
                </p>
              </div>
            </div>

            <div className="group overflow-hidden rounded-2xl border border-[#E5EBE6] bg-[#F6F8F6] p-2 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-white">
                <Image
                  src="/screenshots/team.png"
                  alt="Momentum team workspace"
                  fill
                  className="object-cover object-top transition duration-500 group-hover:scale-[1.02]"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
              <div className="px-4 py-4">
                <h3 className="text-sm font-bold text-[#172B4D]">
                  Your shared workspace
                </h3>
                <p className="mt-1 text-xs text-[#64748B]">
                  Keep your team connected and on the same page.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* THREE CORE BENEFITS */}
      <section className="px-6 py-20 md:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#347C70]">
              WHY MOMENTUM
            </p>

            <h2
              className="mt-4 text-4xl leading-tight tracking-tight text-[#172B4D] sm:text-5xl"
              style={{ fontFamily: "var(--heading-font)" }}
            >
              Less time managing.
              <br />
              More time doing.
            </h2>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {story.map((item, index) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#E3EAE5] bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-[#347C70]/40 hover:shadow-lg"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EAF3EE] text-[#347C70]">
                    <Icon size={21} />
                  </div>

                  <p className="mt-7 text-[10px] font-bold tracking-[0.16em] text-[#347C70]">
                    {item.label}
                  </p>

                  <h3
                    className="mt-3 text-2xl leading-snug text-[#172B4D]"
                    style={{ fontFamily: "var(--heading-font)" }}
                  >
                    {item.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#64748B]">
                    {item.text}
                  </p>

                  <div className="mt-7 flex items-center gap-2 text-xs font-semibold text-[#347C70]">
                    <span>Made for progress</span>
                    <ArrowRight size={14} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* DEMO VIDEO */}
      <section
        id="demo"
        className="scroll-mt-20 border-y border-[#E5EBE6] bg-white px-6 py-20 md:py-28"
      >
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#347C70]">
                SEE IT IN ACTION
              </p>

              <h2
                className="mt-4 max-w-2xl text-4xl leading-tight tracking-tight text-[#172B4D] sm:text-5xl"
                style={{ fontFamily: "var(--heading-font)" }}
              >
                Take a closer look at Momentum.
              </h2>
            </div>

            <p className="max-w-sm text-sm leading-7 text-[#64748B]">
              Explore how Momentum helps you organize tasks, save ideas,
              manage reminders and keep your team connected.
            </p>
          </div>

          <div className="mt-12 overflow-hidden rounded-2xl border border-[#E3EAE5] bg-[#172B4D] p-2 shadow-[0_25px_70px_rgba(23,43,77,0.12)]">
            <video
              className="mx-auto block h-auto max-h-[80vh] w-full rounded-xl"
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

          <p className="mt-4 text-center text-xs text-[#94A3B8]">
            Momentum dashboard demonstration · Approximately 1 minute
          </p>
        </div>
      </section>

      {/* FEATURES */}
      <section className="px-6 py-20 md:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#347C70]">
              WHAT YOU GET
            </p>

            <h2
              className="mt-4 text-4xl leading-tight tracking-tight text-[#172B4D] sm:text-5xl"
              style={{ fontFamily: "var(--heading-font)" }}
            >
              Everything you need.
              <br />
              All in one place.
            </h2>

            <p className="mt-5 text-sm leading-7 text-[#64748B] md:text-base">
              Simple tools that make everyday work easier, more organized and
              more productive.
            </p>
          </div>

          <div className="mt-14 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="group border-t border-[#DCE5E0] pt-7"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF3EE] text-[#347C70] transition duration-300 group-hover:bg-[#347C70] group-hover:text-white">
                    <Icon size={20} />
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-[#172B4D]">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#64748B]">
                    {feature.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="border-y border-[#E5EBE6] bg-white px-6 py-20 md:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#347C70]">
              USER EXPERIENCES
            </p>

            <h2
              className="mt-4 text-4xl leading-tight tracking-tight text-[#172B4D] sm:text-5xl"
              style={{ fontFamily: "var(--heading-font)" }}
            >
              Work feels better with clarity.
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#64748B]">
              See how organized workflows can make a difference in everyday
              work and collaboration.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {testimonials.map((testimonial) => (
              <div
                key={testimonial.name}
                className="flex flex-col rounded-2xl border border-[#E3EAE5] bg-[#F6F8F6] p-7"
              >
                <div className="flex gap-1 text-[#347C70]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={14} fill="currentColor" />
                  ))}
                </div>

                <p className="mt-6 flex-1 text-sm leading-7 text-[#475569]">
                  "{testimonial.quote}"
                </p>

                <div className="mt-7 flex items-center gap-3 border-t border-[#E3EAE5] pt-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E1EDE5] text-sm font-bold text-[#347C70]">
                    {testimonial.name.charAt(0)}
                  </div>

                  <div>
                    <p className="text-sm font-bold text-[#172B4D]">
                      {testimonial.name}
                    </p>
                    <p className="mt-1 text-xs text-[#64748B]">
                      {testimonial.role}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-6 py-20 md:py-28">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-[#172B4D] px-6 py-16 text-center md:px-16 md:py-24">

          <div
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                "radial-gradient(circle, white 1px, transparent 1px)",
              backgroundSize: "25px 25px",
            }}
          />

          <div className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-[#347C70]/40 blur-3xl" />

          <div className="relative mx-auto max-w-2xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-[#A9D5BE]">
              <Sparkles size={23} />
            </div>

            <p className="mt-7 text-xs font-bold uppercase tracking-[0.2em] text-[#A9D5BE]">
              YOUR NEXT STEP STARTS HERE
            </p>

            <h2
              className="mt-5 text-4xl leading-tight tracking-tight text-white sm:text-5xl md:text-6xl"
              style={{ fontFamily: "var(--heading-font)" }}
            >
              Make room for better work.
            </h2>

            <p className="mx-auto mt-6 max-w-lg text-sm leading-7 text-white/70 md:text-base">
              Start with a personal workspace or bring your team together.
              Organize your tasks, keep your ideas close and make every step
              count.
            </p>

            <div className="mt-9 flex flex-wrap justify-center gap-4">
              <Link
                href="/dashboard"
                className="group inline-flex items-center gap-3 rounded-xl bg-[#B9DCC8] px-7 py-4 text-sm font-bold text-[#172B4D] transition hover:bg-white"
              >
                Open your dashboard
                <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-7 py-4 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Learn about us
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

    </main>
  );
}
