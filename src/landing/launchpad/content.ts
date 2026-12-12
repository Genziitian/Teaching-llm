// Launchpad by GenZ IITian: copy for the three program pages (Research, Jobs, Patents).
// All copy follows the brief: mentorship, never placements. Never write "guaranteed".
// Programs are outcome-based: you move through milestones at your pace, not on a fixed number of weeks.

export type LpKey = 'research' | 'jobs' | 'patents';
export type Accent = 'cobalt' | 'coral' | 'lime';

export interface LpCard { title: string; body: string }
export interface LpRoadmapRow { title: string; phase: string; out: string }
export interface LpPrice {
  name: string;
  price: string;
  priceNote?: string;
  forWho: string;
  features: string[];
  featured?: boolean;
  plan: string;
  button: string;
}
export type MascotKey = 'gz' | 'topper' | 'doodle' | 'spark';
export type TitlePart = string | { hl: string } | { m: MascotKey };
export interface LpStat { value: string; label: string }

export interface LpPage {
  key: LpKey;
  accent: Accent;
  tab: string;
  metaTitle: string;
  metaDescription: string;
  cta: string;
  defaultPlan: string;
  plans: string[];
  tracks: string[];
  whyLabel: string;
  hero: {
    kicker: string;
    title: TitlePart[];
    stats: LpStat[];
    sub: string;
    second: { label: string; action: 'quiz' | 'apply'; plan?: string };
  };
  strip?: { label: string; items: string[] };
  problem?: { kicker: string; title: string; body: string };
  outcomes: { kicker: string; title: string; sub?: string; items: LpCard[] };
  roadmap?: { title: string; sub: string; rows: LpRoadmapRow[]; tracks: string[] };
  steps?: { title: string; sub: string; items: LpCard[] };
  who?: { title: string; body: string; chips: string[] };
  myths?: { myth: string; fact: string }[];
  feed?: boolean;
  proofs?: ProofKey[];
  testimonialTopic?: 'research' | 'jobs';
  pricing: { title: string; sub: string; cards: LpPrice[]; footnote: string; addons?: string };
  faq: { q: string; a: string }[];
  final: { title: string; body: string; button: string };
}

export const MENTOR = {
  name: 'Naman Jha',
  initials: 'NJ',
  role: 'Lead mentor · IIT Madras BS (Data Science)',
  places: ['UIUC', 'University of Cambridge', 'NIT Trichy', 'IIT Mandi'],
  areas: ['Code LLMs', 'AI coding agents', 'RAG', 'Explainable AI'],
  bio:
    'Naman is an IIT Madras BS student who has done research with UIUC, the University of Cambridge, NIT Trichy and IIT Mandi. He works on code LLMs, AI coding agents, RAG and explainable AI, and co-founded OBLIQ. He started out as an online degree student too. Now he mentors students to do the same, with honest feedback and no shortcuts.',
  stats: [
    { big: '5/5', small: 'from 23 ratings' },
    { big: '92', small: 'sessions booked' },
    { big: '24', small: 'testimonials' },
    { big: 'Top 1%', small: 'mentor on Topmate' },
  ],
};

export const WHATSAPP_NUMBER = '917970495447';

