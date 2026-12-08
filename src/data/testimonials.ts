export type CommunityRole = "Blue Oak Parent" | "Blue Oak Student" | "Blue Oak Staff" | "Blue Oak Teacher";

export interface Testimonial {
  id: string;
  quote: string;
  role: CommunityRole;
}

// Six existing quotes and 18 supplied community quotes. Keep statements distinct;
// attribution is deliberately role-only, with no personal names or portraits.
export const testimonials: Testimonial[] = [
  {
    id: "parent-love-of-learning",
    quote: "Blue Oak has been transformative for our family. Our children are excited to go to school every day, and their love of learning has grown in ways we never expected.",
    role: "Blue Oak Parent",
  },
  {
    id: "teacher-confidence",
    quote: "The Waldorf approach allows me to teach in a way that truly reaches each child. I see my students develop confidence, creativity, and critical thinking every day.",
    role: "Blue Oak Teacher",
  },
  {
    id: "student-art-and-music",
    quote: "I love that we get to do art and music and play games as part of our real school day. It makes everything more fun and easier to understand.",
    role: "Blue Oak Student",
  },
  {
    id: "parent-whole-child",
    quote: "As a parent, knowing my child is in a school that cares about who they are — not just their test scores — gives me so much peace of mind.",
    role: "Blue Oak Parent",
  },
  {
    id: "parent-community",
    quote: "The community at Blue Oak is unlike anything we've experienced. Parents, teachers, and students all work together to create something truly special.",
    role: "Blue Oak Parent",
  },
  {
    id: "staff-discovering-passions",
    quote: "Watching my students discover their passions through hands-on learning and artistic expression is the most rewarding part of teaching at Blue Oak.",
    role: "Blue Oak Staff",
  },
  {
    id: "parent-first-tour",
    quote: "As we visited each classroom [on our first Blue Oak school tour] we were greeted by students that were confident, thoughtful, and willing to share their experiences... It was exactly what we wanted for our son and his future. We enrolled our son immediately!",
    role: "Blue Oak Parent",
  },
  {
    id: "parent-nurturing-environment",
    quote: "We chose Blue Oak because we hoped the Waldorf approach could energize our son's love of learning. Blue Oak has accomplished this and more. I truly could not hope for a more nurturing environment for my children.",
    role: "Blue Oak Parent",
  },
  {
    id: "parent-integrated-academics",
    quote: "The Waldorf Education model has been amazing for my son. The integration of art and music to amplify and support the traditional academics has helped my son excel in every subject. Having the subjects woven together allows students to take in more information, and retain it, without getting burned out.",
    role: "Blue Oak Parent",
  },
  {
    id: "student-problem-solving",
    quote: "I like that I can learn problem-solving skills. I feel like I am in a comfortable and fun environment to learn.",
    role: "Blue Oak Student",
  },
  {
    id: "student-belonging",
    quote: "I like that you get to stay with your class every year. It builds bonds between people - you feel like you belong.",
    role: "Blue Oak Student",
  },
  {
    id: "teacher-sharing-gifts",
    quote: "When I first encountered Waldorf education I thought to myself, this is what education is supposed to be. Waldorf education teaches children through movement, art, music, and memory development. It strives to develop the talents and strengths inside of ourselves so that we can share our gifts with the world.",
    role: "Blue Oak Teacher",
  },
  {
    id: "teacher-stories",
    quote: "I really appreciate the depth & variety of our subject matter. Our curriculum meets our children at a developmental level that clearly meets their academic, social & emotional needs. I especially love teaching through stories. The number of times I could have heard a pin drop in the room while telling a story about Norse gods or Roman emperors is incredible.",
    role: "Blue Oak Teacher",
  },
  {
    id: "teacher-looping",
    quote: "I love that Waldorf education is about that feeling of life, being awakened to ideas, creativity, and expression. One of my roles as a teacher is to see who the children are and who they can become; then teach toward that future. Another part I love is looping with the students. We build a strong community as we move through the grades. Getting to see the same students develop over time is a true gift.",
    role: "Blue Oak Teacher",
  },
  {
    id: "teacher-relationships",
    quote: "I love that in my work with children and their families, I am a part of a community where making connections and building relationships are valued.",
    role: "Blue Oak Teacher",
  },
  {
    id: "parent-inclusive-classrooms",
    quote: "I was always attracted to how Waldorf embraces and advocates for the children's creative and emotional needs first. I often find myself wishing that my own K-8 experience could have been this engaging, fun and supportive. Every classroom is inclusive, which means that students of all abilities have an opportunity to thrive and learn alongside their peers.",
    role: "Blue Oak Parent",
  },
  {
    id: "teacher-whole-hearts",
    quote: "What I love about Waldorf education is how we teach with whole hearts. Giving children the opportunities to learn with their head, heart and hands. Hands-on learning, physical experiences, and social emotional support is what they strive for.",
    role: "Blue Oak Teacher",
  },
  {
    id: "teacher-kindergarten-discovery",
    quote: "I fell in love with Waldorf education when my son was ready to enter Kindergarten, and we began the search for a local school that I felt would nurture his heart and spirit as much as his mind. When we discovered Blue Oak here in Chico, it was the first time I had ever heard of Waldorf education. After my first school tour, I was immediately captivated by the amount of care and attention that was given to the physical space of the school.",
    role: "Blue Oak Teacher",
  },
  {
    id: "parent-game-changer",
    quote: "Going to Blue Oak has been a game changer for my family, my kids, and their education. Even if you are not sure about it, look into it; look into the curriculum and see if it is something that would work well for your child. I would definitely [suggest] doing the tour because going and seeing what the school is about in person was definitely what pushed us forward to enroll.",
    role: "Blue Oak Parent",
  },
  {
    id: "parent-kindergarten-life-skills",
    quote: "We really didn't know much about the Waldorf Education model before coming to Blue Oak, but now can't imagine our lives without it. It all starts in Kindergarten... They learn important life skills [such as] hand-eye coordination through sewing, modeling beeswax, and balance beams. Communication through working together, problem solving, following directions, and expressing opinions.... The children get to chop veggies for soup, shape bread, and be nourished with patience, repetition, accountability, self-worth, and encouragement.",
    role: "Blue Oak Parent",
  },
  {
    id: "parent-foundations-for-life",
    quote: "I love the basic philosophy of Waldorf education. To me, it is meant to educate the whole child. Teach not only English and Math but also help to develop age appropriate essential cognitive skills that lead to better social abilities through creativity, imagination and play. These help to round out a child and give them the groundwork to navigate successfully through life.",
    role: "Blue Oak Parent",
  },
  {
    id: "teacher-wonder",
    quote: "I love to foster wonder and precision. There is so much to discover in this world! I view my classroom as a haven where students have the right to experience a sincere and wholesome childhood.",
    role: "Blue Oak Teacher",
  },
  {
    id: "parent-daily-inspiration",
    quote: "We really appreciate the emphasis on art and music and how it is brought into so many areas of the school day. Our experiences have been magical, and I am inspired daily by the teachers, administration and staff that pour such love into our children.",
    role: "Blue Oak Parent",
  },
  {
    id: "parent-lasting-friendships",
    quote: "I was skeptical of the classes staying together [at first]... but I have seen so much confidence and lasting friendships built through that model. I cherish the community at Blue Oak. Families have the opportunity to get to know one another and support each other through the grades which has been so great for our family.",
    role: "Blue Oak Parent",
  },
];
