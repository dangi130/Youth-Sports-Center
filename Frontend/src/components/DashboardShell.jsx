import { LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const DashboardShell = ({ title, subtitle, sidebar, children }) => {
  const { auth, logout } = useAuth();

  return (
    <div className="mx-auto grid min-h-screen max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[280px_1fr]">
      {sidebar}
      <main className="space-y-6">
        <header className="glass-card rounded-[28px] p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="title-font text-xs uppercase tracking-[0.35em] text-[var(--accent)]">
                Sports Tournament Management
              </p>
              <h1 className="title-font mt-3 text-3xl font-bold">{title}</h1>
              <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">{subtitle}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold">{auth?.name}</p>
              <p className="text-xs text-[var(--muted)]">{auth?.email}</p>
              <button
                type="button"
                onClick={logout}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-4 py-2 text-sm font-medium text-white"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
};

export default DashboardShell;