const research: LpPage = {
  key: 'research',
  accent: 'cobalt',
  tab: 'Research',
  metaTitle: 'Research Internship Mentorship | Launchpad by GenZ IITian',
  metaDescription:
    'An outcome-based mentorship program for IITM BS and engineering students: read papers, build a research project and approach professors at US, UK and Indian institutes the right way.',
  cta: 'Apply to the program',
  defaultPlan: 'Research Mentorship Program',
  plans: ['Starter: masterclass + professor databases', 'Research Mentorship Program', 'Research Mentorship Premium', 'Research + Patent bundle', 'Not sure yet, help me choose'],
  tracks: ['AI/ML', 'Data Science', 'Electronics/Embedded'],
  whyLabel: 'Why research? (one line)',
  hero: {
    kicker: 'Research Mentorship Program · outcome-based',
    title: ['From online degree ', { m: 'gz' }, ' to ', { hl: 'research lab' }, ' abroad ', { m: 'doodle' }],
    stats: [
      { value: '30–40+', label: 'mentees at US universities' },
      { value: '5/5', label: 'from 23 mentee ratings' },
      { value: '24', label: 'written testimonials' },
      { value: 'Top 1%', label: 'mentor on Topmate' },
    ],
    sub: "An outcome-based mentorship program for IITM BS and engineering students. No fixed calendar: you move on when each milestone is done. You'll read papers, build a real research project and learn to approach professors at US, UK and Indian institutes the right way.",
    second: { label: 'Check your research readiness', action: 'quiz' },
  },
  proofs: ['shaswati', 'amrit', 'shree'],
  testimonialTopic: 'research',
  strip: { label: 'Our lead mentor has researched at', items: ['UIUC', 'University of Cambridge', 'NIT Trichy', 'IIT Mandi'] },
  problem: {
    kicker: 'The problem',
    title: "Talent isn't the problem. Access is.",
    body:
      "Online degree students rarely get campus labs, seniors to ask or a placement cell. So you send 50 cold emails, hear nothing back and start to wonder if research is only for campus kids. It isn't. You need a project worth talking about, the right professors to approach and someone to check your work before you hit send.",
  },
  outcomes: {
    kicker: 'What you walk away with',
    title: 'You leave with proof, not just a certificate.',
    items: [
      { title: 'A real research project', body: 'A GitHub repo and technical report you can put in front of any professor.' },
      { title: 'A professor shortlist that fits you', body: '50–100 researchers matched to your interests, from our databases.' },
      { title: 'Emails that get replies', body: 'Every outreach email reviewed by a mentor before it goes out.' },
      { title: 'Interview-ready', body: 'Mock research interviews so you can talk about your work with confidence.' },
    ],
  },
  roadmap: {
    title: 'Four milestones. Your pace.',
    sub: 'No fixed number of weeks. You move to the next milestone when a mentor signs off the current one.',
    rows: [
      { title: 'Research foundations', phase: 'Reading papers, literature review, methods', out: '3 paper summaries' },
      { title: 'Your research project', phase: 'Guided mini research project in a small team', out: 'Repo + report or preprint' },
      { title: 'Professor outreach', phase: 'Professor shortlist, cold emails, CV, statement of purpose', out: '50–100 tracked emails' },
      { title: 'Interviews & offers', phase: 'Interviews, offers, support during the internship', out: 'Offer conversations' },
    ],
    tracks: ['AI/ML', 'Data Science', 'Electronics/Embedded'],
  },
  pricing: {
    title: 'Pick how much help you want.',
    sub: 'Start small, or go all in. EMI is available on the program.',
    cards: [
      {
        name: 'Starter',
        price: '₹799',
        forWho: 'Students exploring on their own',
        features: ['Live masterclass: How to get a research internship', 'Foreign university professor database (1,955 faculty)', 'IIT faculty directory (1,300+ professors)'],
        plan: 'Starter: masterclass + professor databases',
        button: 'Get the Starter pack',
      },
      {
        name: 'Research Mentorship Program',
        price: '₹15,000–25,000',
        priceNote: 'EMI available',
        forWho: 'Students ready to commit 8–10 hours a week',
        features: ['Mentored milestone by milestone, at your pace', 'Paper reading + guided mini-project', 'Preprint or technical report', 'Mentor-reviewed professor outreach', 'Mock research interviews'],
        featured: true,
        plan: 'Research Mentorship Program',
        button: 'Apply to the program',
      },
      {
        name: 'Premium',
        price: '₹35,000–45,000',
        forWho: 'Students targeting top labs abroad',
        features: ['Everything in the program', 'Weekly 1:1 with a mentor', 'Priority review of every outreach email', 'Support during the internship'],
        plan: 'Research Mentorship Premium',
        button: 'Apply for Premium',
      },
    ],
    footnote: 'Complete every milestone and still no offer? Your mentorship continues free for another round of outreach.',
  },
  faq: [
    { q: 'Is this a guaranteed internship?', a: 'No. Professors choose on merit. We make sure your work, profile and outreach are strong enough to earn it.' },
    { q: 'Do I need research experience?', a: 'No. You need basic Python and 8–10 hours a week.' },
    { q: "I'm in the IITM BS Foundation level. Can I join?", a: "Yes, with the AI/ML or Data Science track. We'll set your target labs to match." },
    { q: 'Are the internships paid?', a: "Some are, many aren't. The real value is the recommendation letter, the publication and the profile for MS or PhD." },
    { q: "What if I can't attend a live session?", a: 'Every session is recorded in your dashboard.' },
  ],
  final: {
    title: 'Small batches, on purpose.',
    body: "Limited seats, so every email you send gets a mentor's eyes. You finish when you reach the outcome, not when a calendar runs out.",
    button: 'Apply now. It takes 5 minutes.',
  },
};

