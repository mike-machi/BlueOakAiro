export default function SchoolVerse() {
  return (
      <section className="py-6 lg:py-8 bg-oak-cream border-y border-oak-sand">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="flex justify-center mb-6">
            <img src="/images/oak-leaf-hires.png" alt="" className="w-12 h-12 object-contain opacity-50" aria-hidden="true" />
          </div>
          <h2 className="text-2xl font-heading font-bold text-gray-900 mb-5">Our School Verse</h2>
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-8 lg:gap-10 items-start justify-items-center">
            <div className="flex flex-col items-center text-center">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-oak-blue mb-4">English</h3>
              <blockquote className="text-gray-700 leading-relaxed font-heading text-base italic space-y-1 lg:whitespace-nowrap">
                <p>With strength of will I'll strive each day</p>
                <p>To learn and love along the way.</p>
                <p>I'll seek the knowledge that I need</p>
                <p>To better know myself, indeed.</p>
                <p>And in my heart I'll always hold</p>
                <p>The love of those whom I am told</p>
                <p>Are heroes true and brave and bold.</p>
                <p>With head and heart and hands I'll grow</p>
                <p>My will to learn, my will to know.</p>
              </blockquote>
            </div>
            <div className="flex flex-col items-center text-center">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-oak-green mb-4">American Sign Language</h3>
              <div className="relative aspect-[9/16] h-[340px] w-auto rounded-xl overflow-hidden shadow-lg bg-black">
                <iframe
                  className="absolute inset-0 w-full h-full"
                  src="https://www.youtube-nocookie.com/embed/shGmROJAdBQ"
                  title="Blue Oak School Verse in American Sign Language"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                  loading="lazy"
                />
              </div>
              <p className="text-xs text-gray-500 mt-3">Watch the verse performed in ASL.</p>
            </div>
            <div className="flex flex-col items-center text-center">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-oak-teal mb-4">Español</h3>
              <blockquote className="text-gray-700 leading-relaxed font-heading text-base italic space-y-1">
                <p>Con fuerza y voluntad lucharé</p>
                <p>Aprender y amar en el camino.</p>
                <p>Buscaré el conocimiento que necesito</p>
                <p>Para conocerme mejor, en efecto.</p>
                <p>Y en mi corazón siempre guardaré</p>
                <p>El amor de aquellos de quienes me enseñaron</p>
                <p>Son héroes verdaderos, valientes y audaces.</p>
                <p>Con cabeza, corazón y manos creceré</p>
                <p>Mi voluntad de aprender, mi voluntad de saber.</p>
              </blockquote>
            </div>
          </div>
        </div>
      </section>
  );
}
