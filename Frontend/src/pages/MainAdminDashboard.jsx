import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client.js";
import AnalyticsChart from "../components/AnalyticsChart.jsx";
import DashboardShell from "../components/DashboardShell.jsx";
import Sidebar from "../components/Sidebar.jsx";
import StatCard from "../components/StatCard.jsx";
import { mainSportNames } from "../config/sports.js";

const sidebarItems = [
  {
    label: "Overview",
    icon: "dashboard",
    targetId: "admin-overview",
    description: "Snapshot of approvals, registrations, and notices.",
  },
  {
    label: "Approve / Reject Colleges",
    icon: "registration",
    targetId: "admin-approvals",
    description: "Review pending onboarding requests.",
  },
  {
    label: "Match Scheduling",
    icon: "schedule",
    targetId: "admin-scheduling",
    description: "Generate conflict-free fixtures and publish them.",
  },
  {
    label: "Player Registrations",
    icon: "registration",
    targetId: "admin-registrations",
    description: "See college player registrations and their payment statuses.",
  },
  {
    label: "Record Results",
    icon: "winners",
    targetId: "admin-results",
    description: "Update winners and performance tracking data.",
  },
  {
    label: "Post Notices",
    icon: "notices",
    targetId: "admin-notices",
    description: "Broadcast urgent updates to all dashboards.",
  },
  {
    label: "Gallery",
    icon: "gallery",
    targetId: "admin-gallery",
    description: "Add photos and highlights to the public gallery.",
  },
];

const getTeamName = (team, fallback = "Team") => team?.collegeName || fallback;
const formatMatchTitle = (match) => `${getTeamName(match?.teamA, "Team A")} vs ${getTeamName(match?.teamB, "Team B")}`;

