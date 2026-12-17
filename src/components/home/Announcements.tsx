import { useRef, useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Megaphone, Calendar, Star, Newspaper, Pin, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { type Announcement } from "../../data/announcements";
import { PublicContentNotice } from "../../lib/PublicContentProvider";
import { useSectionPublicContent } from "../../lib/use-section-public-content";

const categoryConfig: Record<Announcement["category"], { icon: typeof Megaphone; color: string; bg: string; label: string }> = {
  news: { icon: Newspaper, color: "text-oak-blue", bg: "bg-blue-50", label: "News" },
  event: { icon: Calendar, color: "text-oak-teal", bg: "bg-teal-50", label: "Event" },
  announcement: { icon: Megaphone, color: "text-oak-gold", bg: "bg-amber-50", label: "Announcement" },
  achievement: { icon: Star, color: "text-oak-green", bg: "bg-green-50", label: "Achievement" },
};

function AnnouncementCard({ item }: { item: Announcement }) {
  const config = categoryConfig[item.category];
  const formattedDate = new Date(item.date + "T12:00:00").toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const content = (
    <div className="group bg-white rounded-2xl border border-gray-100 hover:border-transparent p-6 hover:shadow-lg hover:shadow-black/5 transition-all duration-300 h-full flex flex-col"
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className={`w-10 h-10 ${config.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
          <config.icon className={`w-5 h-5 ${config.color}`} />
        </div>
        <div className="flex items-center gap-2">
          {item.pinned && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-oak-gold bg-oak-gold-light px-2.5 py-1 rounded-full">
              <Pin className="w-3 h-3" />
              Pinned
            </span>
          )}
          <span className={`text-xs font-medium ${config.color} ${config.bg} px-2.5 py-1 rounded-full`}>
            {config.label}
          </span>
        </div>
      </div>

      <h3 className="text-lg font-heading font-semibold text-gray-900 mb-2 group-hover:text-oak-blue transition-colors">
        {item.title}
      </h3>
      <p className="text-gray-600 text-sm leading-relaxed mb-4 flex-1">
        {item.description}
      </p>
      <div className="flex items-center justify-between">
        <time className="text-xs text-gray-400" dateTime={item.date}>
          {formattedDate}
        </time>
        {item.link && (
          <span className="inline-flex items-center gap-1 text-sm text-oak-blue font-medium group-hover:gap-2 transition-all">
            Learn more
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        )}
      </div>
    </div>
  );

  // Fixed-width wrapper so cards sit in a horizontal, snap-scrolling row.
  const wrapperClass =
    "block h-full w-[300px] sm:w-[340px] flex-shrink-0 snap-start";

  if (item.link) {
    const isExternal = /^https?:\/\//.test(item.link);
    if (isExternal) {
      return (
        <a href={item.link} target="_blank" rel="noopener noreferrer" className={wrapperClass}>
          {content}
        </a>
      );
    }
    return <Link to={item.link} className={wrapperClass}>{content}</Link>;
  }
  return <div className={wrapperClass}>{content}</div>;
}

export default function Announcements() {
  const content = useSectionPublicContent('announcements');
  const { announcements } = content;
  // Sort: pinned first, then by date
  const sorted = [...announcements].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });

  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateArrows = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  }, []);

  useEffect(() => {
    updateArrows();
    const el = scrollerRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);
    return () => {
      el.removeEventListener("scroll", updateArrows);
      window.removeEventListener("resize", updateArrows);
    };
  }, [updateArrows, content.state, sorted.length]);

  if (content.state !== "ready") return <PublicContentNotice label="School News & Announcements" content={content} />;
  const page = (dir: "left" | "right") => {
    const el = scrollerRef.current;
    if (!el) return;
    // Scroll by roughly one card width (incl. gap) so paging feels natural.
    const amount = Math.max(el.clientWidth * 0.8, 320);
    el.scrollBy({ left: dir === "left" ? -amount : amount, behavior: "smooth" });
  };

  return (
    <section className="py-6 lg:py-8 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-3">
              School News & Announcements
            </h2>
            <p className="text-lg text-gray-600">
              Stay up to date with what's happening at Blue Oak.
            </p>
          </div>
          {/* Paging controls */}
          <div className="hidden sm:flex items-center gap-2 flex-shrink-0 pb-1">
            <button
              type="button"
              onClick={() => page("left")}
              disabled={!canScrollLeft}
              aria-label="Previous announcements"
              className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 transition-colors hover:bg-gray-50 hover:text-oak-blue disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-gray-600"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => page("right")}
              disabled={!canScrollRight}
              aria-label="More announcements"
              className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 transition-colors hover:bg-gray-50 hover:text-oak-blue disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-gray-600"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Single-row, snap-scrolling track */}
        <div
          ref={scrollerRef}
          className="flex gap-6 overflow-x-auto pb-2 -mx-1 px-1 snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {sorted.length === 0 && <p className="py-6 text-gray-600">No announcements are currently published. <Link to="/contact" className="text-oak-blue underline">Contact the school</Link> for assistance.</p>}
          {sorted.map((item) => (
            <AnnouncementCard key={item.id} item={item} />
          ))}
        </div>
        <p className="sm:hidden text-xs text-gray-400 mt-2">Swipe to see more →</p>
      </div>
    </section>
  );
}
