// Mock data for the dashboard v2 preview. Shapes follow the Prisma models (Course, Topic, Content,
// CourseEvent, Material, Announcement, SupportTicket, Order) so each page can be wired to its API
// once the design is approved. Course names and syllabus topics are the real IITM BS ones;
// people, numbers and dates are placeholders.

export type Tone = 'cobalt' | 'lime' | 'ink';

export const USER = {
  name: 'Priya Patel',
  first: 'Priya',
  email: 'priya.patel@example.com',
  phone: '+91 98•••• 4321',
  roll: '24f1001234',
  city: 'Pune',
  level: 'Foundation',
  term: 'Sept 2026 term',
  week: 6,
  joined: 'Jan 2025',
  streak: 9,
};

export const TERM = {
  progress: 72,
  parts: [
    { label: 'Watched', value: 46, tone: 'cobalt' },
    { label: 'Practised', value: 18, tone: 'lime' },
    { label: 'Revised', value: 8, tone: 'ink' },
  ],
  counters: [
    { label: 'In progress', value: 4, icon: 'clock', tone: 'cobalt' },
    { label: 'Upcoming', value: 3, icon: 'calendar', tone: 'lime' },
    { label: 'Completed', value: 38, icon: 'check', tone: 'ink' },
  ],
} as const;

/* ---------- courses ---------- */

export type Course = {
  id: string;
  code: string;
  name: string;
  level: 'Qualifier' | 'Foundation' | 'Diploma';
  week: string;
  weeksDone: number;
  pct: number;
  mentor: string;
  teacher: string;
  tone: Tone;
  lectures: number;
  nextLive: string;
  weeks: string[];
};

const MATHS2 = [
  'Vectors and matrices',
  'Systems of linear equations',
  'Determinants and Cramer’s rule',
  'Gaussian elimination',
  'Vector spaces and subspaces',
  'Eigenvalues and diagonalisation',
  'Rank, basis and dimension',
  'Linear transformations',
  'Inner products and orthogonality',
  'Gram–Schmidt process',
  'Partial derivatives and gradients',
  'Hessian and optimisation',
];
const STATS2 = [
  'Multiple random variables',
  'Independence and joint PMF',
  'Expectation and variance',
  'Covariance and correlation',
  'Continuous random variables',
  'Joint densities',
  'Functions of random variables',
  'Markov and Chebyshev inequalities',
  'Central limit theorem',
  'Sampling and estimation',
  'Maximum likelihood',
  'Hypothesis testing',
];
const PYTHON = [
  'Variables and expressions',
  'Conditionals',
  'Loops and iteration',
  'Strings and lists',
  'Functions',
  'Recursion and memoisation',
  'Dictionaries and sets',
  'Tuples and comprehension',
  'File handling',
  'Exceptions',
  'Classes and objects',
  'OPPE practice',
];
const ENGLISH2 = [
  'Sounds of English',
  'Stress and intonation',
  'Listening for detail',
  'Speaking with clarity',
  'Reading strategies',
  'Paragraph writing',
  'Formal emails',
  'Presentations',
  'Group discussion',
  'Interview skills',
  'Vocabulary in context',
  'Revision',
];

export const COURSES: Course[] = [
  { id: 'ma1002', code: 'MA1002', name: 'Maths II', level: 'Foundation', week: '6/12 weeks', weeksDone: 6, pct: 72, mentor: 'Aditya Rao', teacher: 'Aditya Rao', tone: 'cobalt', lectures: 48, nextLive: 'Today, 8:30 PM', weeks: MATHS2 },
  { id: 'st1002', code: 'ST1002', name: 'Statistics II', level: 'Foundation', week: '6/12 weeks', weeksDone: 6, pct: 81, mentor: 'Neha Shah', teacher: 'Neha Shah', tone: 'lime', lectures: 44, nextLive: 'Fri, 8:00 PM', weeks: STATS2 },
  { id: 'cs1002', code: 'CS1002', name: 'Python', level: 'Foundation', week: '5/12 weeks', weeksDone: 5, pct: 58, mentor: 'Karthik M.', teacher: 'Karthik M.', tone: 'ink', lectures: 52, nextLive: 'Sat, 7:00 PM', weeks: PYTHON },
  { id: 'hs1002', code: 'HS1002', name: 'English II', level: 'Foundation', week: '6/12 weeks', weeksDone: 6, pct: 90, mentor: 'Ritika Jain', teacher: 'Ritika Jain', tone: 'cobalt', lectures: 30, nextLive: 'Sun, 6:00 PM', weeks: ENGLISH2 },
];

