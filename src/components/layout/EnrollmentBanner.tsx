import { ArrowRight, Sprout } from "lucide-react";
import { quickLinks } from "../../data/navigation";

export default function EnrollmentBanner() {
  return (
    <a
      href={quickLinks.interestForm}
      target="_blank"
      rel="noopener noreferrer"
      className="group block w-full bg-oak-gold hover:bg-oak-gold/90 text-white transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-center gap-2.5 text-center">
        <Sprout className="w-5 h-5 flex-shrink-0" />
        <span className="text-sm sm:text-base">
          <span className="hidden sm:inline font-medium">
            We&rsquo;re ready to help your child flourish, head, heart &amp; hands.{" "}
          </span>
          <span className="font-bold underline decoration-white/50 underline-offset-2 group-hover:decoration-white">
            Enroll your child today
          </span>
        </span>
        <ArrowRight className="w-4 h-4 flex-shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
      </div>
    </a>
  );
}
