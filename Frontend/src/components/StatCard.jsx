const StatCard = ({ label, value, tone = "var(--primary)" }) => (
  <div className="glass-card rounded-[24px] p-5">
    <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">{label}</p>
    <h3 className="title-font mt-3 text-3xl font-bold" style={{ color: tone }}>
      {value}
    </h3>
  </div>
);

export default StatCard;
