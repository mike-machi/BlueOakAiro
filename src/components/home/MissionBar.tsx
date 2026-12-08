export default function MissionBar() {
  return (
    <section className="py-5 lg:py-8 bg-oak-warm border-y border-oak-sand">
      <div className="max-w-4xl mx-auto px-6 text-center">
        <div className="flex justify-center mb-6">
          <img src="/images/oak-leaf-hires.png" alt="" className="w-12 h-12 object-contain opacity-60" aria-hidden="true" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-heading font-bold text-gray-900 mb-4 italic">
          "To nurture and deepen each child's academic and creative capacities using methods inspired by Waldorf education in a public school setting."
        </h2>
        <p className="text-gray-500 font-medium">
          — Blue Oak Charter School Mission
        </p>
      </div>
    </section>
  );
}
