import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import { homePhotos } from "../../data/galleryPhotos";
const photos = homePhotos.map((photo, i) => ({ ...photo, span: i === 0 ? "col-span-2 row-span-2" : "col-span-1 row-span-1" }));

export default function PhotoMosaic() {
  return (
    <section className="py-6 lg:py-8 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-5">
          <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-3">
            Life at Blue Oak
          </h2>
          <p className="text-lg text-gray-600 section-subtitle">
            From the school garden to the classroom, art studios to outdoor play — every day is filled with purpose and joy.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 auto-rows-[160px] sm:auto-rows-[200px]">
          {photos.map((photo, i) => (
            <div
              key={i}
              className={`${photo.span} rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 group`}
            >
              <img
                src={photo.src}
                alt={photo.alt}
                style={{ objectPosition: photo.position }}
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />
            </div>
          ))}
        </div>

        <div className="text-center mt-8">
          <Link
            to="/about/why-choose"
            className="inline-flex items-center gap-2 text-oak-blue font-semibold hover:text-oak-blue-dark transition-colors"
          >
            See more of Blue Oak
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
