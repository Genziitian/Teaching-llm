// Static copy for the redesigned home page.
// Stats, comparison rows and reviews come from the current Home.tsx. Cohort prices and dates are
// placeholders until this page reads the `courses` table.

export const NAV_LINKS = [
  { label: 'Courses', href: '/explore/courses' },
  { label: 'Syllabus', href: '/syllabus' },
  { label: '1:1 Mentorship', href: '/one-to-one' },
  { label: 'Resources', href: '/resources' },
  { label: 'Careers', href: '/careers' },
];

export const STATS = [
  { value: '3,439+', label: 'students learning with us' },
  { value: '43', label: 'IIT-level courses covered' },
  { value: '15.4K', label: 'subscribers on YouTube' },
];

export const FEATURES = [
  { icon: 'live', title: 'Live lectures', body: 'Evening classes by people who cleared the same course, timed to the official week.' },
  { icon: 'play', title: 'Every class recorded', body: 'Missed tonight? The recording is up the same night, with timestamps per topic.' },
  { icon: 'stack', title: 'Topic-wise PYQs', body: 'Previous-year questions sorted by week and topic, with worked solutions.' },
  { icon: 'note', title: 'Short notes', body: 'Two-page summaries per week for the night before a quiz.' },
  { icon: 'chat', title: 'Doubt rooms', body: 'Live doubt sessions before every quiz, plus a community that answers fast.' },
  { icon: 'user', title: 'Mentorship', body: 'Term planning, resume and LinkedIn reviews with mentors one level ahead.' },
] as const;

export const METHOD = [
  {
    when: 'Week 0',
    title: 'A blueprint for every subject',
    body: 'Before the term starts you get a week-by-week plan per subject: what to watch, what to practise, and which topics carry the most marks.',
  },
  {
    when: 'Weeks 1–12',
    title: 'Live lectures, kept as recordings',
    body: 'Concepts taught live by people who have cleared the same courses. Every session is recorded, so a missed class never means a missed week.',
  },
  {
    when: 'Before every quiz',
    title: 'PYQ drills and doubt rooms',
    body: 'Topic-wise previous-year questions, short notes for the night before, and live doubt sessions scheduled around the quiz calendar.',
  },
  {
    when: 'End term',
    title: 'A revision sprint that ends on exam day',
    body: 'Condensed revision lectures, full mock papers in the real pattern, and a mentor check-in to plan your next term.',
  },
];

export type Cohort = {
  level: 'Qualifier' | 'Foundation' | 'Diploma';
  tag: string;
  title: string;
  subjects: string;
  starts: string;
  format: string;
  includes: string[];
  price: string;
  was?: string;
  featured?: boolean;
};

export const COHORTS: Cohort[] = [
  {
    level: 'Qualifier',
    tag: 'Reattempt batch',
    title: 'Qualifier Reattempt',
    subjects: 'Maths I, Statistics I, Computational Thinking, English I',
    starts: 'Starts 6 Sept',
    format: '4 weeks · Live',
    includes: ['Mock tests in the exact exam pattern', 'Daily doubt hour', 'Short notes for all 4 subjects'],
    price: '₹1,999',
    was: '₹3,499',
  },
  {
    level: 'Foundation',
    tag: 'Most enrolled',
    title: 'Foundation Full Term',
    subjects: 'Maths II, Statistics II, Python, English II',
    starts: 'Starts 15 Sept',
    format: '12 weeks · Live + recorded',
    includes: ['Weekly live lectures and recordings', 'Quiz 1, Quiz 2 and end-term PYQ sets', 'Mentorship and revision sessions'],
    price: '₹2,999',
    was: '₹5,999',
    featured: true,
  },
  {
    level: 'Diploma',
    tag: 'New',
    title: 'Diploma in Data Science',
    subjects: 'MLF, MLT, MLP, BDM, Tools in Data Science',
    starts: 'Starts 15 Sept',
    format: '12 weeks · Live + recorded',
    includes: ['Graded assignment walkthroughs', 'Project and viva preparation', 'Resume and LinkedIn workshops'],
    price: '₹3,499',
    was: '₹6,499',
  },
  {
    level: 'Foundation',
    tag: 'Single subject',
    title: 'Maths II, Concept to PYQ',
    subjects: 'MA1002 only',
    starts: 'Starts 15 Sept',
    format: '12 weeks · Live + recorded',
    includes: ['Linear algebra and calculus from zero', 'Topic-wise PYQ bank', 'Two live doubt sessions a week'],
    price: '₹999',
  },
  {
    level: 'Diploma',
    tag: 'Programming',
    title: 'Diploma in Programming',
    subjects: 'DBMS, PDSA, MAD I, MAD II, Java',
    starts: 'Starts 15 Sept',
    format: '12 weeks · Live + recorded',
    includes: ['Project reviews for MAD I and II', 'OPPE practice sets', 'Code-along lab sessions'],
    price: '₹3,499',
    was: '₹6,499',
  },
];

export const COMPARISON: { feature: string; yt: boolean; others: boolean }[] = [
  { feature: 'Affordable', yt: true, others: false },
  { feature: 'Live lectures and recordings', yt: false, others: true },
  { feature: 'Premium notes', yt: false, others: true },
  { feature: 'Live doubt sessions', yt: false, others: false },
  { feature: 'Revision sessions', yt: false, others: true },
  { feature: 'Mentorship sessions', yt: false, others: false },
  { feature: 'Resume and LinkedIn workshops', yt: false, others: false },
  { feature: 'Short notes', yt: true, others: false },
  { feature: 'Subject-wise blueprint', yt: false, others: true },
];

export const REVIEWS = [
  {
    text: 'The reattempt batch was a game changer. The mock tests were exactly like the real exam pattern and helped me clear comfortably.',
    name: 'Aryan Sharma',
    role: 'Cleared the Qualifier',
  },
  {
    text: 'Maths 2 concepts were tough, but the Foundation course simplified everything. The doubt sessions helped a lot.',
    name: 'Priya Patel',
    role: 'Foundation, Maths II',
  },
  {
    text: 'I am pursuing the Diploma now, and Gen-Z IITian has been with me since day one. Best notes and community.',
    name: 'Rohan Das',
    role: 'Diploma student',
  },
  {
    text: 'Affordable and high quality. The structure of the Foundation course is perfect for beginners like me.',
    name: 'Sanya Verma',
    role: 'Foundation student',
  },
  {
    text: 'The instructors explain everything so clearly. My GPA improved significantly after joining.',
    name: 'Vikram Singh',
    role: 'Foundation, Maths II',
  },
];

export const FAQ = [
  {
    q: 'Is this the official IIT Madras programme?',
    a: 'No. Gen-Z IITian is an independent learning platform for students enrolled in, or preparing for, the IIT Madras BS degree. We teach the same syllabus and prepare you for the official quizzes and exams.',
  },
  {
    q: 'I can only study after college or work. Will I keep up?',
    a: 'Live sessions run in the evening and every one is recorded. The weekly blueprint tells you exactly what to finish, so you can study on your own schedule without falling behind.',
  },
  {
    q: 'Can I buy a single subject instead of the full term?',
    a: 'Yes. Most Foundation and Diploma subjects are available on their own, and buying more than one subject gives you a bundle discount at checkout.',
  },
  {
    q: 'How do I access classes after I enrol?',
    a: 'You get access to the class dashboard with lectures, notes, PYQs, quizzes and the community for every course you enrol in. It works on the web and on our Android app.',
  },
  {
    q: 'What if the course is not right for me?',
    a: 'Watch the free lectures on YouTube and the sample notes before you buy. Refunds follow our published refund policy.',
  },
];
