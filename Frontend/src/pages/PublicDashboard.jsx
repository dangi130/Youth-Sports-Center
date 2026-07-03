import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api, { getAssetUrl } from "../api/client.js";
import AnalyticsChart from "../components/AnalyticsChart.jsx";

const getTeamName = (team, fallback = "Team") => team?.collegeName || fallback;
const formatMatchTitle = (match) => `${getTeamName(match?.teamA, "Team A")} vs ${getTeamName(match?.teamB, "Team B")}`;

const PublicDashboard = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/dashboard/global")
      .then((response) => setData(response.data))
      .catch((err) => setError(err.response?.data?.message || "Unable to load tournament hub."));
  }, []);

  const leaderboardData = useMemo(
    () =>
      (data?.leaderboard || []).map((entry) => ({
        label: entry.collegeId?.collegeName || entry.sportCategory,
        value: entry.performance?.points || 0,
      })),
    [data]
  );

  return (
    <div className="mx-auto min-h-screen max-w-7xl px-4 py-6">
      <header className="glass-card rounded-[34px] px-6 py-8 md:px-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="title-font text-xs uppercase tracking-[0.45em] text-[var(--accent)]">
              Live Tournament Hub
            </p>
            <h1 className="title-font mt-3 text-4xl font-bold md:text-5xl">
              Public Tournament Dashboard
            </h1>
            <p className="mt-4 text-base text-[var(--muted)] md:text-lg">
              Explore live notices, fixture lists, performance rankings, and winner-board highlights as the event unfolds.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/register"
              className="rounded-full bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-white"
            >
              Register College
            </Link>
          </div>
        </div>
      </header>

      {error ? <p className="mt-6 text-sm text-red-600">{error}</p> : null}

      <section className="mt-6 grid gap-4 md:grid-cols-4">
        <div className="glass-card rounded-[24px] p-5">
          <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">Notices</p>
          <h2 className="title-font mt-3 text-3xl font-bold text-[var(--primary)]">
            {data?.notices?.length ?? 0}
          </h2>
        </div>
        <div className="glass-card rounded-[24px] p-5">
          <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">Upcoming Matches</p>
          <h2 className="title-font mt-3 text-3xl font-bold text-[var(--accent)]">
            {data?.upcomingMatches?.length ?? 0}
          </h2>
        </div>
        <div className="glass-card rounded-[24px] p-5">
          <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">Winner Board</p>
          <h2 className="title-font mt-3 text-3xl font-bold text-[#1d4ed8]">
            {data?.winnerBoard?.length ?? 0}
          </h2>
        </div>
        <div className="glass-card rounded-[24px] p-5">
          <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">Leaderboard Teams</p>
          <h2 className="title-font mt-3 text-3xl font-bold text-[#7c3aed]">
            {data?.leaderboard?.length ?? 0}
          </h2>
        </div>
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <AnalyticsChart title="Leaderboard Points" dataPoints={leaderboardData} />
        <div className="glass-card rounded-[28px] p-6">
          <h2 className="title-font text-2xl font-bold">Global Notices</h2>
          <div className="mt-5 space-y-4">
            {(data?.notices || []).map((notice) => (
              <article key={notice._id} className="rounded-2xl bg-white/85 p-4">
                <p className="font-semibold">{notice.title}</p>
                <p className="mt-2 text-sm text-[var(--muted)]">{notice.content}</p>
                <p className="mt-3 text-xs uppercase tracking-[0.25em] text-[var(--accent)]">
                  {new Date(notice.date).toLocaleDateString()}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="glass-card rounded-[28px] p-6">
          <h2 className="title-font text-2xl font-bold">Upcoming Matches</h2>
          <div className="mt-5 space-y-4">
            {(data?.upcomingMatches || []).map((match) => (
              <article key={match._id} className="rounded-2xl bg-white/85 p-4">
                <p className="font-semibold">
                  {formatMatchTitle(match)}
                </p>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  {match.sportCategory || "Sport"} | {match.date ? new Date(match.date).toLocaleDateString() : "Date pending"} | {match.time || "Time pending"}
                </p>
                <p className="mt-1 text-xs uppercase tracking-[0.22em] text-[var(--primary)]">
                  Venue: {match.venue || "Venue pending"}
                </p>
              </article>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-[28px] p-6">
          <h2 className="title-font text-2xl font-bold">Performance Leaderboard</h2>
          <div className="mt-5 space-y-4">
            {(data?.leaderboard || []).map((entry, index) => (
              <article
                key={entry._id}
                className="grid grid-cols-[auto_1fr_auto] items-center gap-4 rounded-2xl bg-white/85 p-4"
              >
                <div className="title-font flex h-10 w-10 items-center justify-center rounded-full bg-[var(--ink)] text-sm font-bold text-white">
                  {index + 1}
                </div>
                <div>
                  <p className="font-semibold">{entry.collegeId?.collegeName || "College Team"}</p>
                  <p className="text-sm text-[var(--muted)]">{entry.sportCategory}</p>
                </div>
                <div className="text-right">
                  <p className="title-font text-2xl font-bold text-[var(--primary)]">
                    {entry.performance?.points || 0}
                  </p>
                  <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Points</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-6">
        <div className="glass-card rounded-[28px] p-6">
          <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="title-font text-2xl font-bold">Winner Board</h2>
              <p className="mt-2 text-sm text-[var(--muted)]">
                Published event visuals and final result highlights from the main admin panel.
              </p>
            </div>
          </div>
          <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {(data?.winnerBoard || []).map((item) => (
              <article key={item._id} className="overflow-hidden rounded-[26px] bg-white/88 shadow-sm">
                {item.imageUrl ? (
                  <img
                    src={getAssetUrl(item.imageUrl)}
                    alt={item.title}
                    className="h-52 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-52 items-center justify-center bg-[linear-gradient(135deg,#0f766e,#c2410c)] p-6 text-center text-white">
                    <div>
                      <p className="title-font text-2xl font-bold">{item.result?.winner || "Champion"}</p>
                      <p className="mt-2 text-sm uppercase tracking-[0.25em]">Winner Board</p>
                    </div>
                  </div>
                )}
                <div className="p-5">
                  <p className="font-semibold">{item.title}</p>
                  <p className="mt-2 text-sm text-[var(--muted)]">{item.content}</p>
                  <div className="mt-4 flex items-center justify-between text-xs uppercase tracking-[0.22em] text-[var(--muted)]">
                    <span>{item.result?.sportCategory || "Event"}</span>
                    <span>{item.result?.winner || "Winner"}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default PublicDashboard;

