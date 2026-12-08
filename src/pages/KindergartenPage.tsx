import { Link } from "react-router-dom";
import { kindergartenPhotos } from "../data/galleryPhotos";
import {
  ArrowRight, Sun, Clock, Heart, Leaf, Music, Palette, 
  Apple, Footprints, BookOpen, Sparkles,
  Calendar
} from "lucide-react";
import PageHeader from "../components/shared/PageHeader";
import Accordion from "../components/shared/Accordion";

const programOptions = [
  {
    title: "Transitional Kindergarten (TK)",
    icon: Sparkles,
    color: "bg-purple-50 text-purple-600 border-purple-100",
    iconBg: "bg-purple-100",
    description: "A bridge between preschool and kindergarten for children who turn 4 on or before September 1st of the current school year.",
    details: [
      "Developmentally appropriate curriculum",
      "Play-based learning foundation",
      "Gentle introduction to classroom rhythms",
      "Social and emotional skill building",
    ],
  },
  {
    title: "Kindergarten",
    icon: Sun,
    color: "bg-amber-50 text-amber-600 border-amber-100",
    iconBg: "bg-amber-100",
    description: "Our half-day kindergarten program provides a nurturing, Waldorf-inspired experience focused on imaginative play and hands-on learning.",
    details: [
      "Half day: 8:30 AM – 12:30 PM",
      "Two classrooms: Maple Rose & Huckleberry",
      "Imaginative play and storytelling",
      "Nature walks and outdoor exploration",
    ],
  },
  {
    title: "KinderCare (Extended Day)",
    icon: Clock,
    color: "bg-sky-50 text-sky-600 border-sky-100",
    iconBg: "bg-sky-100",
    description: "An optional extended-day program that provides continued Waldorf-inspired activities in the afternoon.",
    details: [
      "Extended day: 12:30 PM – 4:15 PM",
      "Continuation of kindergarten rhythms",
      "Afternoon snack and rest time",
      "Creative play and outdoor time",
    ],
  },
];

const dailyRhythm = [
  { time: "Arrival", activity: "Circle time with songs, verses, and movement", icon: Music },
  { time: "Morning", activity: "Free creative play — imaginative, unstructured exploration", icon: Sparkles },
  { time: "Mid-Morning", activity: "Seasonal crafts, beeswax modeling, watercolor painting", icon: Palette },
  { time: "Outdoors", activity: "Garden time, nature walks, and outdoor play", icon: Leaf },
  { time: "Story Time", activity: "Fairy tales, seasonal stories, and puppet shows", icon: BookOpen },
  { time: "Closing", activity: "Closing circle and transition to home or KinderCare", icon: Sun },
];

const philosophySections = [
  {
    icon: Heart,
    title: "Rhythm & Routine",
    description: "Our kindergarten day follows a predictable, breathing rhythm of active and quiet times. This rhythm gives children a sense of security and helps them develop healthy habits. Each day, week, and season has its own special activities and celebrations.",
  },
  {
    icon: Sparkles,
    title: "Creative Play",
    description: "Imaginative play is the heart of our kindergarten. Children use simple, natural materials — wooden blocks, silk scarves, shells, and pinecones — to create worlds of their own. Through play, children develop language, problem-solving skills, social awareness, and emotional resilience.",
  },
  {
    icon: Palette,
    title: "Living Arts",
    description: "Children learn through doing: beeswax modeling, watercolor painting, bread baking, sewing, and seasonal crafts. These practical arts develop fine motor skills, patience, and a sense of beauty. Each activity is introduced with a story or verse.",
  },
  {
    icon: Apple,
    title: "Nutrition & Wellness",
    description: "Healthy eating is part of the kindergarten rhythm. Children help prepare snacks made from whole, seasonal ingredients. Meals are shared together at a beautifully set table, teaching gratitude, manners, and community.",
  },
  {
    icon: Leaf,
    title: "Nature Connection",
    description: "Our kindergarteners spend significant time outdoors every day — in the garden, on nature walks, and in our natural play areas. Children develop reverence for the natural world through direct, joyful experience with plants, animals, and the seasons.",
  },
  {
    icon: Footprints,
    title: "Movement & Music",
    description: "Circle time brings children together for singing, clapping games, finger plays, and seasonal movement activities. These activities develop coordination, rhythm, memory, and a love of music that carries into the grades.",
  },
];

