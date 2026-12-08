import { useLocation, Link } from "react-router-dom";
import { ArrowLeft, Construction } from "lucide-react";

export default function PlaceholderPage() {
  const location = useLocation();

  // Generate a readable page title from the URL path
  const pathSegments = location.pathname.split("/").filter(Boolean);
  const title = pathSegments
    .map((s) => s.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()))
    .join(" — ");

  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-oak-cream">
      <div className="max-w-lg mx-auto px-6 py-12 text-center">
        <div className="w-16 h-16 bg-oak-blue/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Construction className="w-8 h-8 text-oak-blue" />
        </div>
        <h1 className="text-3xl font-heading font-bold text-gray-900 mb-3">
          {title || "Page"}
        </h1>
        <p className="text-gray-600 mb-8">
          This page is being built. Check back soon!
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-oak-blue font-semibold hover:text-oak-blue-dark transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Homepage
        </Link>
      </div>
    </div>
  );
}
