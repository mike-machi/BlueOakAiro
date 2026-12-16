export interface StaffMember {
  /** Stable editorial identity; independent of name, grade, and display order. */
  id?: string;
  name: string;
  title: string;
  email?: string;
  bio?: string;
  image?: string;
  imageAlt?: string;
  credentials?: string;
  joinedYear?: number;
  phoneExt?: string;
}

export interface StaffCategory {
  id: string;
  name: string;
  description?: string;
  members: StaffMember[];
}

export const staffData: StaffCategory[] = [
  {
    id: "administration",
    name: "Administration",
    description: "School leadership and executive staff",
    members: [
      {
        name: "Tim Drury",
        title: "Executive Director / Director of Special Education / Director of Maintenance, Safety and Food Services",
        email: "timdrury@blueoakcharterschool.org",
        image: "/images/staff/Tim-Drury.jpg",
        bio: "Tim Drury serves as the Executive Director of Blue Oak Charter School, providing leadership and vision for the school's mission of Waldorf-inspired public education.",
        id: "staff-administration-0"
      }
    ]
  },
  {
    id: "classroom-teachers",
    name: "Classroom Teachers",
    description: "Our dedicated classroom teachers guide students through their educational journey",
    members: [
      {
        name: "Cheryl Grant",
        title: "Kindergarten Teacher — Maple Rose",
        email: "cherylgrant@blueoakcharterschool.org",
        image: "/images/staff/Cheryl-Grant.jpg",
        credentials: "BA in French and German, University of Alberta; CA Multiple Subject Teaching Credential, CSU Chico; Waldorf Teacher Education Diploma, Rudolf Steiner College",
        bio: "Upon earning a degree Cheryl spent her days teaching English in Japan and traveling throughout India, Thailand and California. In California she met her husband, Michael, and here they settled and eventually grew into a family of five. Her children, Emma and Quinn are Blue Oak alumni, and Margareta is a Blue Oak student. While in the credential program, Cheryl discovered the wisdom of Waldorf education, and has been committed to this movement since. She came to Blue Oak in 2003 as a substitute teacher, Kindergarten Aide, After-school care provider, and dedicated parent, and soon after took her own Kindergarten class. In the Kindergarten, Cheryl is passionate about preserving the magic and wonder of childhood, and strives to bring love, warmth, beauty and joy to her children and the program. Cheryl enjoys spending time in nature and her rose garden, camping, yoga, singing, and visiting family in Canada and Costa Rica.",
        joinedYear: 2003,
        id: "staff-classroom-teachers-0"
      },
      {
        name: "Sheila Moss",
        title: "Kindergarten Teacher — Huckleberry",
        email: "sheilamoss@blueoakcharterschool.org",
        image: "/images/staff/Sheila-Moss.jpg",
        credentials: "BA Interdisciplinary Studies, Western Governors University; CA Multiple Subject Teaching Credential, WGU",
        bio: "Sheila has a lifelong love of nature, music, dance, languages, and arts. She has traveled in Europe, Asia, Mexico, and Central America, taught English in Nepal, and worked for 20 years in the nonprofit sector. She first fell in love with Waldorf Education in the eighties, and has completed many Waldorf courses in Chico, Sacramento, Santa Cruz, and the Bay Area since 2007. During her six years working as a Kindergarten Aide at Blue Oak, her wonderful colleagues inspired her to become a teacher herself. She taught Kindergarten for three years, and now, as a Grades Teacher, Sheila strives to create a joyful, loving, and inclusive learning community, where every child feels seen, and keeps their sense of wonder and love of learning. She lives in Chico with her son Jay, a college student and happy Blue Oak alumnus, and their cat, Juniper.",
        joinedYear: 2008,
        id: "staff-classroom-teachers-1"
      },
      {
        name: "Brittany Smith",
        title: "1st Grade Teacher",
        email: "brittanysmith@blueoakcharterschool.org",
        image: "/images/staff/Brittany-Smith.jpg",
        credentials: "BS in Elementary Education, Saint Martin's University; TEFL Certificate",
        bio: "Brittany first realized she had what it takes to be a teacher at the age of twelve when helping as a teacher's assistant in the church Sunday school. She has spent five years teaching in a Florida public elementary school setting, doing a little bit of everything from Pre-K through 4th grade. The Waldorf way is relatively new to Brittany though she has found it resonates with her deeply, especially since it closely echoes much of her own homeschool learning experience in the beautiful Pacific Northwest. Her hobbies include exploring the outdoors, reading, singing, painting, and cooking.",
        id: "staff-classroom-teachers-5"
      },
      {
        name: "Kate McDonald",
        title: "2nd Grade Teacher",
        email: "katherinemcdonald@blueoakcharterschool.org",
        image: "/images/staff/Kate-McDonald.jpg",
        credentials: "BA in Liberal Studies with Art Concentration, CSU Northridge; Multiple Subject Teaching Credential, CSU Channel Islands; Waldorf Teacher Education Diploma, Rudolf Steiner College",
        bio: "Before settling into her career as a classroom teacher, Kate taught Environmental Education in the Outdoor School setting for eight years, and taught at a play-based preschool for four years. Kate has completed a full trip through the grades with her first class and is currently in her first year with her second class. Kate is a mother to Odin, who will be entering TK at Blue Oak next year. She loves to sing, play with her dogs, ride her bike, and eat happy vegan goodness! She is also obsessed with plants!",
        joinedYear: 2011,
        id: "staff-classroom-teachers-2"
      },
      {
        name: "Sarah Garcia",
        title: "3rd Grade Teacher",
        image: "/images/staff/Sarah-Garcia.jpg",
        email: "sarahgarcia@blueoakcharterschool.org",
        bio: "Sarah brings more than 20 years of teaching experience, including outdoor education and work with students from preschool through middle school. She is drawn to Waldorf education’s emphasis on the arts, games, and educating the whole child. Outside school, she enjoys hiking, gardening, traveling, and coaching soccer.",
        id: "staff-classroom-teachers-sarah-garcia"
      },
      {
        name: "Brittany Simons",
        title: "4th Grade Teacher",
        email: "brittanysimons@blueoakcharterschool.org",
        image: "/images/staff/Brittany-Jones.jpg",
        credentials: "BA in English, CSU Chico; Multiple Subject Teaching Credential, Simpson University",
        bio: "Brittany first learned about Waldorf education through a presentation during her teaching credential program. She instantly felt it was her calling to be a Waldorf teacher and dreamed of one day having her own class in a Waldorf school. During Brittany's first year at Blue Oak, she was a 4th grade long-term sub. She then looped down and has taught her current class since the 1st grade. Brittany is a mother to Bennett (6), Fallyn (3), and Winter (1). She has always had a strong connection with animals and has two rescue dogs and one rescue cat at home. Brittany enjoys poetry, crystals, thrifting, decorating, looking at the stars, visiting the ocean, and camping with her husband and children.",
        joinedYear: 2013,
        id: "staff-classroom-teachers-4"
      },
      {
        name: "Hannah Hughes",
        title: "5th Grade Teacher",
        image: "/images/staff/Hannah-Hughes.jpg",
        email: "hannahhughes@blueoakcharterschool.org",
        id: "staff-classroom-teachers-hannah-hughes"
      },
      {
        name: "Sarah Lee",
        title: "6th Grade Teacher",
        email: "sarahlee@blueoakcharterschool.org",
        image: "/images/staff/Sarah-Lee.jpg",
        credentials: "BS Health Science / Health Education, CSU Chico; Multiple Subject Teaching Credential, CSU Chico; Waldorf Teaching Certificate, Rudolf Steiner Hybrid Program",
        bio: "Upon graduating she did volunteer work which took her all around the globe, from Honduras to Israel. Seeking a more creative and fulfilling career, Sarah decided to go back to school for her Multiple Subject Teaching Credential. She spent half of her student teaching in Dublin, Ireland as part of an exchange program. Sarah was hired as a Kindergarten teacher at Blue Oak in 2009, when the school expanded to the East Avenue location. Kindergarten was a magical place where she spent her first three years as an educator. Sarah took a first grade class in 2012-2013, where she has moved through the grades with her class. Sarah enjoys mountain biking, being with friends and family, and self-development as a practice, particularly using mindfulness.",
        joinedYear: 2009,
        id: "staff-classroom-teachers-9"
      },
      {
        name: "August Miller",
        title: "7th Grade Teacher",
        email: "augustmiller@blueoakcharterschool.org",
        credentials: "BA in Social Science (Child Development emphasis), CSU Chico; Multiple Subject Teaching Credential, CSU Chico; Waldorf Teaching Certification, Rudolf Steiner College",
        bio: "He at first thought he would pursue a career in medicine, but when his daughter was born in 2008, he became completely enthralled by the process of children learning and growing. He set out to become a teacher and within two years had his BA and teaching credential. He was introduced to Blue Oak and Waldorf education while filling a long-term substitute position in the Special Education classroom. He discovered the wonder of Waldorf education and has since earned his Waldorf Teaching Certification. He has taught 11 years as a classroom teacher and three years as a games teacher. He is happy to rejoin the Upper Grades team in sixth grade this year! In his free time, he enjoys spending time with his family, reading, playing music, hiking, and playing basketball.",
        joinedYear: 2012,
        id: "staff-classroom-teachers-7"
      },
      {
        name: "Emma Todd",
        title: "8th Grade Teacher",
        image: "/images/staff/Emma-Todd.webp",
        email: "emmatodd@blueoakcharterschool.org",
        bio: "Emma brings a heartfelt dedication to nurturing the whole child and believes that education can shape compassionate, capable human beings. She joined Blue Oak after a decade-long career as a child therapist, bringing with her a deep understanding of child development and emotional well-being. Currently pursuing a Master of Arts in Education, Emma is committed to a teaching path rooted in connection, creativity, and purpose. A proud alumna of both Summerfield Waldorf School in Sonoma County and Glenaeon Rudolf Steiner School in Sydney, Australia, Emma has been nurtured by the Waldorf community since childhood. Emma finds joy in storytelling, crafting, spending time in nature, and celebrating the rhythm of the seasons with her students.",
        joinedYear: 2025,
        id: "staff-classroom-teachers-8"
      }
    ]
  },
  {
    id: "specialty-teachers",
    name: "Specialty Teachers",
    description: "Specialists who enrich our curriculum with arts, movement, and more",
    members: [
      {
        name: "Amy HilQuist",
        title: "Games Teacher",
        email: "amyhilquist@blueoakcharterschool.org",
        image: "/images/staff/Amy-Hilquist.jpg",
        bio: "Amy leads our games program, bringing movement, cooperation, and physical development to students across all grade levels.",
        id: "staff-specialty-teachers-0"
      },
      {
        name: "Sarah Eblin",
        title: "Handwork Specialty Presenter (1st–8th)",
        email: "saraheblin@blueoakcharterschool.org",
        image: "/images/staff/Sarah-Eblin.jpg",
        bio: "After taking all of the art-related classes at her local community college, Sarah chose to seek knowledge in a less traditional way. With her love of learning new handwork skills driving her, she attended seminars, workshops and private classes, read stacks of books, found elders to learn from, and never allowed her hands to stop 'making.' When Sarah is not working on her own projects, she is teaching others — volunteering in her children's schools, teaching after school classes through CARD, or teaching handwork to the middle school grades at Blue Oak. Sarah believes that fostering a love and appreciation for handwork and other arts is just as important as mastering the skills needed to create. Sarah is a mother to a 4th and 6th grader and finds her own children to be her most challenging handwork students. She loves coffee, corny jokes, and inspiring others to be creative.",
        joinedYear: 2018,
        phoneExt: "2024",
        id: "staff-specialty-teachers-1"
      },
      {
        name: "Abigail Segobia",
        title: "ELA/Math Teacher",
        email: "abigailsegobia@blueoakcharterschool.org",
        image: "/images/staff/Abigail-Segobia.jpg",
        id: "staff-specialty-teachers-2"
      },
      {
        name: "Emily Swanson",
        title: "Music Specialty Presenter (1st–8th)",
        email: "emilyswanson@blueoakcharterschool.org",
        image: "/images/staff/Emily-Swanson.jpg",
        bio: "Emily brings the gift of music to Blue Oak students, leading our recorder, violin, and ensemble programs from first through eighth grade.",
        id: "staff-specialty-teachers-3"
      }
    ]
  },
  {
    id: "special-education",
    name: "Special Education",
    description: "Providing individualized support for students with diverse learning needs",
    members: [
      {
        name: "MaryJo Cummiskey",
        title: "School Psychologist",
        email: "mjcummiskey@blueoakcharterschool.org",
        id: "staff-special-education-maryjo-cummiskey"
      },
      {
        name: "Liz Anderson",
        title: "Education Specialist",
        email: "lizanderson@blueoakcharterschool.org",
        id: "staff-special-education-liz-anderson"
      },
      {
        name: "Rosanne McCulley",
        title: "Education Specialist",
        email: "rosanne@blueoakcharterschool.org",
        id: "staff-special-education-rosanne-mcculley"
      },
      {
        name: "Melissa Hardee",
        title: "Speech Pathologist",
        id: "staff-special-education-melissa-hardee"
      },
      {
        name: "Jessica Martin",
        title: "Speech Pathologist",
        id: "staff-special-education-jessica-martin"
      }
    ]
  },
  {
    id: "student-support",
    name: "Student Support",
    description: "The team that keeps our school running smoothly",
    members: [
      {
        name: "Maggie Buckley",
        title: "Executive Assistant / HR Coordinator & Office Manager",
        email: "Maggie@blueoakcharterschool.org",
        image: "/images/staff/Maggie-Buckley-2026.jpg",
        credentials: "BS in Business and Human Resources",
        bio: "Maggie is a friend to all creatures big and small. She likes to read contemporary fiction, go on long walks with her pug Gus, and cook with her teenagers. Her husband is a teacher and they enjoy sharing funny kid stories after a long day of work. Both of her sons attended Blue Oak School from Kindergarten until graduating 8th Grade.",
        phoneExt: "2006",
        id: "staff-student-support-0"
      },
      {
        name: "Kelley Chandler",
        title: "Attendance Clerk / Behavior Support / Festival Support",
        email: "Kelley@blueoakcharterschool.org",
        image: "/images/staff/Kelley-Chandler.jpg",
        credentials: "BA in Journalism and Graphic Design, CSU Chico; Minor in Sociology",
        bio: "During her undergrad, Kelley wrote as an Opinion columnist for Chico State's newspaper The Orion, and was an active member of Lambda Theta Nu, Sorority Inc., a Latina-based sorority. The most memorable part of her undergrad was leading the annual Latina Youth Leadership Conference promoting higher education and leadership in our Latinx youth. Kelley joined Blue Oak in Fall 2018. In her life outside of work, Kelley has coached girls basketball at the local and national level for twelve years. She also enjoys being an auntie, being in nature with her puppy Lucy, attending Trivia Night with friends, and spending time at her family's cabin in Tahoe.",
        joinedYear: 2018,
        phoneExt: "2002",
        id: "staff-student-support-1"
      },
      {
        name: "Kellie Machi",
        title: "Student Services Coordinator / Registrar",
        email: "kellie@blueoakcharterschool.org",
        image: "/images/staff/Kellie-Machi.jpg",
        bio: "Kellie Machi graduated in 2026 with a Bachelor of Arts in Creative Writing and English from Southern New Hampshire University, where she became a member of Sigma Tau Delta, an International English Honors Society. Since the 2018-19 school year, Kellie has been our school Registrar, picking up many other duties and responsibilities as the years have gone by. She is passionate about education, and in particular, the Waldorf approach to the whole child. In her free time, Kellie is continuing her education by pursuing a Master's of Fine Arts in Creative Writing and English in the hopes of becoming a college professor and published author. She is an avid reader and loves traveling and spending time with her husband and son.",
        joinedYear: 2018,
        phoneExt: "2037",
        id: "staff-student-support-2"
      },
      {
        name: "Luis Ortega",
        title: "Business Office Assistant",
        email: "luisortega@blueoakcharterschool.org",
        image: "/images/staff/Luis-Ortega.jpg",
        phoneExt: "2050",
        id: "staff-student-support-3"
      },
      {
        name: "Ashley Angel",
        title: "School Counselor",
        email: "ashleyangel@blueoakcharterschool.org",
        image: "/images/staff/Ashley-Angel.jpg",
        credentials: "BA in Psychology, Marymount California University; MEd in School Counseling, USC; pursuing MA in Clinical Psychology, Pepperdine University",
        bio: "Ashley graduated in 2020 and then went on to work at a Montessori school as a teacher's assistant. That is where she saw a need for students to balance their mental health in order to be successful within the classroom environment. She graduated with a Masters of Education in School Counseling from the University of Southern California in 2022. She also has experience as a behavior interventionist and as a reading specialist. She is currently attending Pepperdine University pursuing her Master's of Arts in Clinical Psychology, expected to graduate in 2027 where she plans on becoming a therapist for the Chico community.",
        phoneExt: "2011",
        id: "staff-student-support-4"
      },
      {
        name: "Kayla Mahanay",
        title: "Health Aide",
        email: "kaylamahanay@blueoakcharterschool.org",
        image: "/images/staff/Kayla-Mahanay.jpg",
        bio: "Kayla has been with Blue Oak School since 2021. She is a wife, mother of a teenage daughter, Alona, and a dog mom to her Beagle, Maverick and her German Shepherd, Bella. She enjoys playing softball and traveling to new places.",
        joinedYear: 2021,
        phoneExt: "2007",
        id: "staff-student-support-5"
      },
      {
        name: "Natalie Wren",
        title: "School Nurse",
        email: "nataliewren@blueoakcharterschool.org",
        image: "/images/staff/Natalie-Wren.jpg",
        phoneExt: "2007",
        id: "staff-student-support-6"
      }
    ]
  },
  {
    id: "instructional-aides",
    name: "Instructional Aides & Paraprofessionals",
    description: "Supporting student learning in every classroom",
    members: [
      {
        name: "Shawn Von Rotz",
        title: "Instructional Aide",
        email: "shawn@blueoakcharterschool.org",
        image: "/images/staff/Shawn-VonRotz.jpg",
        id: "staff-instructional-aides-0"
      },
      {
        name: "Cristina Solis-Herrera",
        title: "Paraprofessional",
        email: "cristinasolisherrera@blueoakcharterschool.org",
        image: "/images/staff/Cristina-SolisHerrera.jpg",
        phoneExt: "2049",
        id: "staff-instructional-aides-1"
      },
      {
        name: "Elizabeth Nail",
        title: "Paraprofessional",
        email: "elizabethnail@blueoakcharterschool.org",
        image: "/images/staff/Elizabeth-Nail-2026.webp",
        credentials: "BS in Agricultural Business; MS in Agricultural Economics",
        bio: "After graduation, Elizabeth spent years working in product control and production scheduling at Foster Farms in central California before deciding to take a step away from full-time employment to focus on her then growing family. She joined Blue Oak first as a parent in 2016 and then as a staff member in 2018. Elizabeth has worked as a classroom aide in kindergarten and first grade and as math support aide for grades 1-8. She most enjoys helping students get engaged in their learning and excited about how they can apply new knowledge outside of the classroom. In her spare time, Elizabeth enjoys spending time with her family, reading, camping at the beach, and the occasional woodworking or home improvement project.",
        joinedYear: 2018,
        id: "staff-instructional-aides-2"
      },
      {
        name: "Michelle Breeze",
        title: "Paraprofessional",
        email: "michellebreeze@blueoakcharterschool.org",
        image: "/images/staff/Michelle-Breeze.jpg",
        phoneExt: "2049",
        id: "staff-instructional-aides-3"
      },
      {
        name: "Jennifer Stough",
        title: "Paraprofessional",
        id: "staff-instructional-aides-jennifer-stough"
      }
    ]
  },
  {
    id: "facilities",
    name: "Facilities",
    description: "Maintaining our beautiful campus for students and staff",
    members: [
      {
        name: "Kathy Maddox",
        title: "Facility Assistant",
        email: "kathymaddox@blueoakcharterschool.org",
        image: "/images/staff/Kathy-Maddox.jpg",
        bio: "Kathy has enjoyed 7 years at Blue Oak. She loves camping, traveling and walking her dog, Zak.",
        joinedYear: 2015,
        phoneExt: "2039",
        id: "staff-facilities-0"
      },
      {
        name: "Melanie Couch",
        title: "Custodian",
        email: "melaniecouch@blueoakcharterschool.org",
        image: "/images/staff/Melanie-Couch.jpg",
        bio: "Melanie grew up in the great state of Illinois, where she became an all-state basketball player and earned a junior college basketball scholarship. A few years after that, she moved to California with her family. Melanie has enjoyed working at Blue Oak Charter School for the past 8 years. She has had many hats, such as working in the kitchen, as a kindergarten aide and now in facilities. She loves long walks with her dog and camping in the Sierra mountains or along the beautiful ocean coast.",
        joinedYear: 2014,
        id: "staff-facilities-1"
      },
      {
        name: "Gigi Mettler",
        title: "Kitchen Aide",
        email: "georgettemettler@blueoakcharterschool.org",
        image: "/images/staff/Gigi-Mettler.jpg",
        phoneExt: "2039",
        id: "staff-facilities-2"
      },
      {
        name: "Eugene Zhidelev",
        title: "Custodian",
        email: "eugene@blueoakcharterschool.org",
        id: "staff-facilities-eugene-zhidelev"
      }
    ]
  }
];
