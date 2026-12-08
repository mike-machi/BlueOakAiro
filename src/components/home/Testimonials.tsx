import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, Quote } from "lucide-react";
import { Button } from "../ui/button";
import { testimonials } from "../../data/testimonials";
import { nextQuote, previousQuote, quoteReadingTime, shuffledQuoteOrder } from "../../lib/testimonial-rotation";

export default function Testimonials() {
  const sectionRef = useRef<HTMLElement>(null);
  const [rotation, setRotation] = useState(() => ({ order: shuffledQuoteOrder(testimonials.length), position: 0 }));
  const [playback, setPlayback] = useState<"auto" | "paused" | "playing">("auto");
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [hidden, setHidden] = useState(false);
  const [inView, setInView] = useState(false);
  const current = testimonials[rotation.order[rotation.position]];
  const autoEnabled = playback === "playing" || (playback === "auto" && !reducedMotion);
  const canRotate = autoEnabled && !hovered && !focused && !hidden && inView;

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(preference.matches);
    const updateVisibility = () => setHidden(document.hidden);
    updatePreference();
    updateVisibility();
    preference.addEventListener("change", updatePreference);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      preference.removeEventListener("change", updatePreference);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) { setInView(true); return; }
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.15 });
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!canRotate) return;
    const timer = window.setTimeout(() => setRotation(state => nextQuote(state)), quoteReadingTime(current.quote));
    return () => window.clearTimeout(timer);
  }, [canRotate, current.quote, rotation]);

  const prev = () => setRotation(state => previousQuote(state));
  const next = () => setRotation(state => nextQuote(state));

  return (
    <section
      ref={sectionRef}
      aria-labelledby="community-voices-heading"
      aria-roledescription="carousel"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      className="py-6 lg:py-8 bg-gradient-to-br from-oak-blue-dark via-oak-blue to-oak-teal relative overflow-hidden"
    >
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-oak-teal-light/5 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-4xl mx-auto px-6">
        <div className="text-center mb-5">
          <h2 id="community-voices-heading" className="text-3xl sm:text-4xl font-heading font-bold text-white mb-3">
            Voices from Our Community
          </h2>
          <p className="text-lg text-white/70">
            Hear from the families, teachers, and students who make Blue Oak special.
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 sm:p-12 border border-white/10 shadow-2xl">
          <Quote aria-hidden="true" className="w-10 h-10 text-oak-gold-light mb-6 opacity-60" />

          <figure aria-live={canRotate ? "off" : "polite"} aria-atomic="true">
            <blockquote className="text-xl sm:text-2xl text-white font-heading leading-relaxed mb-5 min-h-[144px]">
              “{current.quote}”
            </blockquote>
            <figcaption className="text-white font-semibold">{current.role}</figcaption>
          </figure>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/20 mt-6 pt-5">
            <Button
              variant="ghost"
              onClick={() => setPlayback(autoEnabled ? "paused" : "playing")}
              aria-label={autoEnabled ? "Pause automatic quote rotation" : "Resume automatic quote rotation"}
              aria-pressed={!autoEnabled}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border-0 bg-white/10 px-4 text-sm text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-oak-blue transition-colors"
            >
              {autoEnabled ? <Pause aria-hidden="true" className="w-4 h-4" /> : <Play aria-hidden="true" className="w-4 h-4" />}
              {autoEnabled ? "Pause" : "Play"}
            </Button>

            <div className="flex items-center gap-3" role="group" aria-label="Browse community quotes">
              <Button
                variant="ghost"
                onClick={prev}
                className="w-11 h-11 rounded-full border-0 bg-white/10 hover:bg-white/20 inline-flex items-center justify-center text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak-gold-light transition-colors"
                aria-label="Previous testimonial"
              >
                <ChevronLeft aria-hidden="true" className="w-5 h-5" />
              </Button>
              <span className="text-sm text-white/80 tabular-nums min-w-14 text-center" aria-label={`Quote ${rotation.position + 1} of ${testimonials.length}`}>
                {rotation.position + 1} / {testimonials.length}
              </span>
              <Button
                variant="ghost"
                onClick={next}
                className="w-11 h-11 rounded-full border-0 bg-white/10 hover:bg-white/20 inline-flex items-center justify-center text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak-gold-light transition-colors"
                aria-label="Next testimonial"
              >
                <ChevronRight aria-hidden="true" className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