const MainAdminDashboard = () => {
  const [data, setData] = useState(null);
  const [pendingColleges, setPendingColleges] = useState([]);
  const [mediaMessage, setMediaMessage] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [scheduleForm, setScheduleForm] = useState({
    sportCategory: "",
    startDate: "",
    venues: "",
    slotMinutes: 90,
    dailyStartTime: "09:00",
    dailyEndTime: "18:00",
  });
  const [noticeForm, setNoticeForm] = useState({
    title: "",
    content: "",
  });
  const [resultForm, setResultForm] = useState({
    matchId: "",
    sportCategory: "",
    teamAName: "",
    teamBName: "",
    teamAScore: "",
    teamBScore: "",
    resultMode: "auto",
    customWinner: "",
  });
  const [mediaForm, setMediaForm] = useState({
    title: "",
    content: "",
    sportCategory: "",
    winner: "",
    runnerUp: "",
    image: null,
  });

  const loadDashboard = async () => {
    try {
      const [dashboardResponse, collegesResponse] = await Promise.all([
        api.get("/admin/dashboard"),
        api.get("/admin/colleges/pending"),
      ]);

      setData(dashboardResponse.data);
      setPendingColleges(collegesResponse.data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load admin dashboard.");
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const analyticsData = useMemo(
    () =>
      (data?.analytics || []).map((item) => ({
        label: item._id || "Uncategorized",
        value: item.totalTeams,
      })),
    [data]
  );

  const leaderboardData = useMemo(
    () =>
      (data?.leaderboard || []).slice(0, 6).map((registration) => ({
        label: registration.collegeId?.collegeName || registration.sportCategory,
        value: registration.performance?.points || 0,
      })),
    [data]
  );

  const selectedMatch = useMemo(
    () => (data?.recentMatches || []).find((match) => match._id === resultForm.matchId),
    [data, resultForm.matchId]
  );
  const resultTeamAName = resultForm.teamAName.trim() || getTeamName(selectedMatch?.teamA, "Team A");
  const resultTeamBName = resultForm.teamBName.trim() || getTeamName(selectedMatch?.teamB, "Team B");
  const resultSportCategory = resultForm.sportCategory.trim() || selectedMatch?.sportCategory || "";

  const adminBrief = useMemo(
    () => [
      {
        title: "Approvals Waiting",
        value: pendingColleges.length,
        detail: "Review new college accounts and clear the onboarding queue.",
        tone: "var(--primary)",
      },
      {
        title: "Results To Update",
        value: (data?.recentMatches || []).filter((match) => match.status !== "Completed").length,
        detail: "Keep rankings and winner-board updates moving by recording final scores.",
        tone: "#1d4ed8",
      },
      {
        title: "Broadcast Capacity",
        value: data?.notices?.length ?? 0,
        detail: "Recent notices stay visible here so you can coordinate across every dashboard.",
        tone: "var(--accent)",
      },
    ],
    [data, pendingColleges]
  );

  const handleApproval = async (collegeId, approvalStatus) => {
    setMessage("");
    setError("");

    try {
      const response = await api.patch(`/admin/colleges/${collegeId}/approval`, { approvalStatus });
      setMessage(response.data.message);
      await loadDashboard();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update approval status.");
    }
  };

  const handleScheduleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      const payload = {
        ...scheduleForm,
        venues: scheduleForm.venues
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        slotMinutes: Number(scheduleForm.slotMinutes),
        dailyStartTime: scheduleForm.dailyStartTime,
        dailyEndTime: scheduleForm.dailyEndTime,
      };

      const response = await api.post("/admin/schedules/generate", payload);
      setMessage(`${response.data.message} ${response.data.matches.length} matches created.`);
      await loadDashboard();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to generate schedule.");
    }
  };

  const handleNoticeSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      const response = await api.post("/admin/notices", noticeForm);
      setMessage(response.data.message);
      setNoticeForm({ title: "", content: "" });
      await loadDashboard();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to post notice.");
    }
  };

  const handleResultSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      if (!resultSportCategory || !resultTeamAName || !resultTeamBName) {
        setError("Game and both team names are required.");
        return;
      }

      if (resultForm.teamAScore === "" || resultForm.teamBScore === "") {
        setError("Both team scores are required.");
        return;
      }

      const payload = {
        sportCategory: resultSportCategory,
        teamAName: resultTeamAName,
        teamBName: resultTeamBName,
        teamAScore: Number(resultForm.teamAScore),
        teamBScore: Number(resultForm.teamBScore),
        resultMode: resultForm.resultMode,
        customWinner: resultForm.resultMode === "custom" ? resultForm.customWinner : undefined,
      };
      const response = resultForm.matchId
        ? await api.patch(`/admin/matches/${resultForm.matchId}/result`, payload)
        : await api.post("/admin/matches/result", payload);

      setMessage(response.data.message);
      setResultForm({
        matchId: "",
        sportCategory: "",
        teamAName: "",
        teamBName: "",
        teamAScore: "",
        teamBScore: "",
        resultMode: "auto",
        customWinner: "",
      });
      await loadDashboard();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to record result.");
    }
  };

  const handleMediaSubmit = async (event) => {
    event.preventDefault();
    setMediaMessage("");
    setError("");

    try {
      const payload = new FormData();
      payload.append("title", mediaForm.title);
      payload.append("content", mediaForm.content);
      payload.append("sportCategory", mediaForm.sportCategory);
      payload.append("winner", mediaForm.winner);
      payload.append("runnerUp", mediaForm.runnerUp);

      if (mediaForm.image) {
        payload.append("image", mediaForm.image);
      }

      const response = await api.post("/media", payload, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setMediaMessage(response.data.message);
      setMediaForm({
        title: "",
        content: "",
        sportCategory: "",
        winner: "",
        runnerUp: "",
        image: null,
      });
      await loadDashboard();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to upload gallery photo.");
    }
  };

  const handleMediaDelete = async (mediaId) => {
    setMediaMessage("");
    setError("");

    try {
      const response = await api.delete(`/media/${mediaId}`);
      setMediaMessage(response.data.message);
      await loadDashboard();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to remove gallery photo.");
    }
  };

  return (
    <DashboardShell
      title="Main Admin Dashboard"
      subtitle="Run approvals, scheduling, notices, results, and winner-board publishing from one workspace."
      sidebar={<Sidebar title="Main Admin" items={sidebarItems} />}
    >
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {message ? <p className="text-sm text-green-700">{message}</p> : null}
      {mediaMessage ? <p className="text-sm text-green-700">{mediaMessage}</p> : null}

      <section id="admin-overview" className="scroll-mt-6 grid gap-4 xl:grid-cols-3">
        {adminBrief.map((item) => (
          <article key={item.title} className="glass-card rounded-[24px] p-5">
            <p className="text-sm uppercase tracking-[0.24em] text-[var(--muted)]">{item.title}</p>
            <h2 className="title-font mt-3 text-4xl font-bold" style={{ color: item.tone }}>
              {item.value}
            </h2>
            <p className="mt-3 text-sm text-[var(--muted)]">{item.detail}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Pending Colleges" value={data?.metrics?.pendingColleges ?? "--"} />
        <StatCard label="Total Registrations" value={data?.metrics?.totalRegistrations ?? "--"} tone="var(--accent)" />
        <StatCard label="Scheduled Matches" value={data?.metrics?.totalMatches ?? "--"} tone="#1d4ed8" />
        <StatCard label="Gallery Photos" value={data?.metrics?.galleryEntries ?? "--"} tone="#7c3aed" />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <AnalyticsChart title="Teams Per Sport" dataPoints={analyticsData} />
        <div className="glass-card rounded-[24px] p-5">
          <h3 className="title-font text-xl font-semibold">Pending Actions</h3>
          <div className="mt-5 space-y-4 text-sm">
            {(data?.registrations || []).slice(0, 5).map((registration) => (
              <div key={registration._id} className="rounded-2xl bg-white/85 p-4">
                <p className="font-semibold">{registration.collegeId?.collegeName || "College"}</p>
                <p className="text-[var(--muted)]">
                  {registration.sportCategory} | {registration.paymentStatus}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <AnalyticsChart title="Winner Team Performance" dataPoints={leaderboardData} />
        <div className="glass-card rounded-[24px] p-5">
          <h3 className="title-font text-xl font-semibold">Performance Leaderboard</h3>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Saving match results updates points automatically for the winning team and keeps this table current.
          </p>
          <div className="mt-5 space-y-4">
            {(data?.leaderboard || []).map((registration, index) => (
              <div key={registration._id} className="grid grid-cols-[auto_1fr_auto] items-center gap-4 rounded-2xl bg-white/85 p-4">
                <div className="title-font flex h-9 w-9 items-center justify-center rounded-full bg-[var(--ink)] text-sm font-bold text-white">
                  {index + 1}
                </div>
                <div>
                  <p className="font-semibold">{registration.collegeId?.collegeName || "College Team"}</p>
                  <p className="text-sm text-[var(--muted)]">
                    {registration.sportCategory} | W {registration.performance?.wins || 0} | L {registration.performance?.losses || 0} | D {registration.performance?.draws || 0}
                  </p>
                </div>
                <div className="text-right">
                  <p className="title-font text-2xl font-bold text-[var(--primary)]">{registration.performance?.points || 0}</p>
                  <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Points</p>
                </div>
              </div>
            ))}
            {!data?.leaderboard?.length ? (
              <p className="rounded-2xl bg-white/80 p-4 text-sm text-[var(--muted)]">
                No completed team performance yet.
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section id="admin-registrations" className="glass-card scroll-mt-6 rounded-[24px] p-5">
        <h3 className="title-font text-xl font-semibold">Player Registration Overview</h3>
        <div className="mt-5 space-y-4">
          {(data?.registrations || []).slice(0, 6).map((registration) => (
            <div key={registration._id} className="rounded-2xl bg-white/80 p-4">
              <p className="font-semibold">{registration.collegeId?.collegeName || "College"}</p>
              <p className="text-[var(--muted)]">
                {registration.sportCategory} | {registration.paymentStatus}
              </p>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Players: {registration.teamList?.length ?? 0} | Registered on {registration.createdAt ? new Date(registration.createdAt).toLocaleDateString() : "unknown"}
              </p>
            </div>
          ))}
          {!data?.registrations?.length ? (
            <p className="rounded-2xl bg-white/80 p-4 text-sm text-[var(--muted)]">
              No player registrations available yet.
            </p>
          ) : null}
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <div id="admin-approvals" className="glass-card scroll-mt-6 rounded-[24px] p-5">
          <h3 className="title-font text-xl font-semibold">Approve / Reject Colleges</h3>
          <div className="mt-5 space-y-4">
            {pendingColleges.length ? (
              pendingColleges.map((college) => (
                <div key={college._id} className="rounded-2xl bg-white/80 p-4">
                  <p className="font-semibold">{college.collegeName}</p>
                  <p className="text-sm text-[var(--muted)]">
                    {college.name} | {college.email}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => handleApproval(college._id, "Approved")}
                      className="rounded-full bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApproval(college._id, "Rejected")}
                      className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="rounded-2xl bg-white/80 p-4 text-sm text-[var(--muted)]">
                No pending college requests right now.
              </p>
            )}
          </div>
        </div>

        <form id="admin-scheduling" onSubmit={handleScheduleSubmit} className="glass-card scroll-mt-6 rounded-[24px] p-5">
          <h3 className="title-font text-xl font-semibold">Match Scheduling</h3>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <input
              className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3"
              placeholder="Sport Category"
              value={scheduleForm.sportCategory}
              onChange={(event) => setScheduleForm({ ...scheduleForm, sportCategory: event.target.value })}
            />
            <input
              type="date"
              className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3"
              value={scheduleForm.startDate}
              onChange={(event) => setScheduleForm({ ...scheduleForm, startDate: event.target.value })}
            />
            <input
              className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3 md:col-span-2"
              placeholder="Venues separated by commas"
              value={scheduleForm.venues}
              onChange={(event) => setScheduleForm({ ...scheduleForm, venues: event.target.value })}
            />
            <input
              type="number"
              className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3"
              placeholder="Slot Minutes"
              value={scheduleForm.slotMinutes}
              onChange={(event) => setScheduleForm({ ...scheduleForm, slotMinutes: event.target.value })}
            />
            <div className="grid grid-cols-2 gap-4">
              <label className="grid gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                Start Time
                <input
                  type="time"
                  className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-base font-normal tracking-normal text-[var(--ink)]"
                  value={scheduleForm.dailyStartTime}
                  onChange={(event) => setScheduleForm({ ...scheduleForm, dailyStartTime: event.target.value })}
                />
              </label>
              <label className="grid gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                End Time
                <input
                  type="time"
                  className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-base font-normal tracking-normal text-[var(--ink)]"
                  value={scheduleForm.dailyEndTime}
                  onChange={(event) => setScheduleForm({ ...scheduleForm, dailyEndTime: event.target.value })}
                />
              </label>
            </div>
          </div>
          <button
            type="submit"
            className="mt-4 rounded-full bg-[var(--ink)] px-5 py-2 text-sm font-semibold text-white"
          >
            Generate and Publish Schedule
          </button>
        </form>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <form id="admin-results" onSubmit={handleResultSubmit} className="glass-card scroll-mt-6 rounded-[24px] p-5">
          <h3 className="title-font text-xl font-semibold">Record Match Results</h3>
          <div className="mt-5 grid gap-4">
            <select
              className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3"
              value={resultForm.matchId}
              onChange={(event) => {
                const match = (data?.recentMatches || []).find((item) => item._id === event.target.value);

                setResultForm({
                  ...resultForm,
                  matchId: event.target.value,
                  sportCategory: match?.sportCategory || "",
                  teamAName: match?.teamA?.collegeName || "",
                  teamBName: match?.teamB?.collegeName || "",
                  customWinner: "",
                });
              }}
            >
              <option value="">Select Scheduled Match (optional)</option>
              {(data?.recentMatches || [])
                .filter((match) => match.status !== "Completed")
                .map((match) => (
                  <option key={match._id} value={match._id}>
                    {formatMatchTitle(match)} - {match.sportCategory || "Sport"}
                  </option>
                ))}
            </select>
            <div>
              <input
                className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3"
                list="result-game-options"
                placeholder="Game / Sport"
                value={resultForm.sportCategory}
                onChange={(event) => setResultForm({ ...resultForm, sportCategory: event.target.value })}
              />
              <datalist id="result-game-options">
                {mainSportNames.map((sport) => (
                  <option key={sport} value={sport} />
                ))}
              </datalist>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <input
                className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3"
                placeholder="Team A Name"
                value={resultForm.teamAName}
                onChange={(event) => setResultForm({ ...resultForm, teamAName: event.target.value })}
              />
              <input
                className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3"
                placeholder="Team B Name"
                value={resultForm.teamBName}
                onChange={(event) => setResultForm({ ...resultForm, teamBName: event.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <input
                type="number"
                className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3"
                placeholder={`${resultTeamAName} Score`}
                value={resultForm.teamAScore}
                onChange={(event) => setResultForm({ ...resultForm, teamAScore: event.target.value })}
              />
              <input
                type="number"
                className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3"
                placeholder={`${resultTeamBName} Score`}
                value={resultForm.teamBScore}
                onChange={(event) => setResultForm({ ...resultForm, teamBScore: event.target.value })}
              />
            </div>
            <label className="flex items-start gap-3 rounded-2xl bg-white/80 p-4 text-sm">
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 accent-[var(--primary)]"
                checked={resultForm.resultMode === "custom"}
                onChange={(event) =>
                  setResultForm({
                    ...resultForm,
                    resultMode: event.target.checked ? "custom" : "auto",
                    customWinner: "",
                  })
                }
              />
              <span>
                <span className="font-semibold text-[var(--ink)]">Customize winner</span>
                <span className="mt-1 block text-[var(--muted)]">
                  Use this when the official winner is decided by walkover, penalty, tie-breaker, or referee decision.
                </span>
              </span>
            </label>
            {resultForm.resultMode === "custom" ? (
              <select
                className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3"
                value={resultForm.customWinner}
                onChange={(event) => setResultForm({ ...resultForm, customWinner: event.target.value })}
                required
              >
                <option value="">Select Custom Result</option>
                <option value="teamA">{resultTeamAName} Wins</option>
                <option value="teamB">{resultTeamBName} Wins</option>
                <option value="draw">Draw</option>
              </select>
            ) : null}
          </div>
          {selectedMatch ? (
            <p className="mt-3 text-sm text-[var(--muted)]">
              {resultForm.resultMode === "custom"
                ? "Selected custom result will decide the winner and update performance points for both teams."
                : "Winner will be calculated from the score and performance points will update for both teams."}
            </p>
          ) : null}
          <button
            type="submit"
            className="mt-4 rounded-full bg-[var(--primary)] px-5 py-2 text-sm font-semibold text-white"
          >
            Save Result
          </button>
        </form>

        <form id="admin-notices" onSubmit={handleNoticeSubmit} className="glass-card scroll-mt-6 rounded-[24px] p-5">
          <h3 className="title-font text-xl font-semibold">Post Notice</h3>
          <div className="mt-5 grid gap-4">
            <input
              className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3"
              placeholder="Notice Title"
              value={noticeForm.title}
              onChange={(event) => setNoticeForm({ ...noticeForm, title: event.target.value })}
            />
            <textarea
              className="min-h-32 rounded-2xl border border-[var(--line)] bg-white px-4 py-3"
              placeholder="Notice Content"
              value={noticeForm.content}
              onChange={(event) => setNoticeForm({ ...noticeForm, content: event.target.value })}
            />
          </div>
          <button
            type="submit"
            className="mt-4 rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-white"
          >
            Publish Notice
          </button>
        </form>
      </section>

      <section className="glass-card rounded-[24px] p-5">
        <h3 className="title-font text-xl font-semibold">Saved Match Results</h3>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Results saved from the main admin form appear here after the dashboard refreshes.
        </p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {(data?.completedResults || []).map((match) => (
            <div key={match._id} className="rounded-2xl bg-white/80 p-4 text-sm">
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <div>
                  <p className="font-semibold">{getTeamName(match.teamA, "Team A")}</p>
                  <p className="title-font mt-1 text-2xl font-bold text-[var(--primary)]">{match.teamA?.score ?? 0}</p>
                </div>
                <span className="rounded-full bg-[var(--bg)] px-3 py-1 text-xs font-semibold text-[var(--muted)]">vs</span>
                <div className="text-right">
                  <p className="font-semibold">{getTeamName(match.teamB, "Team B")}</p>
                  <p className="title-font mt-1 text-2xl font-bold text-[var(--accent)]">{match.teamB?.score ?? 0}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 text-xs text-[var(--muted)]">
                <span className="rounded-full bg-[var(--bg)] px-3 py-1">{match.sportCategory || "Sport"}</span>
                <span className="rounded-full bg-[var(--bg)] px-3 py-1">Winner: {match.winner || "Pending"}</span>
                <span className="rounded-full bg-[var(--bg)] px-3 py-1">
                  {match.updatedAt ? new Date(match.updatedAt).toLocaleDateString() : "Saved"}
                </span>
              </div>
            </div>
          ))}
          {!data?.completedResults?.length ? (
            <p className="rounded-2xl bg-white/80 p-4 text-sm text-[var(--muted)] md:col-span-2">
              No saved match results yet.
            </p>
          ) : null}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="glass-card rounded-[24px] p-5">
          <h3 className="title-font text-xl font-semibold">Recent Notices</h3>
          <div className="mt-5 space-y-4">
            {(data?.notices || []).map((notice) => (
              <div key={notice._id} className="rounded-2xl bg-white/80 p-4">
                <p className="font-semibold">{notice.title}</p>
                <p className="mt-1 text-sm text-[var(--muted)]">{notice.content}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="glass-card rounded-[24px] p-5">
          <h3 className="title-font text-xl font-semibold">Recent Matches</h3>
          <div className="mt-5 space-y-4">
            {(data?.recentMatches || []).map((match) => (
              <div key={match._id} className="rounded-2xl bg-white/80 p-4 text-sm">
                <p className="font-semibold">
                  {formatMatchTitle(match)}
                </p>
                <p className="text-[var(--muted)]">
                  {match.sportCategory || "Sport"} | {match.date ? new Date(match.date).toLocaleDateString() : "Date pending"} | {match.venue || "Venue pending"}
                </p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Status: {match.status}{match.winner ? ` | Winner: ${match.winner}` : ""}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="admin-gallery" className="glass-card scroll-mt-6 rounded-[24px] p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h3 className="title-font text-xl font-semibold">Gallery Section</h3>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Add event photos, winner highlights, and captions for the public Gallery page.
            </p>
          </div>
          <Link
            to="/gallery"
            className="inline-flex w-fit items-center rounded-full border border-[var(--line)] bg-white px-4 py-2 text-sm font-semibold text-[var(--ink)]"
          >
            View Gallery
          </Link>
        </div>

        <form onSubmit={handleMediaSubmit} className="mt-5">
          <div className="grid gap-4 md:grid-cols-2">
            <input
              className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3"
              placeholder="Photo Title"
              value={mediaForm.title}
              onChange={(event) => setMediaForm({ ...mediaForm, title: event.target.value })}
            />
            <input
              className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3"
              placeholder="Sport Category"
              value={mediaForm.sportCategory}
              onChange={(event) => setMediaForm({ ...mediaForm, sportCategory: event.target.value })}
            />
            <input
              className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3"
              placeholder="Winner"
              value={mediaForm.winner}
              onChange={(event) => setMediaForm({ ...mediaForm, winner: event.target.value })}
            />
            <input
              className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3"
              placeholder="Runner Up"
              value={mediaForm.runnerUp}
              onChange={(event) => setMediaForm({ ...mediaForm, runnerUp: event.target.value })}
            />
            <textarea
              className="min-h-28 rounded-2xl border border-[var(--line)] bg-white px-4 py-3 md:col-span-2"
              placeholder="Photo caption / short summary"
              value={mediaForm.content}
              onChange={(event) => setMediaForm({ ...mediaForm, content: event.target.value })}
            />
            <input
              type="file"
              accept="image/*"
              className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3 md:col-span-2"
              onChange={(event) => setMediaForm({ ...mediaForm, image: event.target.files?.[0] || null })}
            />
            {mediaForm.image ? (
              <p className="rounded-2xl bg-white/80 px-4 py-3 text-sm text-[var(--muted)] md:col-span-2">
                Selected image: <span className="font-semibold text-[var(--ink)]">{mediaForm.image.name}</span>
              </p>
            ) : null}
          </div>
          <button
            type="submit"
            className="mt-4 rounded-full bg-[var(--ink)] px-5 py-2 text-sm font-semibold text-white"
          >
            Add Photo To Gallery
          </button>
        </form>

        <div className="mt-6">
          <h4 className="font-semibold">Recent Gallery Photos</h4>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {(data?.recentMedia || []).map((item) => (
              <article key={item._id} className="rounded-2xl bg-white/80 p-4 text-sm">
                <p className="font-semibold">{item.title || "Gallery Photo"}</p>
                <p className="mt-1 text-[var(--muted)]">
                  {item.result?.sportCategory || "Event"}{item.result?.winner ? ` | Winner: ${item.result.winner}` : ""}
                </p>
                <button
                  type="button"
                  onClick={() => handleMediaDelete(item._id)}
                  className="mt-4 rounded-full bg-red-600 px-4 py-2 text-xs font-semibold text-white"
                >
                  Remove
                </button>
              </article>
            ))}
            {!data?.recentMedia?.length ? (
              <p className="rounded-2xl bg-white/80 p-4 text-sm text-[var(--muted)] md:col-span-2 xl:col-span-3">
                No gallery photos uploaded yet.
              </p>
            ) : null}
          </div>
        </div>
      </section>
    </DashboardShell>
  );
};

export default MainAdminDashboard;
