import { firstDayArch, welcomeBoard } from '../../data/additionalSchoolPhotos';

export default function SchoolWelcome() {
  return (
    <section className="py-10 lg:py-14 bg-oak-cream border-y border-oak-sand" aria-labelledby="school-welcome-heading">
      <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-5 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-3">
          <h2 id="school-welcome-heading" className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-4">
            A Warm Welcome, Made by Hand
          </h2>
          <p className="text-lg text-gray-600 leading-relaxed max-w-2xl mb-6">
            From a hand-drawn greeting to a first-day celebration, these little details offer a glimpse of life at Blue Oak.
          </p>
          <figure className="max-w-[696px]">
            <img
              src={welcomeBoard.src}
              alt={welcomeBoard.alt}
              width={welcomeBoard.width}
              height={welcomeBoard.height}
              loading="lazy"
              decoding="async"
              className="block w-full h-auto rounded-xl border border-oak-sand"
            />
            <figcaption className="text-sm text-gray-600 leading-relaxed mt-3">
              A chalkboard greeting brings the oak tree, rainbow and a little imagination into the school day.
            </figcaption>
          </figure>
        </div>
        <figure className="lg:col-span-2 w-full max-w-sm mx-auto">
          <img
            src={firstDayArch.src}
            alt={firstDayArch.alt}
            width={firstDayArch.width}
            height={firstDayArch.height}
            loading="lazy"
            decoding="async"
            className="block w-full h-auto rounded-xl border border-oak-sand"
          />
          <figcaption className="text-sm text-gray-600 leading-relaxed mt-3">
            Ready for the first day: balloons frame the Blue Oak banner and a place to pause for a photo.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