const jobs: LpPage = {
  key: 'jobs',
  accent: 'coral',
  tab: 'Jobs & Internships',
  metaTitle: 'Job & Internship Accelerator | Launchpad by GenZ IITian',
  metaDescription:
    'An outcome-based accelerator for online degree students: build 2 portfolio projects, fix your resume, LinkedIn and GitHub, practise real interviews and apply with a plan.',
  cta: 'Join the Accelerator',
  defaultPlan: 'Job & Internship Accelerator',
  plans: ['Resume review (₹299)', 'LinkedIn + GitHub makeover (₹799)', 'Job & Internship Accelerator', '1:1 Personal Mentor (₹4,999)', 'Mock interview (₹499)', 'Open Source & GSoC Track (₹4,999)', 'Weekly opportunity alerts (free)'],
  tracks: ['Data Science/Analytics', 'Software/AI Engineering', 'Product/Business Analyst'],
  whyLabel: 'What role are you aiming for? (one line)',
  hero: {
    kicker: 'Job & Internship Accelerator · outcome-based',
    title: ['No placement cell? ', { m: 'topper' }, ' ', { hl: 'Build your own.' }, ' ', { m: 'spark' }],
    stats: [
      { value: '92', label: 'mentoring sessions booked' },
      { value: '5/5', label: 'from 23 ratings' },
      { value: '2 YC', label: 'interviews for one mentee' },
      { value: 'Weekly', label: 'opportunity feed' },
    ],
    sub: 'An outcome-based accelerator. Build 2 portfolio projects, fix your resume, LinkedIn and GitHub, practise real interviews and apply with a plan, not a prayer.',
    second: { label: 'Get a resume review for ₹299', action: 'apply', plan: 'Resume review (₹299)' },
  },
  problem: {
    kicker: 'The problem',
    title: "Applying to 200 jobs isn't a strategy.",
    body:
      "Without campus drives, most students mass-apply on LinkedIn and hear nothing. The gap is rarely skill. It's proof. Recruiters skim a resume and a GitHub in seconds. We help you make those seconds count.",
  },
  outcomes: {
    kicker: "What you'll build",
    title: 'Proof a recruiter can see in seconds.',
    items: [
      { title: '2 portfolio projects', body: 'Projects that solve real problems, reviewed by a mentor.' },
      { title: 'A resume that works', body: 'One that passes filters and reads well to humans.' },
      { title: 'LinkedIn + GitHub', body: 'Profiles that recruiters can scan in seconds.' },
      { title: 'Interview confidence', body: 'At least 3 mock interviews with written feedback.' },
      { title: 'A weekly plan', body: 'Applications planned from our curated internship and job feed.' },
    ],
  },
  roadmap: {
    title: 'Four milestones to job-ready.',
    sub: 'One focus at a time. A mentor reviews every output before you move on, however long it takes.',
    rows: [
      { title: 'Career roadmap', phase: 'Role, domain and target companies', out: 'Personal plan' },
      { title: 'Portfolio projects', phase: 'Two portfolio projects with mentor reviews', out: '2 deployed projects' },
      { title: 'Profile makeover', phase: 'Resume, LinkedIn and GitHub', out: 'Profile ready to apply' },
      { title: 'Apply & interview', phase: 'Applications, referral outreach, mock interviews', out: '3+ mocks, weekly applications' },
    ],
    tracks: ['Data Science/Analytics', 'Software/AI Engineering', 'Product/Business Analyst'],
  },
  feed: true,
  proofs: ['shree', 'shaswati', 'amrit'],
  testimonialTopic: 'jobs',
  pricing: {
    title: 'Fix one thing, or fix everything.',
    sub: 'Quick fixes to start. The Accelerator when you are ready to commit 6–8 hours a week.',
    cards: [
      {
        name: 'Quick fix',
        price: '₹299–799',
        forWho: 'One thing holding you back',
        features: ['Resume review (₹299)', 'or LinkedIn + GitHub makeover (₹799)', 'Done 1:1 with a mentor'],
        plan: 'Resume review (₹299)',
        button: 'Book a quick fix',
      },
      {
        name: 'Job & Internship Accelerator',
        price: '₹7,999–12,999',
        forWho: 'Every milestone, until you are job-ready',
        features: ['Mentored milestone by milestone', '2 deployed portfolio projects', 'Resume, LinkedIn and GitHub makeover', '3+ mock interviews with written feedback', 'Off-campus application plan', 'Referral outreach prep'],
        featured: true,
        plan: 'Job & Internship Accelerator',
        button: 'Join the Accelerator',
      },
      {
        name: '1:1 Personal Mentor',
        price: '₹4,999',
        forWho: 'You want one mentor, your pace',
        features: ['400 minutes of mentoring', 'Use them at your own pace', 'Projects, resume, interviews: your call'],
        plan: '1:1 Personal Mentor (₹4,999)',
        button: 'Get a personal mentor',
      },
    ],
    footnote: 'We teach you to earn interviews and referrals. Outcomes depend on your work and the market, so we never promise a job.',
    addons: 'Add-ons: Mock interview ₹499 · Open Source & GSoC Track ₹4,999',
  },
  faq: [
    { q: 'Do you give referrals?', a: 'We teach you to earn referrals. Where our network has a fit, we may intro you, but we never promise one.' },
    { q: 'Is this only for IITM BS students?', a: 'No. Any college student or recent graduate can join.' },
    { q: 'How much time do I need?', a: '6–8 hours a week.' },
    { q: 'Is this a guaranteed job?', a: 'No. Hiring is on merit. We make sure your projects, profile and interviews are strong enough to compete.' },
  ],
  final: {
    title: 'Your next project can be the reason your resume gets a callback.',
    body: 'Small batches, real reviews, and a mentor with you until you reach the outcome.',
    button: 'Join the Accelerator',
  },
};