export const COMPLETED_COURSES = [
  { id: 'ma1001', code: 'MA1001', name: 'Maths I', grade: 'A', term: 'May 2026' },
  { id: 'st1001', code: 'ST1001', name: 'Statistics I', grade: 'S', term: 'May 2026' },
  { id: 'cs1001', code: 'CS1001', name: 'Computational Thinking', grade: 'A', term: 'May 2026' },
];

export const courseById = (id: string) => COURSES.find((c) => c.id === id) ?? COURSES[0];

export type Lesson = {
  id: string;
  kind: 'video' | 'notes' | 'pyq' | 'ga';
  title: string;
  meta: string;
  done: boolean;
  progress?: number;
};

/** Contents of one week, generated from the topic name. */
export function weekLessons(course: Course, wk: number): Lesson[] {
  const topic = course.weeks[wk - 1];
  const done = wk < course.weeksDone;
  const current = wk === course.weeksDone;
  return [
    { id: `${course.id}-w${wk}-l1`, kind: 'video', title: `${topic}: concepts`, meta: '42 min', done: done || current, progress: current ? 100 : undefined },
    { id: `${course.id}-w${wk}-l2`, kind: 'video', title: `${topic}: worked examples`, meta: '36 min', done, progress: current ? 60 : undefined },
    { id: `${course.id}-w${wk}-n`, kind: 'notes', title: 'Short notes', meta: 'PDF · 2 pages', done },
    { id: `${course.id}-w${wk}-p`, kind: 'pyq', title: 'PYQ set, topic-wise', meta: '18 questions', done },
    { id: `${course.id}-w${wk}-g`, kind: 'ga', title: `Graded assignment, week ${wk}`, meta: current ? 'Due Sun, 11:59 PM' : done ? 'Submitted' : 'Opens later', done },
  ];
}

/* ---------- home ---------- */

export const HOURS = [
  { day: 'Sun', h: 2.5 },
  { day: 'Mon', h: 4.2 },
  { day: 'Tue', h: 3.1 },
  { day: 'Wed', h: 5.6 },
  { day: 'Thu', h: 3.8 },
  { day: 'Fri', h: 1.2 },
  { day: 'Sat', h: 4.6 },
];

// September 2026, "today" is the 3rd, Quiz 2 on the 15th.
export const CALENDAR = {
  year: 2026,
  month: 8,
  today: 3,
  live: [1, 3, 5, 8, 10, 12, 17, 19, 22, 24, 26, 29],
  due: [6, 13, 20, 27],
  quiz: [15],
};

export const COUNTDOWN = { value: 12, label: 'days to Quiz 2', sub: 'Tue, 15 Sep' };
export const LIVE_TODAY = { value: '02', label: 'live classes today' };

/* ---------- calendar events ---------- */

export type CalEvent = { day: number; time: string; title: string; course: string; kind: 'live' | 'due' | 'quiz' | 'doubt' };

