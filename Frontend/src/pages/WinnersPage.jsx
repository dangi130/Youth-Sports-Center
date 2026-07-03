import { Medal, Trophy } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import api from "../api/client.js";
import SectionHeader from "../components/SectionHeader.jsx";
import StatCard from "../components/StatCard.jsx";
import { mainSportNames, mainSports } from "../config/sports.js";

const sampleWinners = [
  {
    _id: "winner-cricket",
    title: "Cricket Champion",
    result: { sportCategory: "Cricket", winner: "River Institute" },
    content: "Won the cricket final with strong batting and disciplined bowling.",
  },
  {
    _id: "winner-badminton",
    title: "Badminton Champion",
    result: { sportCategory: "Badminton", winner: "Hill College" },
    content: "Controlled the court through singles and doubles rounds.",
  },
  {
    _id: "winner-football",
    title: "Football Champion",
    result: { sportCategory: "Football", winner: "North College" },
    content: "Finished the football bracket with a clean final performance.",
  },
  {
    _id: "winner-basketball",
    title: "Basketball Champion",
    result: { sportCategory: "Basketball", winner: "Central Sports Club" },
    content: "Led the basketball table with consistent scoring and defense.",
  },
  {
    _id: "winner-volleyball",
    title: "Volleyball Champion",
    result: { sportCategory: "Volleyball", winner: "South Institute" },
    content: "Won key sets and closed the final with confident teamwork.",
  },
];

const WinnersPage = () => {
  const [items, setItems] = useState([]);
  const [sportFilter, setSportFilter] = useState("All");
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/media")
      .then((response) => setItems(response.data))
      .catch((err) => setError(err.response?.data?.message || "Unable to load winners right now."));
  }, []);

  const liveWinners = useMemo(
    () =>
      items.filter(
        (item) => item.result?.winner && mainSportNames.includes(item.result?.sportCategory)
      ),
    [items]
  );
  const winners = liveWinners.length ? liveWinners : sampleWinners;
  const filteredWinners =
    sportFilter === "All"
      ? winners
      : winners.filter((item) => item.result?.sportCategory === sportFilter);

  return (
    <div className="space-y-8">
      <section className="glass-card rounded-[36px] px-6 py-8 md:px-10 md:py-12">
        <SectionHeader
          eyebrow="Winners"
          title="Game-wise winners for the main tournament sports"
          description="Focused winner tracking for Cricket, Badminton, Football, Basketball, and Volleyball."
        />
        {error ? <p className="mt-6 text-sm text-red-600">{error}</p> : null}
        {!liveWinners.length ? (
          <p className="mt-4 text-sm text-[var(--muted)]">
            Sample winners are shown until final results are uploaded from the admin panel.
          </p>
        ) : null}

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <StatCard label="Main Games" value={mainSports.length} />
          <StatCard label="Winner Entries" value={winners.length} tone="var(--accent)" />
          <StatCard label="Selected View" value={sportFilter} tone="#1d4ed8" />
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          {["All", ...mainSportNames].map((sport) => (
            <button
              key={sport}
              type="button"
              onClick={() => setSportFilter(sport)}
              className={
                sportFilter === sport
                  ? "rounded-lg bg-[var(--ink)] px-4 py-2 text-sm font-semibold text-white"
                  : "rounded-lg border border-[var(--line)] bg-white/80 px-4 py-2 text-sm font-semibold text-[var(--ink)]"
              }
            >
              {sport}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-5">
          {mainSports.map((sport) => {
            const Icon = sport.icon;
            const winner = winners.find((item) => item.result?.sportCategory === sport.name);
            return (
              <article key={sport.name} className="rounded-2xl bg-white/88 p-5 shadow-sm">
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-xl text-white"
                  style={{ backgroundColor: sport.color }}
                >
                  <Icon size={22} />
                </div>
                <h3 className="title-font mt-4 text-xl font-bold">{sport.name}</h3>
                <p className="mt-2 text-sm text-[var(--muted)]">{sport.summary}</p>
                <div className="mt-5 rounded-xl bg-[var(--bg)] p-4">
                  <p className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                    <Trophy size={14} />
                    Winner
                  </p>
                  <p className="mt-2 font-semibold">{winner?.result?.winner || "Result pending"}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="glass-card rounded-[36px] px-6 py-8 md:px-10 md:py-12">
        <div className="flex items-center gap-3">
          <Medal className="text-[var(--accent)]" size={24} />
          <h2 className="title-font text-3xl font-bold">Winner Board</h2>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {filteredWinners.map((item) => (
            <article key={item._id} className="rounded-2xl bg-white/88 p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="title-font text-xl font-bold">{item.title || `${item.result?.sportCategory} Winner`}</p>
                  <p className="mt-2 text-sm text-[var(--muted)]">{item.content}</p>
                </div>
                <span className="rounded-lg bg-[var(--ink)] px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-white">
                  {item.result?.sportCategory}
                </span>
              </div>
              <p className="mt-5 text-2xl font-bold text-[var(--primary)]">{item.result?.winner}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

export default WinnersPage;
