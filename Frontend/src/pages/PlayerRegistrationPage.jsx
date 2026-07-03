import { ArrowRight, Building2, CheckCircle2, LogIn, UserPlus } from "lucide-react";
import { Link } from "react-router-dom";
import SectionHeader from "../components/SectionHeader.jsx";
import { mainSports } from "../config/sports.js";
import { useAuth } from "../context/AuthContext.jsx";

const steps = [
  {
    title: "College Registration",
    description: "First, the college admin creates the college account from the registration page.",
    icon: Building2,
  },
  {
    title: "Admin Approval And Login",
    description: "After approval, the college admin logs in with the registered email and password.",
    icon: LogIn,
  },
  {
    title: "Player Registration",
    description: "Inside the college dashboard, the college admin registers players game-wise.",
    icon: UserPlus,
  },
];

const PlayerRegistrationPage = () => {
  const { auth } = useAuth();
  const isCollegeAdmin = auth?.role === "CollegeAdmin";

  return (
    <div className="space-y-8">
      <section className="glass-card rounded-[36px] px-6 py-8 md:px-10 md:py-12">
        <SectionHeader
          eyebrow="Player Registration"
          title="Players are registered by the college admin after college registration"
          description="Player registration is not a public open form. College admins register Cricket, Badminton, Football, Basketball, and Volleyball players from their dashboard."
        />

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <article key={step.title} className="rounded-2xl bg-white/88 p-5 shadow-sm">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--ink)] text-white">
                    <Icon size={22} />
                  </div>
                  <span className="title-font text-sm font-bold text-[var(--muted)]">Step {index + 1}</span>
                </div>
                <h2 className="title-font mt-4 text-xl font-bold">{step.title}</h2>
                <p className="mt-3 text-sm text-[var(--muted)]">{step.description}</p>
              </article>
            );
          })}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {mainSports.map((sport) => {
            const Icon = sport.icon;
            return (
              <article key={sport.name} className="rounded-2xl bg-white/88 p-5 shadow-sm">
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-xl text-white"
                  style={{ backgroundColor: sport.color }}
                >
                  <Icon size={20} />
                </div>
                <h2 className="title-font mt-4 text-xl font-bold">{sport.name}</h2>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  Required team size: {sport.requiredPlayers} players
                </p>
              </article>
            );
          })}
        </div>

        <div className="mt-8 rounded-2xl bg-[var(--ink)] p-6 text-white">
          <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold text-white/85">
                <CheckCircle2 size={18} />
                Correct Flow
              </p>
              <h2 className="title-font mt-3 text-2xl font-bold">
                College registration ke baad college wale hi player registration karenge
              </h2>
              <p className="mt-3 max-w-3xl text-sm text-white/75">
                Public users should register the college first. Player names, age, position, jersey number, and game
                selection are handled from the protected college dashboard.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {isCollegeAdmin ? (
                <Link
                  to="/college-dashboard"
                  className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-[var(--ink)]"
                >
                  Open Dashboard
                  <ArrowRight size={17} />
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-[var(--ink)]"
                  >
                    Register College
                    <ArrowRight size={17} />
                  </Link>
                  <Link
                    to="/login"
                    className="rounded-lg border border-white/25 px-5 py-3 text-sm font-semibold text-white"
                  >
                    College Login
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PlayerRegistrationPage;
