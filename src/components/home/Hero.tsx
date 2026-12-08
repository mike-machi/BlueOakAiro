import { Link } from "react-router-dom";
import { ArrowRight, GraduationCap } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative overflow-hidden min-h-[520px] lg:min-h-[600px] flex items-center">
      {/* Background image with overlay */}
      <div className="absolute inset-0">
        <img
          src="/images/school-garden.jpg"
          alt="Blue Oak Charter School student performance"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-oak-blue-dark/90 via-oak-blue-dark/80 to-oak-blue-dark/50" />
      </div>

      {/* Subtle wave decoration at bottom */}
      <svg className="absolute bottom-0 left-0 w-full h-24 text-white" viewBox="0 0 1440 96" preserveAspectRatio="none">
        <path d="M0,64L48,58.7C96,53,192,43,288,42.7C384,43,480,53,576,58.7C672,64,768,64,864,56C960,48,1056,32,1152,26.7C1248,21,1344,27,1392,29.3L1440,32L1440,96L1392,96C1344,96,1248,96,1152,96C1056,96,960,96,864,96C768,96,672,96,576,96C480,96,384,96,288,96C192,96,96,96,48,96L0,96Z" fill="currentColor" />
      </svg>

      <div className="relative max-w-7xl mx-auto px-6 py-6 lg:py-10 w-full">
        <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12">
          <div className="max-w-3xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white/90 text-sm font-medium px-4 py-2 rounded-full mb-5 border border-white/10">
              <GraduationCap className="w-4 h-4" />
              Free Public Waldorf-Inspired K-8 Charter School
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-heading font-bold text-white leading-tight mb-6">
              Help Your Child Reach Their{" "}
              <span className="text-oak-gold-light italic">True Potential</span>
            </h1>

            <p className="text-lg sm:text-xl text-white/85 leading-relaxed mb-6 max-w-2xl">
              At Blue Oak Charter School, we nurture the whole child — head, heart, and hands — through
              arts-integrated, experiential education inspired by the Waldorf tradition. Located in Chico, CA.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/enrollment/tours"
                className="inline-flex items-center justify-center gap-2 bg-oak-gold hover:bg-oak-gold/90 text-white font-semibold px-8 py-4 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-0.5 text-base"
              >
                Schedule a Tour
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/about/why-choose"
                className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold px-8 py-4 rounded-xl transition-all duration-200 backdrop-blur-sm border border-white/20 text-base"
              >
                Why Blue Oak?
              </Link>
            </div>
          </div>

          {/* 25th Anniversary badge */}
          <div className="flex-shrink-0">
            <img
              src="/images/anniversary-badge-round.png"
              alt="Blue Oak School 25th Anniversary — 2001–2026"
              className="w-48 sm:w-56 lg:w-72 h-auto drop-shadow-2xl animate-[fade-in_0.6s_ease-out]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
