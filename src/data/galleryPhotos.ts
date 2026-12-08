export type GalleryPhoto = { src: string; alt: string; position?: string };
const image = (name: string, alt: string, position = '50% 50%'): GalleryPhoto => ({ src: `/images/refresh/${name}.webp`, alt, position });
export const homePhotos: GalleryPhoto[] = [
  { src: '/images/school-garden.jpg', alt: 'Blue Oak school garden' },
  image('handwork-group', 'Students working together on handwork projects'),
  image('sewing', 'Hands guiding fabric through a sewing machine', '50% 65%'),
  { src: '/images/school-event-1.jpg', alt: 'Blue Oak community school event' },
  image('music', 'Students playing instruments in music class', '50% 65%'),
  image('handwork-class', 'Students using sewing machines in handwork class', '50% 65%'),
  { src: '/images/school-event-2.jpg', alt: 'Blue Oak student performance' },
  image('lanterns', 'Glowing handmade lanterns during a seasonal celebration'),
  image('first-grade', 'First-grade students gathered together'),
];
export const whyChoosePhotos: GalleryPhoto[] = [
  image('first-grade', 'First-grade students gathered together'),
  image('handwork-group', 'Students working together on handwork projects'),
  image('music', 'Students playing instruments in music class', '50% 65%'),
  image('sewing', 'Hands guiding fabric through a sewing machine', '50% 65%'),
  image('ice-cream-social', 'Community members at the school ice cream social'),
  image('sports', 'Student taking part in a sporting activity', '50% 60%'),
  image('classroom-art', 'Student artwork displayed outside a classroom'),
  image('textile-project', 'A finished handwork textile project'),
  image('shadow-art', 'Student artwork exploring light and shadow'),
  { src: '/images/garden.jpg', alt: 'Blue Oak garden program' },
  image('handwork-class', 'Students using sewing machines in handwork class', '50% 65%'),
  image('music-art', 'A hand-drawn violin diagram displayed at school'),
];
export const kindergartenPhotos: GalleryPhoto[] = [
  image('kinder-room', 'A welcoming kindergarten classroom'),
  image('kinder-play', 'Dolls and imaginative-play materials in the kindergarten classroom'),
  image('craft-project', 'Handmade craft projects arranged together'),
  image('textile-project', 'A finished handwork textile project'),
  image('lanterns', 'Glowing handmade lanterns during a seasonal celebration'),
];
export const supportingPhotos: GalleryPhoto[] = [
  image('lesson-book', 'Student main-lesson book with writing and illustration'),
  image('lesson-book-one', 'An illustrated student main-lesson page'),
  image('lesson-book-two', 'A student main-lesson page combining artwork and writing'),
];
