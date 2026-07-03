import {
  CalendarDays,
  Camera,
  ContactRound,
  LayoutDashboard,
  LogIn,
  Medal,
  Trophy,
  UserPlus,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client.js";
import SectionHeader from "../components/SectionHeader.jsx";
import { mainSports } from "../config/sports.js";

const sections = [
  {
    title: "Login",
    description: "Access your account to manage registrations, view schedules, and more.",
    to: "/login",
    icon: LogIn,
  },
  {
    title: "Performance",
    description: "Public visibility into leaderboard momentum, points, and competitive progress.",
    to: "/performance",
    icon: Medal,
  },
  {
    title: "Player Registration",
    description: "College admins register players after college registration and login.",
    to: "/player-registration",
    icon: UserPlus,
  },
  {
    title: "Gallery",
    description: "Event photos and winner-board highlights from the media feed.",
    to: "/gallery",
    icon: Camera,
  },
  {
    title: "Match Schedule",
    description: "Fixtures, venues, dates, and completed match outcomes organized in one schedule page.",
    to: "/matches",
    icon: CalendarDays,
  },
  {
    title: "Winners",
    description: "Game-wise winner board for cricket, badminton, football, basketball, and volleyball.",
    to: "/winners",
    icon: Trophy,
  },
  {
    title: "Contact",
    description: "A clean support and inquiry page for coordinators, players, and partner institutions.",
    to: "/contact",
    icon: ContactRound,
  },
];

const HomePage = () => {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    api
      .get("/dashboard/global")
      .then((response) => setSummary(response.data))
      .catch(() => setSummary(null));
  }, []);

  const counts = {
    notices: summary?.notices?.length ?? 4,
    matches: summary?.upcomingMatches?.length ?? 12,
    gallery: summary?.winnerBoard?.length ?? 8,
    teams: summary?.leaderboard?.length ?? 16,
  };

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-2xl bg-[var(--ink)] text-white shadow-xl">
        <img
          src="https://images.unsplash.com/photo-1547347298-4074fc3086f0?auto=format&fit=crop&w=1800&q=80"
          alt="Youth athletes training together"
          className="absolute inset-0 h-full w-full object-cover opacity-[0.42]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(23,32,51,0.92),rgba(23,32,51,0.62),rgba(23,32,51,0.2))]" />
        <div className="relative min-h-[520px] px-6 py-8 md:px-10 md:py-12">
          <div className="space-y-6">
            <p className="title-font text-sm uppercase tracking-[0.35em] text-orange-200">
              Youth Sports Center
            </p>
            <h1 className="title-font max-w-4xl text-4xl font-bold leading-tight md:text-6xl">
              A complete tournament hub for players, admins, and visitors
            </h1>
            <p className="max-w-2xl text-base text-white/82 md:text-lg">
              Schedules, registrations, results, gallery highlights, and admin tools are brought together in one
              responsive experience.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/player-registration"
                className="rounded-lg bg-[var(--primary)] px-6 py-3 font-semibold text-white"
              >
                College Player Registration
              </Link>
              <Link
                to="/matches"
                className="rounded-lg border border-white/45 bg-white/10 px-6 py-3 font-semibold text-white"
              >
                Match Schedule
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        <div className="glass-card rounded-[26px] p-5">
          <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">Notices</p>
          <h2 className="title-font mt-3 text-3xl font-bold text-[var(--primary)]">
            {counts.notices}
          </h2>
        </div>
        <div className="glass-card rounded-[26px] p-5">
          <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">Upcoming Matches</p>
          <h2 className="title-font mt-3 text-3xl font-bold text-[var(--accent)]">
            {counts.matches}
          </h2>
        </div>
        <div className="glass-card rounded-[26px] p-5">
          <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">Gallery Entries</p>
          <h2 className="title-font mt-3 text-3xl font-bold text-[#1d4ed8]">
            {counts.gallery}
          </h2>
        </div>
        <div className="glass-card rounded-[26px] p-5">
          <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">Leaderboard Teams</p>
          <h2 className="title-font mt-3 text-3xl font-bold text-[#7c3aed]">
            {counts.teams}
          </h2>
        </div>
      </section>

      <section className="glass-card rounded-[36px] px-6 py-8 md:px-10 md:py-12">
        <SectionHeader
          eyebrow="Main Games"
          title="Focused on the five major sports"
          description="Cricket, Badminton, Football, Basketball, and Volleyball each get clear schedule and result visibility."
        />
        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {mainSports.map((sport) => {
            const Icon = sport.icon;
            return (
              <Link
                key={sport.name}
                to="/matches"
                className="rounded-2xl bg-white/88 p-5 shadow-sm transition hover:-translate-y-0.5"
              >
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-xl text-white"
                  style={{ backgroundColor: sport.color }}
                >
                  <Icon size={22} />
                </div>
                <h2 className="title-font mt-4 text-xl font-bold">{sport.name}</h2>
                <p className="mt-3 text-sm text-[var(--muted)]">{sport.summary}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="glass-card rounded-[36px] px-6 py-8 md:px-10 md:py-12">
        <SectionHeader
          eyebrow="Frontend Sections"
          title="Everything important is easy to reach"
          description="Use these quick entry cards to move through public pages, registrations, schedules, and admin access."
        />
        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <Link
                key={section.title}
                to={section.to}
                className="rounded-[28px] bg-white/88 p-5 shadow-sm transition hover:-translate-y-0.5"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--ink)] text-white">
                  <Icon size={22} />
                </div>
                <h2 className="title-font mt-4 text-2xl font-bold">{section.title}</h2>
                <p className="mt-3 text-sm text-[var(--muted)]">{section.description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <Link to="/about" className="glass-card block rounded-[28px] p-6 transition hover:-translate-y-0.5">
          <p className="title-font text-xs uppercase tracking-[0.35em] text-[var(--primary)]">About</p>
          <h2 className="title-font mt-3 text-2xl font-bold">Platform Story And Scope</h2>
          <p className="mt-3 text-sm text-[var(--muted)]">
            See the purpose of the platform, who it serves, and how the tournament workflow fits together.
          </p>
        </Link>
        <Link to="/gallery" className="glass-card block rounded-[28px] p-6 transition hover:-translate-y-0.5">
          <p className="title-font text-xs uppercase tracking-[0.35em] text-[var(--accent)]">Gallery</p>
          <h2 className="title-font mt-3 text-2xl font-bold">Pictures And Winner Highlights</h2>
          <p className="mt-3 text-sm text-[var(--muted)]">
            Bring the event to life with visual updates and winner-board media displayed in a dedicated page.
          </p>
        </Link>
        <Link to="/contact" className="glass-card block rounded-[28px] p-6 transition hover:-translate-y-0.5">
          <p className="title-font text-xs uppercase tracking-[0.35em] text-[#1d4ed8]">Contact</p>
          <h2 className="title-font mt-3 text-2xl font-bold">Reach Support And Coordinators</h2>
          <p className="mt-3 text-sm text-[var(--muted)]">
            Offer a clear route for support, tournament inquiries, and communication with organizers.
          </p>
        </Link>
      </section>

      <section className="glass-card rounded-[36px] px-6 py-8 md:px-10 md:py-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <p className="title-font text-sm uppercase tracking-[0.35em] text-[var(--primary)]">
              Live Tournament Data
            </p>
            <h2 className="title-font mt-3 text-3xl font-bold">Follow the live tournament hub</h2>
            <p className="mt-3 text-sm text-[var(--muted)]">
              Your existing public dashboard is still available as a live data page with notices, upcoming matches,
              leaderboard tracking, and winner-board cards.
            </p>
          </div>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-6 py-3 text-sm font-semibold text-white"
          >
            <LayoutDashboard size={18} />
            Open Live Dashboard
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
