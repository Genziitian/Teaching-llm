// Copy for the v3 home page. Stats, reviews, FAQ and the comparison come from the current site;
// the 1:1 plans come from /one-to-one.
import type { MascotName } from './Mascots';

export { REVIEWS, FAQ } from '../home-v2/content';

export const STATS = [
  { value: '6K+', label: 'students' },
  { value: '15+', label: 'IIT-level courses' },
  { value: '17K', label: 'YouTube subscribers' },
];

export const YOUTUBE_URL = 'https://youtube.com/@Gen-ZIITian/';

export const NAV_LINKS = [
  { label: 'Courses', href: '/explore/courses' },
  { label: 'Syllabus', href: '/syllabus' },
  { label: '1:1 Program', href: '/one-to-one' },
  { label: 'Resources', href: '/resources' },
  { label: 'Careers', href: '/careers' },
];

export const SOCIAL = [
  { label: 'YouTube', href: YOUTUBE_URL },
  { label: 'WhatsApp', href: 'https://chat.whatsapp.com/Gi4D9yAd99p7q1XeVh0J1e' },
  { label: 'Instagram', href: 'https://www.instagram.com/genz_iitian/' },
];

export const PROBLEMS: { mascot: MascotName; title: string; body: string }[] = [
  { mascot: 'topper', title: '“The lectures put me to sleep.”', body: 'An hour of slides read aloud. Ten minutes in, you’re on Instagram.' },
  { mascot: 'doodle', title: '“I watched it twice. Still lost.”', body: 'Theory first, examples never. The quiz asks something the video skipped.' },
  { mascot: 'spark', title: '“Quiz 1 is tomorrow.”', body: 'No short notes, no doubt room, no one to ask at 11 pm.' },
  { mascot: 'gz', title: '“Where are the PYQs for week 7?”', body: 'Spread across five groups and three drives, half without solutions.' },
  { mascot: 'topper', title: '“My doubt is still on the forum.”', body: 'The reply came three days after the quiz.' },
  { mascot: 'doodle', title: '“I study alone after college.”', body: 'No plan for the week, no batchmates, no one checking in.' },
];

export const VERSUS = {
  them: [
    'Slides read aloud for an hour',
    'One pace for thousands of students',
    'Theory first, examples at the end, if at all',
    'Textbook language',
    'Doubts go to a forum and wait',
    'You figure out what matters for the quiz',
  ],
  us: [
    'Cleared this exact course, recently',
    'Goes at your pace: ask, slow down, rewind',
    'Starts with an example, then the idea, then the PYQ',
    'Explains it the way you’d explain it to a friend',
    'Doubts answered live, in the same class',
    'Tells you which topics carry the marks',
  ],
};

export const TERM_CHIPS = [
  'Daily live classes',
  'Interactive classes: ask, answer, solve together',
  'Live doubt sessions',
  'Premium notes',
  'Graded assignment help',
  'Practice assignments',
  'Every class recorded',
];

export const REVISION_CHIPS = ['Most important topics', 'Revision blueprint', 'Revision live classes', 'Full mock papers', 'Short notes'];

export const WEEKDAY = [
  { time: '7:00 pm', label: 'Live class · Maths II, Week 5', live: true },
  { time: '8:15 pm', label: 'Doubt room · ask anything from today' },
  { time: '9:00 pm', label: 'Practice assignment · 10 questions' },
  { time: 'Sunday', label: 'Graded assignment walkthrough' },
];

export const LEVELS: {
  mascot: MascotName;
  tag: string;
  title: string;
  subjects: string;
  points: string[];
  priceLabel: string;
  price: string;
  featured?: boolean;
}[] = [
  {
    mascot: 'topper',
    tag: 'Start here',
    title: 'Qualifier',
    subjects: 'Maths I, Statistics I, Computational Thinking, English I',
    points: ['Mock tests in the exact exam pattern', 'Daily doubt hour', 'Short notes for all 4 subjects'],
    priceLabel: 'from',
    price: '₹1,999',
  },
  {
    mascot: 'doodle',
    tag: 'Most enrolled',
    title: 'Foundation',
    subjects: 'Maths II, Statistics II, Python, English II and more',
    points: ['Weekly live lectures and recordings', 'Quiz 1, Quiz 2 and end-term PYQs', 'Mentorship and revision sessions'],
    priceLabel: 'from',
    price: '₹999',
    featured: true,
  },
  {
    mascot: 'spark',
    tag: 'DS + Programming',
    title: 'Diploma',
    subjects: 'MLF, MLT, MLP, BDM, TDS · DBMS, PDSA, MAD, Java',
    points: ['Graded assignment walkthroughs', 'OPPE practice sets', 'Code-along lab sessions'],
    priceLabel: 'from',
    price: '₹3,499',
  },
  {
    mascot: 'gz',
    tag: 'Build & submit',
    title: 'Projects',
    subjects: 'MAD I, MAD II, MLP and BDM projects',
    points: ['Project reviews before you submit', 'Viva preparation', 'Resume and LinkedIn workshops'],
    priceLabel: 'with',
    price: 'Diploma',
  },
];