const celebrations = [
  { name: "Harvest Festival", season: "Fall", description: "Celebrating the abundance of autumn with apple pressing, harvest games, and community" },
  { name: "Lantern Walk", season: "Fall", description: "A magical evening walk with handmade lanterns, singing songs of light and warmth" },
  { name: "Spiral of Light", season: "Winter", description: "A Festival of Lights celebration honoring traditions of light in the darkest season" },
  { name: "May Day / May Faire", season: "Spring", description: "Welcoming spring with maypole dancing, games, crafts, and community celebration" },
];

const faqItems = [
  {
    question: "What are the age requirements for kindergarten?",
    answer: (
      <div className="space-y-3">
        <p>California state age requirements apply:</p>
        <ul className="list-disc list-inside space-y-1">
          <li><strong>Transitional Kindergarten (TK):</strong> Children who turn 4 on or before September 1st of the current school year are eligible for TK.</li>
          <li><strong>Kindergarten:</strong> Children who turn 5 on or before September 1st of the current school year are eligible for Kindergarten.</li>
        </ul>
      </div>
    ),
  },
  {
    question: "Can my child attend kindergarten for two years?",
    answer: "Yes, and many families choose this option. A two-year kindergarten experience is common in Waldorf-inspired education and provides children with a strong developmental foundation. The extra year allows children to deepen their social skills, creative abilities, and readiness for first grade. Talk with our teachers about whether this is right for your child.",
  },
  {
    question: "What does a typical kindergarten day look like?",
    answer: "Our kindergarten day follows a gentle rhythm: arrival and circle time with songs and verses, free creative play with natural materials, a seasonal craft or baking activity, outdoor play and nature exploration, story time with fairy tales or puppet shows, and a closing circle. Half-day kindergarten runs from 8:30 AM to 12:30 PM.",
  },
  {
    question: "What is KinderCare and how much does it cost?",
    answer: "KinderCare is our optional extended-day program running from 12:30 PM to 4:15 PM. It extends the kindergarten experience with continued Waldorf-inspired activities including creative play, outdoor time, rest, and a nutritious afternoon snack. Contact the front office for current availability and details.",
  },
  {
    question: "When will my child learn to read?",
    answer: "In our Waldorf-inspired approach, formal reading instruction begins in first grade. In kindergarten, we build the foundation for literacy through storytelling, songs, finger plays, and rich oral language experiences. Research shows that children who develop strong oral language skills and imaginative capacity in these early years become confident, capable readers when formal instruction begins.",
  },
  {
    question: "What about screen time and technology?",
    answer: "Our kindergarten is screen-free. We believe young children learn best through direct experience with the real world — touching, building, creating, and exploring. We encourage families to limit screen time at home as well. Research consistently shows that hands-on, nature-based play supports healthy brain development in young children.",
  },
  {
    question: "What meals are provided in kindergarten?",
    answer: "Kindergarteners enjoy a daily snack prepared as part of the classroom rhythm. Children often help with simple food preparation — washing vegetables, kneading bread dough, or setting the table. We emphasize whole, seasonal foods. Families are asked to send a healthy lunch for half-day students who stay for the full session.",
  },
];

