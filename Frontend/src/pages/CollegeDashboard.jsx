import { useEffect, useMemo, useState } from "react";
import api from "../api/client.js";
import AnalyticsChart from "../components/AnalyticsChart.jsx";
import DashboardShell from "../components/DashboardShell.jsx";
import Sidebar from "../components/Sidebar.jsx";
import StatCard from "../components/StatCard.jsx";
import { mainSportNames, sportPlayerRequirements } from "../config/sports.js";

const sidebarItems = [
  { label: "Overview", icon: "dashboard", description: "Quick summary of registration and schedule status." },
  { label: "Performance", icon: "winners", description: "See points, wins, losses, and score movement." },
  { label: "Global Notices", icon: "notices", description: "Read urgent updates pushed by main admin." },
  { label: "Match Schedule", icon: "schedule", description: "Track upcoming fixtures for your college." },
  { label: "Player Registration", icon: "registration", description: "Register players after college approval." },
  { label: "Premium Payment", icon: "payments", description: "Pay entry fees and retry failed payments." },
];

const emptyPlayer = { name: "", age: "", position: "", jerseyNumber: "" };
const getTeamName = (team, fallback = "Team") => team?.collegeName || fallback;
const formatMatchTitle = (match) => `${getTeamName(match?.teamA, "Team A")} vs ${getTeamName(match?.teamB, "Team B")}`;
const buildRequiredTeamList = (sportCategory, currentPlayers = []) => {
  const requiredPlayers = sportPlayerRequirements[sportCategory] || 1;

  return Array.from({ length: requiredPlayers }, (_, index) => ({
    ...emptyPlayer,
    ...(currentPlayers[index] || {}),
  }));
};

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const openRazorpayCheckout = async ({ checkout, registrationId, sportCategory, onSuccess, onError }) => {
  const scriptLoaded = await loadRazorpayScript();

  if (!scriptLoaded) {
    onError("Unable to load Razorpay checkout.");
    return;
  }

  const razorpay = new window.Razorpay({
    key: checkout.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
    amount: checkout.amount,
    currency: checkout.currency,
    name: "Sports Management System",
    description: `${sportCategory} Premium Tournament`,
    order_id: checkout.orderId,
    handler: async (response) => {
      try {
        await api.post("/payments/verify/razorpay", {
          ...response,
          registrationId,
        });
        await onSuccess();
      } catch (verifyError) {
        onError(verifyError.response?.data?.message || "Payment completed but verification failed.");
      }
    },
    modal: {
      ondismiss: () => onError("Payment was cancelled. You can retry from your dashboard."),
    },
    prefill: {
      email: JSON.parse(localStorage.getItem("sports-auth") || "{}")?.email,
    },
  });

  razorpay.open();
};

const CollegeDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [form, setForm] = useState({
    sportCategory: "",
    isPremium: false,
    paymentProvider: "razorpay",
    teamList: [emptyPlayer],
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const performanceData = useMemo(
    () =>
      (dashboard?.registrations || []).map((registration) => ({
        label: registration.sportCategory,
        value: registration.performance?.points || 0,
      })),
    [dashboard]
  );

  const performanceSummary = useMemo(
    () =>
      (dashboard?.registrations || []).reduce(
        (summary, registration) => {
          const performance = registration.performance || {};

          return {
            matchesPlayed: summary.matchesPlayed + (performance.matchesPlayed || 0),
            wins: summary.wins + (performance.wins || 0),
            losses: summary.losses + (performance.losses || 0),
            draws: summary.draws + (performance.draws || 0),
            points: summary.points + (performance.points || 0),
          };
        },
        { matchesPlayed: 0, wins: 0, losses: 0, draws: 0, points: 0 }
      ),
    [dashboard]
  );

  const requiredPlayers = sportPlayerRequirements[form.sportCategory] || 0;
  const completedPlayers = form.teamList.filter(
    (player) =>
      player.name.trim() &&
      player.age &&
      player.position.trim() &&
      player.jerseyNumber
  ).length;

  const loadDashboard = async () => {
    try {
      const { data } = await api.get("/college/dashboard");
      setDashboard(data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load college dashboard.");
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const updatePlayer = (index, field, value) => {
    setForm((current) => ({
      ...current,
      teamList: current.teamList.map((player, playerIndex) =>
        playerIndex === index ? { ...player, [field]: value } : player
      ),
    }));
  };

  const addPlayer = () => {
    setForm((current) => ({
      ...current,
      teamList: [...current.teamList, emptyPlayer],
    }));
  };

  const submitRegistration = async (event) => {
  event.preventDefault();
  setMessage("");
  setError("");

  
  if (!form.sportCategory) {
    setError("Please select a game.");
    return;
  }

  if (form.teamList.length === 0) {
    setError("Add at least one player.");
    return;
  }

  if (form.teamList.length !== requiredPlayers) {
    setError(`${form.sportCategory} team requires exactly ${requiredPlayers} players.`);
    return;
  }

  const invalidPlayer = form.teamList.find(
    (player) =>
      !player.name.trim() ||
      !player.age ||
      !player.position.trim() ||
      !player.jerseyNumber
  );

  if (invalidPlayer) {
    setError(`Please fill all ${requiredPlayers} ${form.sportCategory} player details before registration.`);
    return;
  }

  // ✅ API CALL
  try {
    const { data } = await api.post("/college/registrations", {
      ...form,
      paymentProvider: form.isPremium ? form.paymentProvider : undefined,
      teamList: form.teamList.map((player) => ({
        ...player,
        age: Number(player.age),
        jerseyNumber: Number(player.jerseyNumber),
      })),
    });

    setMessage(data.message);
    await loadDashboard();
  } catch (err) {
    setError(err.response?.data?.message || "Registration failed.");
  }
};

  const retryPayment = async (registration) => {
    setMessage("");
    setError("");

    try {
      const { data } = await api.post(`/payments/retry/${registration._id}`, {
        paymentProvider: registration.paymentProvider === "free" ? "razorpay" : registration.paymentProvider,
      });

      if (data.checkout?.url) {
        window.location.href = data.checkout.url;
        return;
      }

      if (data.checkout?.provider === "razorpay") {
        await openRazorpayCheckout({
          checkout: data.checkout,
          registrationId: registration._id,
          sportCategory: registration.sportCategory,
          onSuccess: async () => {
            setMessage("Payment retry succeeded and registration confirmed.");
            await loadDashboard();
          },
          onError: setError,
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to retry payment.");
    }
  };

  return (
    <DashboardShell
      title="College Admin Dashboard"
      subtitle="After college registration and login, college admins can register players game-wise and manage payments."
      sidebar={<Sidebar title="College Admin" items={sidebarItems} />}
    >
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {message ? <p className="text-sm text-green-700">{message}</p> : null}

      <section className="grid gap-4 md:grid-cols-4">
        <StatCard label="Total Registrations" value={dashboard?.registrations?.length ?? 0} />
        <StatCard label="Upcoming Matches" value={dashboard?.matches?.length ?? 0} tone="var(--accent)" />
        <StatCard label="Performance Points" value={performanceSummary.points} tone="var(--primary)" />
        <StatCard
          label="Completed Payments"
          value={
            dashboard?.registrations?.filter((registration) => registration.paymentStatus === "Completed")
              .length ?? 0
          }
          tone="#1d4ed8"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <AnalyticsChart title="Performance Points" dataPoints={performanceData} />
        <div className="glass-card rounded-[24px] p-5">
          <h3 className="title-font text-xl font-semibold">Global Notices</h3>
          <div className="mt-5 space-y-4">
            {(dashboard?.notices || []).map((notice) => (
              <div key={notice._id} className="rounded-2xl bg-white/85 p-4">
                <p className="font-semibold">{notice.title}</p>
                <p className="mt-1 text-sm text-[var(--muted)]">{notice.content}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="glass-card rounded-[24px] p-5">
        <h3 className="title-font text-xl font-semibold">Team Performance</h3>
        <p className="mt-2 text-sm text-[var(--muted)]">
          These numbers update when the main admin records match results and winners.
        </p>
        <div className="mt-5 grid gap-4 md:grid-cols-4">
          <StatCard label="Matches Played" value={performanceSummary.matchesPlayed} />
          <StatCard label="Wins" value={performanceSummary.wins} tone="var(--primary)" />
          <StatCard label="Draws" value={performanceSummary.draws} tone="#1d4ed8" />
          <StatCard label="Losses" value={performanceSummary.losses} tone="var(--accent)" />
        </div>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {(dashboard?.registrations || []).map((registration) => (
            <div key={registration._id} className="rounded-2xl bg-white/85 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{registration.sportCategory}</p>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    Played {registration.performance?.matchesPlayed || 0} | Won {registration.performance?.wins || 0} | Lost {registration.performance?.losses || 0} | Draw {registration.performance?.draws || 0}
                  </p>
                </div>
                <div className="text-right">
                  <p className="title-font text-2xl font-bold text-[var(--primary)]">{registration.performance?.points || 0}</p>
                  <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Points</p>
                </div>
              </div>
              <p className="mt-3 text-xs text-[var(--muted)]">
                Score For {registration.performance?.scoresFor || 0} | Score Against {registration.performance?.scoresAgainst || 0}
              </p>
            </div>
          ))}
          {!dashboard?.registrations?.length ? (
            <p className="rounded-2xl bg-white/80 p-4 text-sm text-[var(--muted)]">
              Register players first. Performance appears after match results are saved.
            </p>
          ) : null}
        </div>
      </section>

      <section className="glass-card rounded-[24px] p-5">
        <h3 className="title-font text-xl font-semibold">Premium Payment Status</h3>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {(dashboard?.registrations || [])
            .filter((registration) => registration.isPremium)
            .map((registration) => (
              <div key={registration._id} className="rounded-2xl bg-white/85 p-4">
                <p className="font-semibold">{registration.sportCategory}</p>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  Status: {registration.paymentStatus} | Provider: {registration.paymentProvider}
                </p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Transaction: {registration.transactionId || "Awaiting completion"}
                </p>
                {registration.paymentStatus === "Failed" || registration.paymentStatus === "Pending" ? (
                  <button
                    type="button"
                    onClick={() => retryPayment(registration)}
                    className="mt-4 rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
                  >
                    Retry Payment
                  </button>
                ) : null}
              </div>
            ))}
          {!dashboard?.registrations?.some((registration) => registration.isPremium) ? (
            <p className="rounded-2xl bg-white/80 p-4 text-sm text-[var(--muted)]">
              No premium tournament registrations yet.
            </p>
          ) : null}
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <div className="glass-card rounded-[24px] p-5">
          <h3 className="title-font text-xl font-semibold">Match Schedule</h3>
          <div className="mt-5 space-y-4">
            {(dashboard?.matches || []).map((match) => (
              <div key={match._id} className="rounded-2xl bg-white/80 p-4 text-sm">
                <p className="font-semibold">
                  {formatMatchTitle(match)}
                </p>
                <p className="text-[var(--muted)]">
                  {match.date ? new Date(match.date).toLocaleDateString() : "Date pending"} | {match.time || "Time pending"} | {match.venue || "Venue pending"}
                </p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Status: {match.status}{match.winner ? ` | Winner: ${match.winner}` : ""}
                </p>
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={submitRegistration} className="glass-card rounded-[24px] p-5">
          <h3 className="title-font text-xl font-semibold">Player Registration</h3>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Register players here after your college account is created and approved. Choose one main game, then add
            all players for that team.
          </p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <select
              className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3"
              value={form.sportCategory}
              onChange={(event) => {
                const sportCategory = event.target.value;
                setForm({
                  ...form,
                  sportCategory,
                  teamList: sportCategory ? buildRequiredTeamList(sportCategory, form.teamList) : [emptyPlayer],
                });
              }}
              required
            >
              <option value="">Select Game</option>
              {mainSportNames.map((sport) => (
                <option key={sport} value={sport}>
                  {sport}
                </option>
              ))}
            </select>
            {form.isPremium ? (
              <select
                className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3"
                value={form.paymentProvider}
                onChange={(event) => setForm({ ...form, paymentProvider: event.target.value })}
              >
                <option value="razorpay">Razorpay</option>
                <option value="stripe">Stripe</option>
              </select>
            ) : null}
            <label className="flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-white px-4 py-3 md:col-span-2">
              <input
                type="checkbox"
                checked={form.isPremium}
                onChange={(event) => setForm({ ...form, isPremium: event.target.checked })}
              />
              Premium Tournament
            </label>
          </div>

          {form.sportCategory ? (
            <p className="mt-4 rounded-2xl bg-white/80 p-4 text-sm text-[var(--muted)]">
              {form.sportCategory} requires exactly {requiredPlayers} players. Completed {completedPlayers} of {requiredPlayers}.
            </p>
          ) : null}

          <div className="mt-5 space-y-4">
            {form.teamList.map((player, index) => (
              <div key={index} className="grid gap-3 rounded-2xl bg-white/85 p-4 md:grid-cols-4">
                <input
                  className="rounded-2xl border border-[var(--line)] px-3 py-2"
                  placeholder="Player Name"
                  value={player.name}
                  onChange={(event) => updatePlayer(index, "name", event.target.value)}
                />
                <input
                  className="rounded-2xl border border-[var(--line)] px-3 py-2"
                  placeholder="Age"
                  value={player.age}
                  onChange={(event) => updatePlayer(index, "age", event.target.value)}
                />
                <input
                  className="rounded-2xl border border-[var(--line)] px-3 py-2"
                  placeholder="Position"
                  value={player.position}
                  onChange={(event) => updatePlayer(index, "position", event.target.value)}
                />
                <input
                  className="rounded-2xl border border-[var(--line)] px-3 py-2"
                  placeholder="Jersey #"
                  value={player.jerseyNumber}
                  onChange={(event) => updatePlayer(index, "jerseyNumber", event.target.value)}
                />
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-3">
            {!form.sportCategory ? (
              <button
                type="button"
                onClick={addPlayer}
                className="rounded-full border border-[var(--ink)] px-4 py-2 text-sm font-semibold"
              >
                Add Player
              </button>
            ) : null}
            <button
              type="submit"
              className="rounded-full bg-[var(--primary)] px-5 py-2 text-sm font-semibold text-white"
            >
              Register Players
            </button>
          </div>
        </form>
      </section>
    </DashboardShell>
  );
};

export default CollegeDashboard;
