import { useEffect, useMemo, useState } from "react";
import api from "../api/client.js";
import SectionHeader from "../components/SectionHeader.jsx";
import StatCard from "../components/StatCard.jsx";
import { mainSportNames, mainSports } from "../config/sports.js";

const sampleMatches = [
  {
    _id: "sample-match-1",
    teamA: { collegeName: "North College" },
    teamB: { collegeName: "City Academy" },
    sportCategory: "Football",
    date: "2026-05-05",
    time: "10:00 AM",
    venue: "Main Ground",
    status: "Scheduled",
  },
  {
    _id: "sample-match-2",
    teamA: { collegeName: "River Institute" },
    teamB: { collegeName: "Metro College" },
    sportCategory: "Cricket",
    date: "2026-05-06",
    time: "2:30 PM",
    venue: "Oval Field",
    status: "Scheduled",
  },
  {
    _id: "sample-match-3",
    teamA: { collegeName: "Central Sports Club" },
    teamB: { collegeName: "West Academy" },
    sportCategory: "Basketball",
    date: "2026-05-07",
    time: "4:00 PM",
    venue: "Indoor Court",
    status: "Completed",
    winner: "Central Sports Club",
  },
  {
    _id: "sample-match-4",
    teamA: { collegeName: "Hill College" },
    teamB: { collegeName: "Green Valley" },
    sportCategory: "Badminton",
    date: "2026-05-08",
    time: "11:30 AM",
    venue: "Court 2",
    status: "Scheduled",
  },
  {
    _id: "sample-match-5",
    teamA: { collegeName: "South Institute" },
    teamB: { collegeName: "Lake Academy" },
    sportCategory: "Volleyball",
    date: "2026-05-09",
    time: "3:00 PM",
    venue: "Volley Arena",
    status: "Scheduled",
  },
];

const MatchSchedulePage = () => {
  const [matches, setMatches] = useState([]);
  const [sportFilter, setSportFilter] = useState("All");
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/matches")
      .then((response) => setMatches(response.data))
      .catch((err) => setError(err.response?.data?.message || "Unable to load match schedule."));
  }, []);

  const schedule = matches.length ? matches : sampleMatches;
  const sports = useMemo(
    () => ["All", ...mainSportNames, ...new Set(schedule.map((match) => match.sportCategory).filter(Boolean))].filter(
      (sport, index, list) => list.indexOf(sport) === index
    ),
    [schedule]
  );

  const filteredMatches = useMemo(
    () => (sportFilter === "All" ? schedule : schedule.filter((match) => match.sportCategory === sportFilter)),
    [schedule, sportFilter]
  );

  return (
    <div className="space-y-8">
      <section className="glass-card rounded-[36px] px-6 py-8 md:px-10 md:py-12">
        <SectionHeader
          eyebrow="Match Schedule"
          title="Browse upcoming fixtures and event planning details"
          description="This section reads from the existing matches API so visitors can review tournament fixtures by sport category."
        />
        {error ? <p className="mt-6 text-sm text-red-600">{error}</p> : null}

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {mainSports.map((sport) => {
            const Icon = sport.icon;
            const matchCount = schedule.filter((match) => match.sportCategory === sport.name).length;
            return (
              <button
                key={sport.name}
                type="button"
                onClick={() => setSportFilter(sport.name)}
                className={`rounded-2xl border p-4 text-left transition ${
                  sportFilter === sport.name
                    ? "border-transparent bg-[var(--ink)] text-white shadow-lg"
                    : "border-[var(--line)] bg-white/85 text-[var(--ink)] hover:-translate-y-0.5"
                }`}
              >
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-xl text-white"
                  style={{ backgroundColor: sport.color }}
                >
                  <Icon size={20} />
                </div>
                <p className="title-font mt-4 text-lg font-bold">{sport.name}</p>
                <p className={sportFilter === sport.name ? "mt-2 text-sm text-white/75" : "mt-2 text-sm text-[var(--muted)]"}>
                  {matchCount} fixtures
                </p>
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <StatCard label="Total Fixtures" value={schedule.length} />
          <StatCard label="Visible Sports" value={sports.length - 1} tone="var(--accent)" />
          <StatCard
            label="Completed Matches"
            value={schedule.filter((match) => match.status === "Completed").length}
            tone="#1d4ed8"
          />
        </div>
        {!matches.length ? (
          <p className="mt-4 text-sm text-[var(--muted)]">
            Sample fixtures are shown until the admin publishes the live schedule.
          </p>
        ) : null}

        <div className="mt-8 flex flex-wrap gap-3">
          {sports.map((sport) => (
            <button
              key={sport}
              type="button"
              onClick={() => setSportFilter(sport)}
              className={
                sportFilter === sport
                  ? "rounded-full bg-[var(--ink)] px-4 py-2 text-sm font-semibold text-white"
                  : "rounded-full border border-[var(--line)] bg-white/80 px-4 py-2 text-sm font-semibold text-[var(--ink)]"
              }
            >
              {sport}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {filteredMatches.length ? (
            filteredMatches.map((match) => (
              <article key={match._id} className="rounded-[28px] bg-white/88 p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="title-font text-xl font-bold">
                    {match.teamA?.collegeName || "Team A"} vs {match.teamB?.collegeName || "Team B"}
                  </p>
                  <span className="rounded-full bg-[var(--ink)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white">
                    {match.status}
                  </span>
                </div>
                <p className="mt-3 text-sm text-[var(--muted)]">{match.sportCategory}</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl bg-[var(--bg)] px-4 py-3 text-sm">
                    <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Date</p>
                    <p className="mt-2 font-semibold">{new Date(match.date).toLocaleDateString()}</p>
                  </div>
                  <div className="rounded-2xl bg-[var(--bg)] px-4 py-3 text-sm">
                    <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Time</p>
                    <p className="mt-2 font-semibold">{match.time}</p>
                  </div>
                  <div className="rounded-2xl bg-[var(--bg)] px-4 py-3 text-sm">
                    <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Venue</p>
                    <p className="mt-2 font-semibold">{match.venue}</p>
                  </div>
                </div>
                {match.winner ? (
                  <p className="mt-4 text-sm font-medium text-[var(--primary)]">Winner: {match.winner}</p>
                ) : null}
              </article>
            ))
          ) : (
            <div className="rounded-[28px] bg-white/85 p-6 text-sm text-[var(--muted)] lg:col-span-2">
              No matches are available for this sport filter yet.
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default MatchSchedulePage;