export const EVENTS: CalEvent[] = [
  { day: 1, time: '8:30 PM', title: 'Week 6 live', course: 'Maths II', kind: 'live' },
  { day: 3, time: '7:00 PM', title: 'Doubt room: discrete RVs', course: 'Statistics II', kind: 'doubt' },
  { day: 3, time: '8:30 PM', title: 'Eigenvalues and diagonalisation', course: 'Maths II', kind: 'live' },
  { day: 3, time: '10:00 PM', title: 'Doubt room: joint densities', course: 'Statistics II', kind: 'doubt' },
  { day: 5, time: '7:00 PM', title: 'Week 6: recursion', course: 'Python', kind: 'live' },
  { day: 6, time: '6:00 PM', title: 'Group discussion drill', course: 'English II', kind: 'live' },
  { day: 6, time: '11:59 PM', title: 'GA week 6 due', course: 'All courses', kind: 'due' },
  { day: 8, time: '8:30 PM', title: 'Week 7: rank, basis, dimension', course: 'Maths II', kind: 'live' },
  { day: 10, time: '8:00 PM', title: 'Week 7: covariance and correlation', course: 'Statistics II', kind: 'live' },
  { day: 10, time: '9:45 PM', title: 'Doubt room: Quiz 2 doubts', course: 'Maths II', kind: 'doubt' },
  { day: 12, time: '7:00 PM', title: 'Quiz 2 revision marathon', course: 'Python', kind: 'live' },
  { day: 13, time: '11:59 PM', title: 'GA week 7 due', course: 'All courses', kind: 'due' },
  { day: 15, time: '9:00 AM', title: 'Quiz 2', course: 'All Foundation courses', kind: 'quiz' },
  { day: 17, time: '8:30 PM', title: 'Week 8 live', course: 'Maths II', kind: 'live' },
  { day: 19, time: '6:00 PM', title: 'Presentation practice', course: 'English II', kind: 'live' },
  { day: 20, time: '11:59 PM', title: 'GA week 8 due', course: 'All courses', kind: 'due' },
  { day: 22, time: '8:30 PM', title: 'Week 9 live', course: 'Maths II', kind: 'live' },
  { day: 24, time: '8:00 PM', title: 'Week 9 live', course: 'Statistics II', kind: 'live' },
  { day: 26, time: '7:00 PM', title: 'Week 9 live', course: 'Python', kind: 'live' },
  { day: 27, time: '11:59 PM', title: 'GA week 9 due', course: 'All courses', kind: 'due' },
  { day: 29, time: '8:30 PM', title: 'Week 10 live', course: 'Maths II', kind: 'live' },
];

/* ---------- live ---------- */

export const LIVE_NOW = {
  title: 'Eigenvalues and diagonalisation',
  course: 'Maths II',
  teacher: 'Aditya Rao',
  started: 'Started 12 min ago',
  watching: 214,
};

export const LIVE_UPCOMING = [
  { title: 'Doubt room: joint densities', course: 'Statistics II', teacher: 'Neha Shah', when: 'Today, 10:00 PM', tone: 'lime' as Tone },
  { title: 'Week 6: recursion', course: 'Python', teacher: 'Karthik M.', when: 'Sat, 7:00 PM', tone: 'ink' as Tone },
  { title: 'Group discussion drill', course: 'English II', teacher: 'Ritika Jain', when: 'Sun, 6:00 PM', tone: 'cobalt' as Tone },
  { title: 'Week 7: rank, basis, dimension', course: 'Maths II', teacher: 'Aditya Rao', when: 'Tue, 8:30 PM', tone: 'cobalt' as Tone },
];

export const RECORDINGS = [
  { title: 'Week 5: vector spaces', course: 'Maths II', length: '1h 32m', date: '29 Aug', views: '1.2K' },
  { title: 'Week 5: continuous RVs', course: 'Statistics II', length: '1h 18m', date: '28 Aug', views: '986' },
  { title: 'Week 5: functions', course: 'Python', length: '1h 41m', date: '27 Aug', views: '1.1K' },
  { title: 'Doubt room: Gaussian elimination', course: 'Maths II', length: '54m', date: '26 Aug', views: '640' },
  { title: 'Week 5: reading strategies', course: 'English II', length: '58m', date: '25 Aug', views: '512' },
  { title: 'Week 4: expectation drills', course: 'Statistics II', length: '1h 10m', date: '21 Aug', views: '1.4K' },
];

/* ---------- store ---------- */