const patents: LpPage = {
  key: 'patents',
  accent: 'lime',
  tab: 'Patents',
  metaTitle: 'Patent Mentorship for Students | Launchpad by GenZ IITian',
  metaDescription:
    'We mentor students from first idea to provisional patent filing in India, with a registered patent agent handling the legal filing.',
  cta: 'Check if your idea is patentable',
  defaultPlan: 'Patentability Check (₹999)',
  plans: ['Patentability Check (₹999)', 'Patent Mentorship Program', 'Research + Patent bundle', 'Free guide: Is my idea patentable?'],
  tracks: ['AI/ML', 'Software systems', 'IoT', 'Electronics', 'Applied engineering', 'Other'],
  whyLabel: 'Your idea in one line (no secrets needed yet)',
  hero: {
    kicker: 'Patent Mentorship · India',
    title: ['Your project ', { m: 'spark' }, ' might be an ', { hl: 'invention.' }, " Let's find out ", { m: 'doodle' }],
    stats: [
      { value: '₹999', label: 'to check one idea' },
      { value: 'NDA', label: 'before every call' },
      { value: '1 agent', label: 'registered, files for you' },
      { value: '0', label: 'hidden government fees' },
    ],
    sub: 'We mentor students from first idea to provisional patent filing in India, with a registered patent agent handling the legal filing.',
    second: { label: 'Get the free guide', action: 'apply', plan: 'Free guide: Is my idea patentable?' },
  },
  outcomes: {
    kicker: 'Why a patent',
    title: 'One filing, three doors open.',
    items: [
      { title: 'Stand out in applications', body: 'A filed patent shows original work in MS, PhD and job applications.' },
      { title: 'Protect your idea', body: 'A provisional filing sets your priority date while you keep building.' },
      { title: 'Start your startup right', body: 'Investors look for protected technology.' },
    ],
  },
  who: {
    title: 'Built something original?',
    body:
      "For students with a project, hackathon build, research result or product idea. It's also for anyone wondering “Has someone already done this?”",
    chips: ['AI/ML', 'Software systems', 'IoT', 'Electronics', 'Applied engineering', 'Hackathon builds', 'Research results'],
  },
  steps: {
    title: 'From idea to filed, in five steps.',
    sub: 'You stay the inventor. We mentor; a registered patent agent does the legal filing.',
    items: [
      { title: 'Patentability Check', body: 'A 45-minute call. You get a written note on novelty, prior art and whether to proceed.' },
      { title: 'Prior-art search', body: 'We search patent databases and papers together and sharpen what is truly new.' },
      { title: 'Invention disclosure', body: 'You write up the invention with mentor guidance: problem, solution, diagrams, claims ideas.' },
      { title: 'Drafting & filing', body: 'Our partner patent agent drafts and files the provisional application.' },
      { title: 'Next 12 months', body: 'Guidance on the prototype, publishing safely and filing the complete specification.' },
    ],
  },
  myths: [
    { myth: "Students can't file patents", fact: 'Individuals and students can file in India.' },
    { myth: 'You need a finished product', fact: 'A provisional application can be filed at the idea-plus-method stage.' },
    { myth: 'Software can never be patented', fact: 'Software tied to a technical effect or hardware may be patentable. We check case by case.' },
    { myth: 'Publishing first is fine', fact: 'Public disclosure before filing can destroy novelty. Talk to us before you publish.' },
  ],
  pricing: {
    title: 'Start with one idea and one call.',
    sub: 'Our fee and government fees are always shown separately.',
    cards: [
      {
        name: 'Patentability Check',
        price: '₹999',
        forWho: 'One idea, an honest answer',
        features: ['45-minute call', 'Written note: novelty, prior art, next step', 'NDA before we talk'],
        plan: 'Patentability Check (₹999)',
        button: 'Book a Patentability Check',
      },
      {
        name: 'Patent Mentorship Program',
        price: '₹9,999–19,999',
        priceNote: '+ government fees',
        forWho: 'Idea to provisional filing',
        features: ['Idea screening + prior-art search', 'Invention disclosure with a mentor', 'Drafting by a registered patent agent', 'Provisional filing in India', '12 months of next-step guidance'],
        featured: true,
        plan: 'Patent Mentorship Program',
        button: 'Start with a check',
      },
      {
        name: 'Research + Patent',
        price: 'Program + ₹4,999',
        forWho: 'Research program students',
        features: ['Research Mentorship Program', 'Patent screen of your research project', 'Filing path if it qualifies'],
        plan: 'Research + Patent bundle',
        button: 'Ask about the bundle',
      },
    ],
    footnote:
      'Government fees are paid to the Indian Patent Office and are shown at checkout. Drafting and filing are done by our partner registered patent agent.',
  },
  faq: [
    { q: 'Will my patent be granted?', a: 'Grant depends on examination by the Patent Office. We help you file the strongest application we can, but nobody can promise a grant.' },
    { q: 'Is my idea safe with you?', a: 'Every mentor signs an NDA before any discussion.' },
    { q: 'How long does it take?', a: 'A provisional application can typically be ready within a few weeks of the disclosure being complete.' },
    { q: 'Who actually files the application?', a: 'In India, only a registered patent agent can draft and file for someone else. Our partner patent agent does that part; we mentor you through everything around it.' },
  ],
  final: {
    title: 'Before you post it on LinkedIn, check if you should patent it.',
    body: 'A 45-minute call and a written note. Under an NDA.',
    button: 'Book a Patentability Check',
  },
};