// Same rows as the current comparison table, with our column first.
export const COMPARE: { feature: string; us: boolean; yt: boolean; others: boolean }[] = [
  { feature: 'Affordable', us: true, yt: true, others: false },
  { feature: 'Live lectures and recordings', us: true, yt: false, others: true },
  { feature: 'Premium notes', us: true, yt: false, others: true },
  { feature: 'Live doubt sessions', us: true, yt: false, others: false },
  { feature: 'Revision sessions', us: true, yt: false, others: true },
  { feature: 'Mentorship sessions', us: true, yt: false, others: false },
  { feature: 'Resume and LinkedIn workshops', us: true, yt: false, others: false },
  { feature: 'Short notes', us: true, yt: true, others: false },
  { feature: 'Subject-wise blueprint', us: true, yt: false, others: true },
];

export const ONE_FACTS = [
  { big: '1', small: 'Class size, always' },
  { big: 'Your slots', small: 'Rescheduled week to week' },
  { big: 'Unlimited', small: 'Re-teaching until you understand' },
  { big: '100%', small: 'Focus on you' },
];

export const ONE_PLANS = [
  {
    tag: 'Small batch',
    title: 'Five students, one teacher',
    points: ['Every doubt answered in the class', 'Shared plan and practice board', 'Lowest fee of the three plans'],
  },
  {
    tag: 'Most chosen',
    title: '1:1 Personalised Teaching',
    points: ['A teacher who teaches only you', 'Class timings you choose each week', 'Topics re-taught until they land', 'Notes and practice set after each class'],
    featured: true,
  },
  {
    tag: 'Qualify or Refund',
    title: 'Full fee back if you don’t qualify',
    points: ['Everything in 1:1 Personalised', 'Attendance and practice conditions apply', 'Terms shared in writing before you pay'],
  },
];

export const APP_FEATURES = ['Live classes', 'Recordings', 'Short notes', 'Topic-wise PYQs', 'Doubt rooms', 'Ask GenZie', 'Quiz reminders'];

export const FOOTER_COLS: { title: string; links: { label: string; href: string; external?: boolean }[] }[] = [
  {
    title: 'Courses',
    links: [
      { label: 'Qualifier', href: '/explore/courses' },
      { label: 'Foundation', href: '/explore/courses' },
      { label: 'Diploma in Data Science', href: '/explore/courses' },
      { label: 'Diploma in Programming', href: '/explore/courses' },
      { label: 'Projects & viva', href: '/explore/courses' },
      { label: '1:1 Program', href: '/one-to-one' },
    ],
  },
  {
    title: 'Free tools',
    links: [
      { label: 'CGPA calculator', href: '/tools/cgpa-calculator' },
      { label: 'Grade predictor', href: '/tools/grade-predictor' },
      { label: 'Grading scale', href: '/tools/grading-scale' },
      { label: 'Quiz practice', href: 'https://quiz.genziitian.in', external: true },
      { label: 'Syllabus', href: '/syllabus' },
      { label: 'Free resources', href: '/resources' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About us', href: '/about' },
      { label: 'Blog', href: '/blog' },
      { label: 'Careers', href: '/careers' },
      { label: 'Refer & earn', href: '/refer' },
      { label: 'Newsletter', href: '/newsletter' },
      { label: 'Verify a certificate', href: '/verify' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Contact us', href: '/contact' },
      { label: 'Terms & conditions', href: '/terms' },
      { label: 'Privacy policy', href: '/privacy' },
      { label: 'Refund & cancellation', href: '/refund' },
    ],
  },
];

export const FOOTER_SOCIAL = [
  { label: 'YouTube', href: YOUTUBE_URL },
  { label: 'Instagram', href: 'https://www.instagram.com/genz_iitian/' },
  { label: 'WhatsApp', href: 'https://chat.whatsapp.com/Gi4D9yAd99p7q1XeVh0J1e' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/102554405/' },
];