export const STORE = [
  { id: 'q-re', level: 'Qualifier', tag: 'Reattempt batch', title: 'Qualifier Reattempt', subjects: 'Maths I, Stats I, CT, English I', starts: 'Starts 6 Sept', format: '4 weeks · Live', price: 1999, was: 3499, includes: ['Mock tests in the exam pattern', 'Daily doubt hour', 'Short notes for all 4 subjects'] },
  { id: 'f-full', level: 'Foundation', tag: 'Most enrolled', title: 'Foundation Full Term', subjects: 'Maths II, Stats II, Python, English II', starts: 'Starts 15 Sept', format: '12 weeks · Live + recorded', price: 2999, was: 5999, featured: true, owned: true, includes: ['Weekly live lectures', 'Quiz 1, Quiz 2 and end-term PYQs', 'Mentorship sessions'] },
  { id: 'f-ma2', level: 'Foundation', tag: 'Single subject', title: 'Maths II, Concept to PYQ', subjects: 'MA1002', starts: 'Starts 15 Sept', format: '12 weeks · Live + recorded', price: 999, includes: ['Linear algebra and calculus from zero', 'Topic-wise PYQ bank', 'Two doubt sessions a week'] },
  { id: 'd-ds', level: 'Diploma', tag: 'New', title: 'Diploma in Data Science', subjects: 'MLF, MLT, MLP, BDM, TDS', starts: 'Starts 15 Sept', format: '12 weeks · Live + recorded', price: 3499, was: 6499, includes: ['GA walkthroughs', 'Project and viva prep', 'Resume workshops'] },
  { id: 'd-prog', level: 'Diploma', tag: 'Programming', title: 'Diploma in Programming', subjects: 'DBMS, PDSA, MAD I, MAD II, Java', starts: 'Starts 15 Sept', format: '12 weeks · Live + recorded', price: 3499, was: 6499, includes: ['MAD I and II project reviews', 'OPPE practice sets', 'Code-along labs'] },
  { id: 'f-st2', level: 'Foundation', tag: 'Single subject', title: 'Statistics II, Full Course', subjects: 'ST1002', starts: 'Starts 15 Sept', format: '12 weeks · Live + recorded', price: 999, includes: ['Probability from basics', 'Topic-wise PYQ bank', 'Formula sheets'] },
] as const;

/* ---------- resources ---------- */

export const MATERIALS = [
  { title: 'Maths II formula sheet', category: 'Formula sheet', subject: 'Maths II', level: 'Foundation', size: '1.2 MB', pages: 4, free: true },
  { title: 'Stats II Quiz 1 PYQs, 2023–2026', category: 'PYQ', subject: 'Statistics II', level: 'Foundation', size: '3.4 MB', pages: 22, free: true },
  { title: 'Python OPPE practice set', category: 'Practice', subject: 'Python', level: 'Foundation', size: '860 KB', pages: 12, free: true },
  { title: 'Maths I short notes, all weeks', category: 'Notes', subject: 'Maths I', level: 'Qualifier', size: '5.1 MB', pages: 38, free: true },
  { title: 'CT pseudocode cheat sheet', category: 'Formula sheet', subject: 'Computational Thinking', level: 'Qualifier', size: '640 KB', pages: 3, free: true },
  { title: 'English I grammar handbook', category: 'Notes', subject: 'English I', level: 'Qualifier', size: '2.0 MB', pages: 26, free: true },
  { title: 'MLF end-term PYQs', category: 'PYQ', subject: 'MLF', level: 'Diploma', size: '4.6 MB', pages: 30, free: true },
  { title: 'DBMS SQL drill book', category: 'Practice', subject: 'DBMS', level: 'Diploma', size: '1.8 MB', pages: 20, free: true },
];

export const FREE_COURSES = [
  { title: 'Qualifier crash course', lessons: 24, hours: '9h', level: 'Qualifier' },
  { title: 'Python in 10 days', lessons: 30, hours: '12h', level: 'Foundation' },
  { title: 'How to plan your BS term', lessons: 6, hours: '1h', level: 'All levels' },
];

