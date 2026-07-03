import { CalendarDays, CreditCard, Image, LayoutDashboard, Megaphone, Trophy, Users } from "lucide-react";

const iconMap = {
  dashboard: LayoutDashboard,
  notices: Megaphone,
  schedule: CalendarDays,
  registration: Users,
  payments: CreditCard,
  winners: Trophy,
  gallery: Image,
};

const scrollToSection = (targetId) => {
  const section = document.getElementById(targetId);

  if (section) {
    section.scrollIntoView({ behavior: "smooth", block: "start" });
  }
};

const Sidebar = ({ title, items }) => (
  <aside className="glass-card rounded-[28px] p-6">
    <div className="mb-8">
      <p className="title-font text-xs uppercase tracking-[0.35em] text-[var(--primary)]">Control Hub</p>
      <h2 className="title-font mt-3 text-2xl font-bold">{title}</h2>
    </div>
    <nav className="space-y-3">
      {items.map((item) => {
        const Icon = iconMap[item.icon] || LayoutDashboard;
        return (
          <button
            key={item.label}
            type="button"
            onClick={() => scrollToSection(item.targetId)}
            className="w-full rounded-2xl border border-[var(--line)] bg-white/80 px-4 py-3 text-left text-sm shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[var(--primary)] hover:bg-white hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:ring-offset-2"
          >
            <div className="flex items-center gap-3 font-semibold text-[var(--ink)]">
              <Icon size={18} />
              {item.label}
            </div>
            <p className="mt-1 text-xs text-[var(--muted)]">{item.description}</p>
          </button>
        );
      })}
    </nav>
  </aside>
);

export default Sidebar;