export const LAUNCHPAD: Record<LpKey, LpPage> = { research, jobs, patents };
export const LP_ORDER: LpKey[] = ['research', 'jobs', 'patents'];

/** Research readiness quiz: 5 questions, 0–2 points each. */
export const QUIZ = [
  { q: 'How comfortable are you with Python?', options: ['Not yet', 'I can write small scripts', 'I have built projects'] },
  { q: 'How many hours a week can you give?', options: ['Under 4', '4–8', '8–10 or more'] },
  { q: 'Have you read a research paper end to end?', options: ['Never', 'Tried, got lost', 'Yes, a few'] },
  { q: 'Do you have a project you can show?', options: ['No', 'A course project', 'A repo I am proud of'] },
  { q: 'Have you emailed a professor before?', options: ['No', 'Yes, no reply', 'Yes, got a reply'] },
];

/* ------------------------------------------------------------------ proof: mentee messages
   Recreated from WhatsApp chats as cards. Personal details (emails, full names) are left out.
   Get each mentee's written OK before launch. Never add a chat where the person asked not to be shared. */
export type ProofKey = 'shaswati' | 'amrit' | 'shree';
export interface Proof {
  name: string;
  initials: string;
  outcome: string;
  attachment?: { kind: 'email' | 'link'; title: string; body: string; from: string };
  messages: string[];
  reply?: string;
}
export const PROOFS: Record<ProofKey, Proof> = {
  shaswati: {
    name: 'Shaswati',
    initials: 'S',
    outcome: 'Research internship · IIT Bombay CSE',
    attachment: {
      kind: 'email',
      from: 'IIT Bombay · CSE',
      title: 'Provisional selection for internship',
      body: 'Congratulations! We are pleased to inform you that you have been provisionally selected for the Internship at IIT Bombay CSE.',
    },
    messages: ['Thank you for your guidance ☺️'],
    reply: "That's wonderful news, Shaswati! Congratulations! You deserve this.",
  },
  amrit: {
    name: 'Amrit',
    initials: 'A',
    outcome: 'Professor outreach · 3 replies',
    messages: ["Hi! i got three replies, one said he is not interested, one asked me to mail before summer and one said don't mass email, yeah it really works!"],
  },
  shree: {
    name: 'Shree',
    initials: 'SC',
    outcome: 'Interviews · 2 YC companies',
    attachment: {
      kind: 'link',
      from: 'Shared by the mentor',
      title: 'Internship opportunity · CSR · Paytm',
      body: 'Noida · work from office · 6 months',
    },
    messages: ['Good news', 'I got interview from two YC companies'],
  },
};

