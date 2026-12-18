import { Link } from "react-router-dom";
import { ArrowLeft, MapPin } from "lucide-react";
import { Button } from '../components/ui/button';

export default function PlaceholderPage() {

  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-oak-cream">
      <div className="max-w-lg mx-auto px-6 py-12 text-center">
        <div className="w-16 h-16 bg-oak-blue/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <MapPin className="w-8 h-8 text-oak-blue" aria-hidden="true" />
        </div>
        <h1 className="text-3xl font-heading font-bold text-gray-900 mb-3">
          Page not found
        </h1>
        <p className="text-gray-600 mb-8">
          The page may have moved, or the address may be incorrect.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Button asChild><Link to="/"><ArrowLeft className="w-4 h-4" aria-hidden="true"/>Go to homepage</Link></Button>
          <Button asChild variant="outline"><Link to="/contact">Contact us</Link></Button>
        </div>
      </div>
    </div>
  );
}