export const PURCHASED_NOTES = [
  { title: 'Maths II premium notes, Weeks 1–6', course: 'Maths II', pages: 64, updated: '1 Sep' },
  { title: 'Stats II premium notes, Weeks 1–6', course: 'Statistics II', pages: 58, updated: '31 Aug' },
];

/* ---------- community ---------- */

export const CHANNELS = [
  { id: 'general', name: 'General', unread: 0, members: 3439 },
  { id: 'ma1002', name: 'Maths II', unread: 12, members: 842 },
  { id: 'st1002', name: 'Statistics II', unread: 4, members: 790 },
  { id: 'cs1002', name: 'Python', unread: 0, members: 911 },
  { id: 'hs1002', name: 'English II', unread: 0, members: 604 },
];

export const MESSAGES = [
  { who: 'Aditya Rao', role: 'Instructor', at: '7:42 PM', text: 'Live at 8:30 tonight: eigenvalues and diagonalisation. Keep the Week 6 notes open, we will solve 4 PYQs at the end.', pinned: true },
  { who: 'Rahul Verma', at: '7:50 PM', text: 'Is the 2024 Quiz 2 question on diagonalisable matrices in the PYQ set?' },
  { who: 'Neha Shah', role: 'Mentor', at: '7:53 PM', text: 'Yes, Q14 in the Week 6 set. Check the second worked example first.' },
  { who: 'Ananya K.', at: '8:01 PM', text: 'For a 3×3 with a repeated eigenvalue, do we always need to check the geometric multiplicity?' },
  { who: 'Priya Patel', at: '8:04 PM', text: 'Yes. If geometric < algebraic multiplicity for any eigenvalue, it is not diagonalisable.', me: true },
  { who: 'Aditya Rao', role: 'Instructor', at: '8:06 PM', text: 'Exactly right. We will do one of these live tonight.' },
];

/* ---------- announcements ---------- */

export const ANNOUNCEMENTS = [
  { title: 'Quiz 2 revision schedule is out', body: 'Two revision lives per subject in the week before Quiz 2 on 15 Sep. Recordings will be up the same night.', course: 'All Foundation courses', date: '3 Sep', important: true, cta: 'See calendar', href: '/v2/calendar' },
  { title: 'Week 6 short notes uploaded', body: 'Maths II and Statistics II Week 6 notes are in your course pages. Python notes follow on Friday.', course: 'Foundation', date: '2 Sep' },
  { title: 'New: Diploma in Data Science batch', body: 'Live batch for MLF, MLT, MLP, BDM and TDS starts 15 Sept. Early-bird price till 10 Sept.', course: 'Store', date: '1 Sep', cta: 'View course', href: '/v2/store' },
  { title: 'Resume and LinkedIn workshop', body: 'Saturday 11 AM with our placement mentors. Free for all enrolled students.', course: 'Careers', date: '29 Aug' },
  { title: 'App update 3.4', body: 'Offline downloads for recordings and faster PDF loading on Android.', course: 'App', date: '26 Aug' },
];

/* ---------- jobs ---------- */

export const JOBS = [
  { title: 'Data Analyst Intern', company: 'Northwind Analytics', type: 'Internship', mode: 'Remote', pay: '₹15K/month', tags: ['SQL', 'Python', 'Excel'], posted: '2d ago', closes: 'Closes 12 Sep', level: 'Foundation+' },
  { title: 'Python Developer Intern', company: 'Kestrel Labs', type: 'Internship', mode: 'Bengaluru · Hybrid', pay: '₹25K/month', tags: ['Python', 'Flask', 'Git'], posted: '4d ago', closes: 'Closes 15 Sep', level: 'Foundation+', applied: true },
  { title: 'ML Research Assistant', company: 'Acorn AI', type: 'Part-time', mode: 'Remote', pay: '₹30K/month', tags: ['PyTorch', 'Statistics'], posted: '1w ago', closes: 'Closes 20 Sep', level: 'Diploma' },
  { title: 'Business Analyst', company: 'Brightline Retail', type: 'Full-time', mode: 'Chennai', pay: '₹6–8 LPA', tags: ['BDM', 'SQL', 'Power BI'], posted: '1w ago', closes: 'Closes 25 Sep', level: 'Diploma' },
  { title: 'Teaching Assistant, Maths', company: 'Gen-Z IITian', type: 'Part-time', mode: 'Remote', pay: '₹12K/month', tags: ['Maths I', 'Maths II'], posted: '2w ago', closes: 'Closes 30 Sep', level: 'Foundation+' },
];