export default function KindergartenPage() {
  return (
    <>
      <PageHeader
        title="Our Kindergarten Program"
        subtitle="A nurturing, Waldorf-inspired kindergarten where young children learn through play, nature, and the arts"
        breadcrumbs={[
          { label: "Academics", href: "/academics/waldorf-education" },
          { label: "Kindergarten Program" },
        ]}
      />

      {/* Program Options */}
      <section className="py-10 lg:py-14 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="section-intro text-center mb-8">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-4">
              Program Options
            </h2>
            <p className="text-lg text-gray-600">
              Blue Oak offers flexible kindergarten options to meet your family's needs.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {programOptions.map((program, i) => (
              <div key={i} className={`rounded-2xl p-8 border ${program.color} flex flex-col`}>
                <div className={`w-14 h-14 ${program.iconBg} rounded-xl flex items-center justify-center mb-6`}>
                  <program.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-heading font-bold text-gray-900 mb-3">
                  {program.title}
                </h3>
                <p className="text-gray-600 mb-6 flex-1">
                  {program.description}
                </p>
                <ul className="space-y-2">
                  {program.details.map((detail, j) => (
                    <li key={j} className="flex items-start gap-2 text-sm text-gray-700">
                      <Sparkles className="w-4 h-4 text-oak-gold flex-shrink-0 mt-0.5" />
                      {detail}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* A Day in Kindergarten */}
      <section className="py-10 lg:py-14 bg-oak-cream border-y border-oak-sand">
        <div className="max-w-7xl mx-auto px-6">
          <div className="section-intro text-center mb-8">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-4">
              A Day in Kindergarten
            </h2>
            <p className="text-lg text-gray-600">
              Each day follows a gentle rhythm of active and quiet times, indoors and out.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
            <div className="lg:col-span-3 space-y-4">
              {dailyRhythm.map((item, i) => (
                <div key={i} className="flex items-center gap-5 bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                  <div className="w-12 h-12 bg-oak-blue/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <item.icon className="w-6 h-6 text-oak-blue" />
                  </div>
                  <div className="flex-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-oak-blue">{item.time}</span>
                    <p className="text-gray-700 font-medium">{item.activity}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="lg:col-span-2">
              <img
                src="/images/kindergarten-rhythm.jpg"
                alt="Kindergarten daily rhythm activities"
                className="w-full rounded-2xl shadow-lg"
              />
              <p className="text-sm text-gray-500 italic mt-3 text-center">
                Each day follows a gentle rhythm of active and quiet times
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Our Kindergarten Philosophy */}
      <section className="py-10 lg:py-14 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="section-intro text-center mb-8">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-4">
              Our Kindergarten Philosophy
            </h2>
            <p className="text-lg text-gray-600">
              We believe early childhood is a precious time for wonder, imagination, and joyful discovery.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {philosophySections.map((section, i) => (
              <div key={i} className="group">
                <div className="w-12 h-12 bg-oak-teal/10 rounded-xl flex items-center justify-center mb-5 group-hover:bg-oak-teal/20 transition-colors">
                  <section.icon className="w-6 h-6 text-oak-teal" />
                </div>
                <h3 className="text-lg font-heading font-bold text-gray-900 mb-3">
                  {section.title}
                </h3>
                <p className="text-gray-600 leading-relaxed text-sm">
                  {section.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Kindergarten Gallery */}
      <section className="py-12 lg:py-10 bg-oak-cream border-y border-oak-sand">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-2xl font-heading font-bold text-gray-900 text-center mb-8">Life in Our Kindergarten</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {kindergartenPhotos.map((img, i) => (
              <div key={i} className="aspect-square rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300">
                <img src={img.src} alt={img.alt} style={{ objectPosition: img.position }} loading="lazy" decoding="async" className="w-full h-full object-cover hover:scale-105 motion-reduce:transform-none transition-transform duration-500" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Seasonal Celebrations */}
      <section className="py-10 lg:py-14 bg-gradient-to-br from-oak-gold/5 to-amber-50 border-y border-oak-gold/10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="section-intro text-center mb-8">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-4">
              Seasonal Celebrations
            </h2>
            <p className="text-lg text-gray-600">
              Throughout the year, our kindergarteners celebrate the turning of the seasons with special festivals.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {celebrations.map((event, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-sm border border-oak-gold/10 text-center">
                <Calendar className="w-8 h-8 text-oak-gold mx-auto mb-4" />
                <span className="text-xs font-bold uppercase tracking-wider text-oak-gold">{event.season}</span>
                <h3 className="text-lg font-heading font-bold text-gray-900 mt-1 mb-2">
                  {event.name}
                </h3>
                <p className="text-sm text-gray-600">
                  {event.description}
                </p>
              </div>
            ))}
          </div>

          {/* Decorative mushroom illustration */}
          <div className="flex justify-center mt-10">
            <img src="/images/mushroom.jpg" alt="" className="w-32 opacity-30" aria-hidden="true" />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-10 lg:py-14 bg-white">
        <div className="max-w-3xl mx-auto px-6">
          <div className="text-center mb-8">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-4">
              Kindergarten FAQs
            </h2>
          </div>
          <Accordion items={faqItems} />
        </div>
      </section>

      {/* CTA */}
      <section className="py-10 lg:py-14 bg-gradient-to-br from-amber-600 via-oak-gold to-amber-500">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-heading font-bold text-white mb-4">
            Give Your Child the Gift of a Waldorf Kindergarten
          </h2>
          <p className="text-white/80 text-lg mb-8">
            Schedule a tour to visit our kindergarten classrooms and see the magic for yourself.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              to="/enrollment/tours"
              className="inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-amber-700 font-semibold px-8 py-4 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg"
            >
              Schedule a Tour
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/academics/why-kindergarten"
              className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold px-8 py-4 rounded-xl transition-all duration-200 border border-white/20"
            >
              Why Blue Oak Kindergarten?
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
