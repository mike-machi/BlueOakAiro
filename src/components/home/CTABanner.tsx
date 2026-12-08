import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function CTABanner() {
  return (
    <section className="py-6 lg:py-8 bg-oak-cream">
      <div className="max-w-4xl mx-auto px-6 text-center">
        <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-4">
          Ready to Learn More?
        </h2>
        <p className="text-lg text-gray-600 mb-5 section-subtitle">
          Come see what makes Blue Oak special. Schedule a campus tour, meet our
          teachers, and discover how Waldorf-inspired education can make a difference
          for your child.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link
            to="/enrollment/tours"
            className="inline-flex items-center justify-center gap-2 bg-oak-blue hover:bg-oak-blue-dark text-white font-semibold px-8 py-4 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg"
          >
            Schedule a Tour
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-gray-900 font-semibold px-8 py-4 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg border border-gray-200"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </section>
  );
}