/* ---------- support ---------- */

export const TICKETS = [
  { no: 1042, title: 'Python Week 6 recording not loading', type: 'Technical', status: 'In progress', updated: '2h ago', tone: 'cobalt' as const },
  { no: 1031, title: 'Duplicate payment for Maths II', type: 'Payment', status: 'Resolved', updated: '28 Aug', tone: 'lime' as const },
  { no: 1007, title: 'Add me to the Stats II WhatsApp group', type: 'Course access', status: 'Closed', updated: '19 Aug', tone: 'plain' as const },
];

export const FAQS = [
  { q: 'How do I join a live class?', a: 'Open Live, then tap Join on the session. Links open 10 minutes before the start time.' },
  { q: 'Where are the recordings?', a: 'Every live class is added to its course page and to Live > Recordings the same night.' },
  { q: 'Can I download lectures?', a: 'Yes, in the Android app. Open a lecture and tap the download icon to watch it offline.' },
  { q: 'How do refunds work?', a: 'Raise a Payment ticket within 7 days of purchase. Refunds follow the published refund policy.' },
];

/* ---------- transactions ---------- */

export const ORDERS = [
  { id: 'GZ-24816', item: 'Foundation Full Term (Sept 2026)', amount: 2999, date: '18 Aug 2026', method: 'UPI', status: 'Paid' },
  { id: 'GZ-24711', item: 'Maths II premium notes', amount: 199, date: '12 Aug 2026', method: 'UPI', status: 'Paid' },
  { id: 'GZ-24706', item: 'Maths II premium notes', amount: 199, date: '12 Aug 2026', method: 'Card', status: 'Refunded' },
  { id: 'GZ-23190', item: 'Qualifier Reattempt (May 2026)', amount: 1999, date: '2 Apr 2026', method: 'UPI', status: 'Paid' },
  { id: 'GZ-23188', item: 'Qualifier Reattempt (May 2026)', amount: 1999, date: '2 Apr 2026', method: 'UPI', status: 'Failed' },
];

/* ---------- notifications ---------- */

export const NOTIFICATIONS = [
  { cat: 'live', title: 'Maths II is live now', body: 'Eigenvalues and diagonalisation', at: '12m' },
  { cat: 'announcements', title: 'Quiz 2 revision schedule is out', body: 'Two revision lives per subject', at: '1h' },
  { cat: 'community', title: 'Neha Shah replied to you', body: '“Yes, Q14 in the Week 6 set…”', at: '2h' },
  { cat: 'support', title: 'Ticket #1042 updated', body: 'We are checking the recording', at: '2h' },
  { cat: 'purchases', title: 'Payment received', body: 'Foundation Full Term, ₹2,999', at: '18 Aug' },
];

export const BADGES = [
  { label: 'Early bird', desc: 'Joined in the first week' },
  { label: '9-day streak', desc: 'Studied 9 days in a row' },
  { label: 'PYQ hunter', desc: '200 PYQs solved' },
  { label: 'Helper', desc: '25 answers in Community' },
];

/* ---------- live page v2 ---------- */

export const COURSE_TONE: Record<string, Tone> = {
  'Maths II': 'cobalt',
  'Statistics II': 'lime',
  Python: 'ink',
  'English II': 'cobalt',
};

// Segments of the class that is live right now.
export const LIVE_AGENDA = [
  { label: 'Recap of Week 5', state: 'done' as const },
  { label: 'Eigenvalues from det(A − λI)', state: 'now' as const },
  { label: 'Diagonalisation, step by step', state: 'next' as const },
  { label: '4 PYQs from Quiz 2, 2024', state: 'next' as const },
];

