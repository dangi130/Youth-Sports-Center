import { Menu, ShieldCheck, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";

const navItems = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Match Schedule", to: "/matches" },
  { label: "Winners", to: "/winners" },
  { label: "Performance", to: "/performance" },
  { label: "Player Registration", to: "/player-registration" },
  { label: "Gallery", to: "/gallery" },
  { label: "Contact", to: "/contact" },
  { label: "Login", to: "/login" },
];

const linkClassName = ({ isActive }) =>
  [
    "rounded-lg px-3 py-2 text-sm font-medium transition",
    isActive ? "bg-[var(--ink)] text-white shadow-sm" : "text-[var(--ink)] hover:bg-white/80",
  ].join(" ");

const PublicLayout = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 px-4 pt-4">
        <div className="glass-card mx-auto max-w-7xl rounded-2xl px-5 py-4">
          <div className="flex items-center justify-between gap-4">
            <Link to="/" className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--ink)] text-white">
                <ShieldCheck size={20} />
              </div>
              <div>
                <p className="title-font text-sm font-bold">Youth Sports Center</p>
                <p className="text-xs uppercase tracking-[0.28em] text-[var(--muted)]">
                  Tournament Portal
                </p>
              </div>
            </Link>

            <nav className="hidden flex-wrap items-center gap-2 lg:flex">
              {navItems.map((item) => (
                <NavLink key={item.to} to={item.to} className={linkClassName} end={item.to === "/"}>
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <button
              type="button"
              onClick={() => setMenuOpen((current) => !current)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--line)] bg-white/80 text-[var(--ink)] lg:hidden"
              aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          {menuOpen ? (
            <nav className="mt-4 grid gap-2 lg:hidden">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={linkClassName}
                  end={item.to === "/"}
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          ) : null}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8">
        <Outlet />
      </main>

      <footer className="px-4 pb-6">
        <div className="mx-auto max-w-7xl rounded-2xl border border-[var(--line)] bg-white px-6 py-6 text-[var(--ink)] shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="title-font text-lg font-bold">Support Desk</p>
              <p className="mt-1 text-sm text-[var(--muted)]">Contact us for tournament support.</p>
            </div>
            <div className="grid gap-3 text-sm sm:grid-cols-3">
              <div className="rounded-xl bg-[var(--bg)] px-4 py-3">
                <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Email</p>
                <p className="mt-1 font-semibold">mukulsingh2608@gmail.com</p>
              </div>
              <div className="rounded-xl bg-[var(--bg)] px-4 py-3">
                <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Phone</p>
                <p className="mt-1 font-semibold">+91 62021 44859</p>
              </div>
              <div className="rounded-xl bg-[var(--bg)] px-4 py-3">
                <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Hours</p>
                <p className="mt-1 font-semibold">9:00 AM to 6:00 PM</p>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
