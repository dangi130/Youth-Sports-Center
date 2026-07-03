import { useEffect, useMemo, useState } from "react";
import api from "../api/client.js";
import AnalyticsChart from "../components/AnalyticsChart.jsx";
import SectionHeader from "../components/SectionHeader.jsx";
import StatCard from "../components/StatCard.jsx";

const sampleLeaderboard = [
  { _id: "sample-1", collegeId: { collegeName: "North College" }, sportCategory: "Football", performance: { points: 42 } },
  { _id: "sample-2", collegeId: { collegeName: "City Academy" }, sportCategory: "Cricket", performance: { points: 35 } },
  { _id: "sample-3", collegeId: { collegeName: "River Institute" }, sportCategory: "Basketball", performance: { points: 29 } },
];

const PerformancePage = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/dashboard/global")
      .then((response) => setData(response.data))
      .catch((err) => setError(err.response?.data?.message || "Unable to load performance data."));
  }, []);

  const liveLeaderboard = data?.leaderboard || [];
  const leaderboard = liveLeaderboard.length ? liveLeaderboard : sampleLeaderboard;
  const chartData = useMemo(
    () =>
      leaderboard.slice(0, 6).map((entry) => ({
        label: entry.collegeId?.collegeName || entry.sportCategory,
        value: entry.performance?.points || 0,
      })),
    [leaderboard]
  );

  const totalPoints = leaderboard.reduce((sum, entry) => sum + (entry.performance?.points || 0), 0);

  return (
    <div className="space-y-8">
      <section className="glass-card rounded-[36px] px-6 py-8 md:px-10 md:py-12">
        <SectionHeader
          eyebrow="Live Tournament"
          title="Track live tournament performance"
          description="Follow leaderboard movement, points, and winner-board updates as tournament data is published by the organizing team."
        />
        {error ? <p className="mt-6 text-sm text-red-600">{error}</p> : null}

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <StatCard label="Leaderboard Teams" value={leaderboard.length} />
          <StatCard label="Total Points" value={totalPoints} tone="var(--accent)" />
          <StatCard label="Winner Board Entries" value={data?.winnerBoard?.length ?? 6} tone="#1d4ed8" />
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_1fr]">
          <AnalyticsChart title="Top Leaderboard Points" dataPoints={chartData} />
          <div className="rounded-[28px] bg-white/88 p-6 shadow-sm">
            <h3 className="title-font text-2xl font-bold">Top Performing Teams</h3>
            {!liveLeaderboard.length ? (
              <p className="mt-2 text-sm text-[var(--muted)]">
                Sample standings are shown until live leaderboard data is published.
              </p>
            ) : null}
            <div className="mt-5 space-y-4">
              {leaderboard.length ? (
                leaderboard.map((entry, index) => (
                  <div
                    key={entry._id}
                    className="grid grid-cols-[auto_1fr_auto] items-center gap-4 rounded-2xl bg-[var(--bg)] p-4"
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
                  </div>
                ))
              ) : (
                <p className="rounded-2xl bg-[var(--bg)] p-4 text-sm text-[var(--muted)]">
                  No performance data is available yet.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PerformancePage;