export const LIVE_CLOCK = { elapsed: 12, total: 90 };

export const ATTENDANCE = {
  attended: 9,
  held: 11,
  // Per week of the term: a = attended, m = missed, n = not held yet
  weeks: ['a', 'a', 'a', 'm', 'a', 'a', 'n', 'n', 'n', 'n', 'n', 'n'] as ('a' | 'm' | 'n')[],
  streak: 2,
};

export type LiveSlot = {
  time: string;
  mins: number;
  title: string;
  course: string;
  teacher: string;
  kind: 'live' | 'doubt';
  status?: 'now' | 'done';
};

export const SCHEDULE: { week: 'This week' | 'Next week'; days: { label: string; date: string; slots: LiveSlot[] }[] }[] = [
  {
    week: 'This week',
    days: [
      {
        label: 'Today',
        date: 'Thu, 3 Sep',
        slots: [
          { time: '7:00 PM', mins: 45, title: 'Doubt room: discrete RVs', course: 'Statistics II', teacher: 'Neha Shah', kind: 'doubt', status: 'done' },
          { time: '8:30 PM', mins: 90, title: 'Eigenvalues and diagonalisation', course: 'Maths II', teacher: 'Aditya Rao', kind: 'live', status: 'now' },
          { time: '10:00 PM', mins: 45, title: 'Doubt room: joint densities', course: 'Statistics II', teacher: 'Neha Shah', kind: 'doubt' },
        ],
      },
      {
        label: 'Saturday',
        date: 'Sat, 5 Sep',
        slots: [{ time: '7:00 PM', mins: 90, title: 'Week 6: recursion', course: 'Python', teacher: 'Karthik M.', kind: 'live' }],
      },
      {
        label: 'Sunday',
        date: 'Sun, 6 Sep',
        slots: [{ time: '6:00 PM', mins: 60, title: 'Group discussion drill', course: 'English II', teacher: 'Ritika Jain', kind: 'live' }],
      },
    ],
  },
  {
    week: 'Next week',
    days: [
      {
        label: 'Tuesday',
        date: 'Tue, 8 Sep',
        slots: [{ time: '8:30 PM', mins: 90, title: 'Week 7: rank, basis, dimension', course: 'Maths II', teacher: 'Aditya Rao', kind: 'live' }],
      },
      {
        label: 'Thursday',
        date: 'Thu, 10 Sep',
        slots: [
          { time: '8:00 PM', mins: 90, title: 'Week 7: covariance and correlation', course: 'Statistics II', teacher: 'Neha Shah', kind: 'live' },
          { time: '9:45 PM', mins: 45, title: 'Doubt room: Quiz 2 doubts', course: 'Maths II', teacher: 'Aditya Rao', kind: 'doubt' },
        ],
      },
      {
        label: 'Saturday',
        date: 'Sat, 12 Sep',
        slots: [{ time: '7:00 PM', mins: 120, title: 'Quiz 2 revision marathon', course: 'Python', teacher: 'Karthik M.', kind: 'live' }],
      },
    ],
  },
];

export const RECORDINGS_V2 = [
  { title: 'Vector spaces and subspaces', week: 5, course: 'Maths II', length: '1h 32m', date: '29 Aug', watched: 100 },
  { title: 'Continuous random variables', week: 5, course: 'Statistics II', length: '1h 18m', date: '28 Aug', watched: 40 },
  { title: 'Functions and scope', week: 5, course: 'Python', length: '1h 41m', date: '27 Aug', watched: 0 },
  { title: 'Doubt room: Gaussian elimination', week: 5, course: 'Maths II', length: '54m', date: '26 Aug', watched: 0 },
  { title: 'Reading strategies', week: 5, course: 'English II', length: '58m', date: '25 Aug', watched: 100 },
  { title: 'Expectation drills', week: 4, course: 'Statistics II', length: '1h 10m', date: '21 Aug', watched: 100 },
];