/* ------------------------------------------------------------------ Topmate testimonials (public reviews) */
export const RATING = { score: '5.0', ratings: 23, testimonials: 24, tags: [{ t: 'Helpful', n: 12 }, { t: 'Insightful', n: 7 }, { t: 'Friendly', n: 7 }] };

export interface Testimonial { quote: string; name: string; meta?: string; date?: string; topics: ('research' | 'jobs')[] }
export const TESTIMONIALS: Testimonial[] = [
  { name: 'Amrit Gopinath', date: '24 Nov 2026', topics: ['research'], quote: 'The session was very useful and actionable for me. Naman bro 100% knows what he is doing and extremely successful at it as well, mainly about different research opportunities with a handful abroad. He is also very chill and approachable to talk to as well, had a productive and fun 2 hours!' },
  { name: 'Shubham Singh', date: '1 Sep 2026', topics: ['research', 'jobs'], quote: 'Naman was really helpful and genuinely took the time to understand my goals and current situation. He gave me a clear and practical roadmap for building my skills and pursuing research opportunities. The guidance was specific, actionable, and gave me much more clarity about what I should focus on going forward.' },
  { name: 'Kiran Choudhary', date: '15 Sep 2026', topics: ['research'], quote: 'It was a great session, he explained how to approach professors, how to email them and how to efficiently use AI when searching professors.' },
  { name: 'Sundaram Dubey', date: '5 Sep 2026', topics: ['jobs', 'research'], quote: 'Naman bhaiya inspires me so much and one day I hope to be his rival. He knows what he does and he is the BEST at it. Helped me with improving one of my projects and pointed out things that need to be fixed, worth the time and money!' },
  { name: 'Karan Patel', meta: '2nd Year CSE', topics: ['jobs'], quote: 'I was confused between DSA and Data Science. Naman explained both paths clearly and helped me understand what suits my goals better.' },
  { name: 'Bhargavi', date: '31 Aug 2026', topics: ['research', 'jobs'], quote: 'The 1:1 session was really helpful and gave me a better angle of focus. I was able to discuss my current challenges, and the conversation felt very comfortable and practical. I especially appreciate getting actionable advice rather than just general suggestions.' },
  { name: 'Avani Avinash Sadawarte', date: '6 Sep 2026', topics: ['research'], quote: 'It was a very insightful discussion, Naman surely leaves no doubt unsolved giving his own experience & roadmap.' },
  { name: 'Aditi Verma', meta: '1st Year Student', topics: ['jobs', 'research'], quote: 'Had a great mentorship session with Naman. He broke down complex topics into simple explanations and suggested useful projects to build practical skills.' },
  { name: 'Sneha Kulkarni', meta: '1st Year Engineering', topics: ['jobs'], quote: 'Naman gave me a structured roadmap for learning Python and building projects. His advice was very practical for beginners.' },
  { name: 'Ganesh Koli', date: '23 Aug 2026', topics: ['jobs', 'research'], quote: 'Frankly speaking loved to talk with Naman bro and had a good time, and got a clear roadmap for going ahead.' },
  { name: 'Mentee', meta: 'Topmate review', date: '3 Oct 2026', topics: ['research'], quote: 'Really insightful session. Naman shared practical, honest advice that gave me much more clarity on building my research journey.' },
  { name: 'Mentee', meta: 'Topmate review', date: '6 Sep 2026', topics: ['jobs'], quote: 'It was an insightful session, I got a review on my resume and planning. I was satisfied with the session, I recommend him.' },
];
