/**
 * Content the v2 design calls for that the site does not have yet.
 * While a value is null the page shows a visible TODO marker in its place,
 * so fill these in here rather than editing the pages.
 * Each is a fact only the organisation can confirm: please don't guess them.
 */
export const pendingContent = {
  // About: "Founded" tile and the first journey step
  foundedYear: null,
  // About: "Our journey" years and descriptions
  milestones: {
    firstSchoolPartnership: null, // { year: '2019', text: '...' }
    healthLaunched: null, // { year: '2021', text: '...' }
    founded: null, // short sentence: how it started
  },
  // Home FAQ and Support Us donation form
  mpesaPaybill: null,
  // Support Us trust note: NGO registration number
  registrationNumber: null,
  // Contact: WhatsApp line
  whatsappNumber: null,
  // Contact: [{ county: 'Kiambu', address: '...', phone: '...' }]
  fieldOffices: [],
  // Impact "Where we work": per-county figures, e.g. { Nairobi: { programs: 2, people: 5000 } }
  countyFigures: {},
  // News "Upcoming events": [{ day: '14', month: 'MAR', title, venue, href }]
  upcomingEvents: [],
  // Gallery "Videos": [{ title, url, duration }]
  videos: [],
}

/**
 * Home "Active campaigns". Titles and amounts are the site's existing gift tiers;
 * raised / target / donors are null until real fundraising numbers exist.
 */
export const campaigns = [
  {
    id: 'maternal',
    pillar: 'health',
    title: 'Maternal health outreach',
    impact: 'KSh 10,000 supports antenatal visits for 3 mothers',
    image: '/uploads/gallery/ecd-mother-child.webp',
    raised: null,
    target: null,
    donors: null,
  },
  {
    id: 'ecd',
    pillar: 'education',
    title: 'School supplies for 5 children',
    impact: 'KSh 3,000 buys notebooks, pencils and learning materials for one term',
    image: '/uploads/gallery/ecd-classroom.webp',
    raised: null,
    target: null,
    donors: null,
  },
  {
    id: 'resilience',
    pillar: 'resilience',
    title: 'Community Resilience',
    impact: 'Choose your own amount and designate it to the program that matters most to you',
    image: '/uploads/gallery/relief-distribution.jpg',
    raised: null,
    target: null,
    donors: null,
  },
]

/** The Programs "featured" panel quotes real people: each line comes from the site's news or testimonials. */
export const programQuotes = {
  health: {
    text: 'We met mothers where they are—in the market, at home, after church. That trust is what gets them through the clinic door.',
    name: 'Mary Akinyi',
    role: 'Community Health Volunteer',
  },
  education: {
    text: 'My daughter now attends ECD every day. The learning kits and teacher training have transformed how our children prepare for primary school.',
    name: 'Peter Ochieng',
    role: 'Parent & ECD Committee Member',
  },
  resilience: {
    text: 'VMG did not impose solutions on our community. They listened, trained our volunteers, and today we run the food distribution ourselves with dignity.',
    name: 'Grace Wanjiku',
    role: 'Community Leader, Kiambu County',
  },
}
