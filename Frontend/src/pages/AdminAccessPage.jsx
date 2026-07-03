import { Link } from "react-router-dom";
import SectionHeader from "../components/SectionHeader.jsx";

const AdminAccessPage = () => (
  <div className="space-y-8">
    <section className="glass-card rounded-[36px] px-6 py-8 md:px-10 md:py-12">
      <SectionHeader
        eyebrow="Admin Panel"
        title="Access tournament administration"
        description="Use this area to enter the protected admin flow. Main admins manage approvals, schedules, notices, and winners, while college admins handle their team registrations and payments."
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_0.9fr]">
        <div className="rounded-[28px] bg-[linear-gradient(135deg,rgba(21,32,43,0.96),rgba(15,118,110,0.9))] p-6 text-white shadow-lg">
          <p className="title-font text-xs uppercase tracking-[0.32em] text-white/65">Admin Access</p>
          <h2 className="title-font mt-3 text-3xl font-bold">Enter the protected admin flow</h2>
          <p className="mt-4 text-sm text-white/75">
            Choose the right login path for main admins or college admins.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/login?type=admin" className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-[var(--ink)]">
              Admin Login
            </Link>
            <Link
              to="/login?type=college"
              className="rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-white"
            >
              College Login
            </Link>
            <Link
              to="/register"
              className="rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-white"
            >
              Register College Admin
            </Link>
          </div>
        </div>

        <div className="grid gap-4">
          <div className="rounded-[26px] bg-white/85 p-5">
            <p className="title-font text-xs uppercase tracking-[0.28em] text-[var(--primary)]">Main Admin Tasks</p>
            <p className="mt-3 text-sm text-[var(--muted)]">
              Approve colleges, generate schedules, record results, publish notices, and upload winner-board media.
            </p>
          </div>
          <div className="rounded-[26px] bg-white/85 p-5">
            <p className="title-font text-xs uppercase tracking-[0.28em] text-[var(--accent)]">College Admin Tasks</p>
            <p className="mt-3 text-sm text-[var(--muted)]">
              Submit team rosters, complete payments, track notices, and review match schedules for your college.
            </p>
          </div>
          <div className="rounded-[26px] bg-white/85 p-5">
            <p className="title-font text-xs uppercase tracking-[0.28em] text-[#1d4ed8]">Quick Navigation</p>
            <p className="mt-3 text-sm text-[var(--muted)]">
              Jump straight to public gallery and player registration pages from here.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                to="/gallery"
                className="rounded-full border border-[var(--ink)] px-4 py-2 text-sm font-semibold text-[var(--ink)]"
              >
                Gallery
              </Link>
              <Link
                to="/player-registration"
                className="rounded-full bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white"
              >
                Player Registration
              </Link>
            </div>
          </div>
          <div className="rounded-[26px] bg-white/85 p-5">
            <p className="title-font text-xs uppercase tracking-[0.28em] text-[#1d4ed8]">Authentication Flow</p>
            <p className="mt-3 text-sm text-[var(--muted)]">
              After login, each user is sent to the protected dashboard that matches their role.
            </p>
          </div>
        </div>
      </div>
    </section>
  </div>
);

export default AdminAccessPage;
