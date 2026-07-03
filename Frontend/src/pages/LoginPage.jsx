import { Building2, Eye, EyeOff, Home, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const loginTypes = {
  college: {
    label: "College Login",
    eyebrow: "College Access",
    title: "Login as College Admin",
    description: "College admins can register players game-wise, view match schedules, read notices, and manage payments.",
    expectedRole: "CollegeAdmin",
    redirect: "/college-dashboard",
    icon: Building2,
  },
  admin: {
    label: "Admin Login",
    eyebrow: "Main Admin Access",
    title: "Login as Main Admin",
    description: "Main admins can approve colleges, publish schedules, post notices, record results, and manage winners.",
    expectedRole: "MainAdmin",
    redirect: "/main-admin",
    icon: ShieldCheck,
  },
};

const LoginPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { login, loading } = useAuth();
  const selectedType = searchParams.get("type") === "admin" ? "admin" : "college";
  const loginType = loginTypes[selectedType];
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      const user = await login(form);
      if (user.role !== loginType.expectedRole) {
        setError(
          selectedType === "admin"
            ? "This account is not a main admin account. Please use College Login."
            : "This account is not a college admin account. Please use Admin Login."
        );
        return;
      }
      navigate(loginType.redirect);
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please retry.");
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-6">
      <div className="mb-4 flex w-full justify-end">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-white/85 px-4 py-2 text-sm font-semibold text-[var(--ink)] shadow-sm transition hover:bg-white"
        >
          <Home size={17} />
          Home
        </Link>
      </div>
      <div className="flex flex-1 items-center">
      <div className="grid w-full gap-6 lg:grid-cols-[1.08fr_0.92fr]">
        <section className="glass-card relative overflow-hidden rounded-[36px] p-8 md:p-10">
          <div className="absolute inset-x-0 top-0 h-40 bg-[linear-gradient(135deg,rgba(15,118,110,0.18),rgba(12,74,110,0.08),transparent)]" />
          <div className="relative">
            <p className="title-font text-xs uppercase tracking-[0.45em] text-[var(--accent)]">
              Login Section
            </p>
            <h1 className="title-font mt-4 max-w-2xl text-4xl font-bold md:text-5xl">
              Choose College Login or Admin Login
            </h1>
            <p className="mt-4 max-w-2xl text-base text-[var(--muted)]">
              College admins register players after college registration. Main admins control approvals,
              schedules, notices, results, and winners.
            </p>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {Object.entries(loginTypes).map(([type, item]) => {
                const Icon = item.icon;
                const active = selectedType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      setError("");
                      setSearchParams({ type });
                    }}
                    className={`rounded-2xl p-5 text-left shadow-sm transition ${
                      active ? "bg-[var(--ink)] text-white" : "bg-white/88 text-[var(--ink)] hover:-translate-y-0.5"
                    }`}
                  >
                    <Icon className={active ? "text-white" : "text-[var(--primary)]"} size={26} />
                    <p className="title-font mt-4 text-xl font-bold">{item.label}</p>
                    <p className={active ? "mt-2 text-sm text-white/75" : "mt-2 text-sm text-[var(--muted)]"}>
                      {item.description}
                    </p>
                  </button>
                );
              })}
            </div>

          </div>
        </section>

        <form onSubmit={handleSubmit} className="glass-card w-full rounded-[36px] p-8 md:p-10">
          <p className="title-font text-xs uppercase tracking-[0.45em] text-[var(--primary)]">
            {loginType.eyebrow}
          </p>
          <h2 className="title-font mt-3 text-3xl font-bold">{loginType.title}</h2>
          <p className="mt-3 text-sm text-[var(--muted)]">
            {loginType.description}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl bg-white/75 p-2">
            {Object.entries(loginTypes).map(([type, item]) => (
              <button
                key={type}
                type="button"
                onClick={() => {
                  setError("");
                  setSearchParams({ type });
                }}
                className={
                  selectedType === type
                    ? "rounded-xl bg-[var(--ink)] px-3 py-2 text-sm font-semibold text-white"
                    : "rounded-xl px-3 py-2 text-sm font-semibold text-[var(--muted)]"
                }
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="mt-8 space-y-4">
            <label className="block">
              <span className="mb-2 block text-sm font-medium">Email</span>
              <input
                className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3"
                placeholder={selectedType === "admin" ? "admin@example.com" : "college@example.com"}
                type="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium">Password</span>
              <div className="flex overflow-hidden rounded-2xl border border-[var(--line)] bg-white">
                <input
                  className="w-full bg-transparent px-4 py-3 outline-none"
                  placeholder="Enter your password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={(event) => setForm({ ...form, password: event.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  className="px-4 text-[var(--muted)]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>
          </div>

          {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full rounded-full bg-[var(--ink)] px-4 py-3 font-semibold text-white"
          >
            {loading ? "Logging in..." : loginType.label}
          </button>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm text-[var(--muted)]">
            {selectedType === "college" ? (
              <>
                <span>Need a college account first?</span>
                <Link to="/register" className="font-semibold text-[var(--primary)]">
                  Register a college
                </Link>
              </>
            ) : null}
          </div>
        </form>
      </div>
      </div>
    </div>
  );
};

export default LoginPage;
