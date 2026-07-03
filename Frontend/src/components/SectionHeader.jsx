const SectionHeader = ({ eyebrow, title, description, align = "left" }) => (
  <div className={align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
    {eyebrow ? (
      <p className="title-font text-sm uppercase tracking-[0.35em] text-[var(--accent)]">{eyebrow}</p>
    ) : null}
    <h2 className="title-font mt-3 text-3xl font-bold md:text-4xl">{title}</h2>
    {description ? <p className="mt-3 text-base text-[var(--muted)]">{description}</p> : null}
  </div>
);

export default SectionHeader;
