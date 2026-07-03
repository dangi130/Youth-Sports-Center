import { CalendarClock, ClipboardList, Image, LineChart, ShieldCheck, Users } from "lucide-react";
import SectionHeader from "../components/SectionHeader.jsx";

const pillars = [
  {
    title: "Smart Scheduling",
    description: "Fixture planning reduces clashes and gives every event a cleaner run sheet.",
    icon: CalendarClock,
  },
  {
    title: "Registration Flow",
    description: "Colleges and players can move through onboarding in a more organized digital process.",
    icon: Users,
  },
  {
    title: "Performance Visibility",
    description: "Teams, admins, and the public can follow points, outcomes, and overall progress.",
    icon: LineChart,
  },
  {
    title: "Event Storytelling",
    description: "Photos, winner-board cards, and announcements keep the tournament lively and visible.",
    icon: Image,
  },
  {
    title: "Admin Control",
    description: "Main admins get one place to approve colleges, publish notices, and manage results.",
    icon: ShieldCheck,
  },
  {
    title: "Organized Operations",
    description: "The platform connects data, decisions, and tournament work in a practical flow.",
    icon: ClipboardList,
  },
];

const AboutPage = () => (
  <div className="space-y-8">
    <section className="glass-card rounded-[36px] px-6 py-8 md:px-10 md:py-12">
      <SectionHeader
        eyebrow="About The Platform"
        title="Built to run youth tournaments with more clarity, speed, and structure"
        description="Youth Sports Center brings together match schedules, player onboarding, results, notices, and gallery updates in one place."
      />
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-[26px] bg-white/80 p-5">
          <p className="title-font text-xs uppercase tracking-[0.28em] text-[var(--primary)]">Mission</p>
          <p className="mt-3 text-sm text-[var(--muted)]">
            Help schools and colleges manage sports events without scattered spreadsheets and manual confusion.
          </p>
        </div>
        <div className="rounded-[26px] bg-white/80 p-5">
          <p className="title-font text-xs uppercase tracking-[0.28em] text-[var(--accent)]">Vision</p>
          <p className="mt-3 text-sm text-[var(--muted)]">
            Make tournament operations feel modern, transparent, and easy to follow for everyone involved.
          </p>
        </div>
        <div className="rounded-[26px] bg-white/80 p-5">
          <p className="title-font text-xs uppercase tracking-[0.28em] text-[#1d4ed8]">Audience</p>
          <p className="mt-3 text-sm text-[var(--muted)]">
            Main admins, college admins, coaches, players, and public visitors who want live event visibility.
          </p>
        </div>
      </div>
    </section>

    <section className="glass-card rounded-[36px] px-6 py-8 md:px-10 md:py-12">
      <SectionHeader
        eyebrow="Core Areas"
        title="What the platform covers"
        description="The interface is organized around the work tournament teams do every day, while staying connected to admin and public data routes."
      />
      <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {pillars.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <article key={pillar.title} className="rounded-[26px] bg-white/85 p-5 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--ink)] text-white">
                <Icon size={22} />
              </div>
              <h3 className="title-font mt-4 text-xl font-bold">{pillar.title}</h3>
              <p className="mt-3 text-sm text-[var(--muted)]">{pillar.description}</p>
            </article>
          );
        })}
      </div>
    </section>
  </div>
);

export default AboutPage;
