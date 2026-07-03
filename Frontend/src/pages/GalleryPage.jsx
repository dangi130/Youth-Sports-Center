import { useEffect, useState } from "react";
import api, { getAssetUrl } from "../api/client.js";
import SectionHeader from "../components/SectionHeader.jsx";

const sampleGallery = [
  {
    _id: "sample-gallery-1",
    title: "Opening Ceremony",
    content: "Teams gather for the first day of tournament play.",
    imageUrl: "https://images.unsplash.com/photo-1526232761682-d26e03ac148e?auto=format&fit=crop&w=900&q=80",
    result: { sportCategory: "All Sports", winner: "Event Start" },
    source: "Youth Sports Center",
  },
  {
    _id: "sample-gallery-2",
    title: "Final Match Moment",
    content: "A highlight frame for the winner-board gallery.",
    imageUrl: "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=900&q=80",
    result: { sportCategory: "Football", winner: "Champion Team" },
    source: "Winner Board",
  },
  {
    _id: "sample-gallery-3",
    title: "Medal Presentation",
    content: "Recognition area for winners and top performers.",
    imageUrl: "https://images.unsplash.com/photo-1569517282132-25d22f4573e6?auto=format&fit=crop&w=900&q=80",
    result: { sportCategory: "Awards", winner: "Top Players" },
    source: "Tournament Media",
  },
];

const GalleryPage = () => {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/media")
      .then((response) => setItems(response.data))
      .catch((err) => setError(err.response?.data?.message || "Unable to load gallery right now."));
  }, []);

  const galleryItems = items.length ? items : sampleGallery;

  return (
    <div className="space-y-8">
      <section className="glass-card rounded-[36px] px-6 py-8 md:px-10 md:py-12">
        <SectionHeader
          eyebrow="Gallery"
          title="Tournament moments, winners, and visual highlights"
          description="The gallery pulls from the winner-board media feed so visitors can see event stories and final outcomes."
        />
        {error ? <p className="mt-6 text-sm text-red-600">{error}</p> : null}
        {!items.length ? (
          <p className="mt-4 text-sm text-[var(--muted)]">
            Sample pictures are shown until winner-board media is uploaded from the admin panel.
          </p>
        ) : null}
        <div className="mt-8 grid gap-x-6 gap-y-8 md:grid-cols-2 xl:grid-cols-3">
          {galleryItems.length ? (
            galleryItems.map((item) => (
              <article key={item._id} className="min-w-0">
                <div className="h-52 overflow-hidden rounded-xl bg-[var(--bg)] shadow-sm">
                  {item.imageUrl ? (
                    <img
                      src={getAssetUrl(item.imageUrl)}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-[linear-gradient(135deg,#0f766e,#c2410c)] p-6 text-center text-white">
                      <div>
                        <p className="title-font text-2xl font-bold">{item.result?.winner || "Tournament Highlight"}</p>
                        <p className="mt-2 text-sm uppercase tracking-[0.25em] text-white/70">
                          Visual Placeholder
                        </p>
                      </div>
                    </div>
                  )}
                </div>
                <div className="pt-3">
                  <div className="flex min-w-0 items-center gap-2 text-sm text-[var(--muted)]">
                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-sm bg-[var(--ink)] text-[10px] font-bold text-white">
                      {(item.result?.sportCategory || item.source || "G").charAt(0)}
                    </span>
                    <span className="truncate">{item.source || item.result?.sportCategory || "Youth Sports Center"}</span>
                  </div>
                  <h3 className="mt-1 truncate text-lg font-normal leading-tight text-[var(--ink)]">
                    {item.title} - {item.content}
                  </h3>
                </div>
              </article>
            ))
          ) : (
            <div className="rounded-[28px] bg-white/85 p-6 text-sm text-[var(--muted)] md:col-span-2 xl:col-span-3">
              No gallery items have been published yet. Once the main admin uploads winner-board media, it will appear here.
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default GalleryPage;
