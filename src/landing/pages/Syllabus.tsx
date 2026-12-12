'use client';

import { useMemo, useState, type CSSProperties } from 'react';
import { ArrowRight, ChevronDown, Search, X } from 'lucide-react';
import { Link } from '@/landing/shims/router';
import { Mascot, MascotSprite } from '@/landing/home-v3/Mascots';
import { Frame, useReveal } from '@/landing/home-v3/HomeV3';
import s from '@/landing/home-v3/home-v3.module.css';
import y from './syllabus.module.css';

/* IIT Madras BS syllabus, in the home page style. Data below is unchanged; only the layout is new. */

type TopicSubject = { subject: string; topics: string[] };
type GroupSubject = { subject: string; groups: { name: string; topics: string[] }[] };
type WeekSubject = { subject: string; weeks: { week: number | string; topic: string }[] };
type AnySubject = TopicSubject | GroupSubject | WeekSubject;

type Program = 'Data Science' | 'Electronics';
type Level = 'Reattempt' | 'Foundation' | 'Diploma' | 'Degree';

const REATTEMPT_SYLLABUS: TopicSubject[] = [
  {
    subject: "Mathematics for Data Science I",
    topics: ["Set Theory", "Coordinate Geometry", "Quadratic Functions", "Polynomials"]
  },
  {
    subject: "Statistics for Data Science I",
    topics: ["Types of Data", "Descriptive Statistics", "Central Tendency", "Dispersion", "Correlation"]
  },
  {
    subject: "Computational Thinking",
    topics: ["Variables", "Iteration", "Conditions", "Functions", "Nested Logic"]
  },
  {
    subject: "English I",
    topics: ["Sounds", "Parts of Speech", "Sentences", "Speaking Skills"]
  }
];

const FOUNDATION_SYLLABUS: GroupSubject[] = [
  {
    subject: "Mathematics for Data Science I",
    groups: [
      { name: "Week 1–4: Basics", topics: ["Set Theory", "Coordinate Geometry", "Quadratic Functions", "Polynomials"] },
      { name: "Week 5–8: Core Concepts", topics: ["Functions", "Logarithms", "Limits", "Derivatives", "Integrals"] },
      { name: "Week 9–12: Advanced Topics", topics: ["Graph Theory", "Algorithms"] }
    ]
  },
  {
    subject: "Statistics for Data Science I",
    groups: [
      { name: "Week 1–4: Descriptive Statistics", topics: ["Types of Data", "Descriptive Statistics", "Central Tendency", "Dispersion", "Correlation"] },
      { name: "Week 5–8: Probability", topics: ["Counting", "Probability", "Random Variables"] },
      { name: "Week 9–12: Distributions", topics: ["Distributions"] }
    ]
  },
  {
    subject: "Mathematics for Data Science II",
    groups: [
      { name: "Week 1–6: Linear Algebra", topics: ["Linear Algebra", "Vector Spaces", "Matrices", "Transformations", "Orthogonality"] },
      { name: "Week 7–12: Multivariable Calculus", topics: ["Multivariable Calculus", "Gradients", "Hessian"] }
    ]
  },
  {
    subject: "Statistics for Data Science II",
    groups: [
      { name: "Week 1–4: Foundations", topics: ["Multiple Random Variables", "Expectation", "Covariance", "Continuous Distributions"] },
      { name: "Week 5–12: Advanced Methods", topics: ["Estimation", "Bayesian Methods", "Hypothesis Testing"] }
    ]
  },
  {
    subject: "Computational Thinking",
    groups: [
      { name: "Week 1–4: Fundamentals", topics: ["Variables", "Iterations", "Data Structures"] },
      { name: "Week 5–8: Logic Building", topics: ["Graphs", "Recursion", "OOP"] },
      { name: "Week 9–12: Advanced Concepts", topics: ["Concurrency", "Decision Trees"] }
    ]
  },
  {
    subject: "Programming in Python",
    groups: [
      { name: "Week 1–4: Fundamentals", topics: ["Algorithms", "Conditionals", "Loops"] },
      { name: "Week 5–8: Logic Building", topics: ["Collections", "File Handling", "Modules"] },
      { name: "Week 9–12: Advanced Concepts", topics: ["NumPy & Pandas basics"] }
    ]
  },
  {
    subject: "English I & II",
    groups: [
      { name: "English I: Grammar & Skills", topics: ["Grammar", "Speaking", "Writing", "Reading", "Listening"] },
      { name: "English II: Professionalism", topics: ["Professional Communication"] }
    ]
  }
];

const DIPLOMA_SYLLABUS: WeekSubject[] = [
  {
    subject: "Database Management Systems",
    weeks: [
      { week: 1, topic: "Course Overview" },
      { week: 2, topic: "Relational Model and Basic SQL" },
      { week: 3, topic: "Intermediate and Advanced SQL" },
      { week: 4, topic: "Relational Query Languages and Database Design" },
      { week: 5, topic: "Data Warehousing and Data Mining" },
      { week: 6, topic: "Transactions and Concurrency Control" },
      { week: 7, topic: "Database Recovery Techniques" },
      { week: 8, topic: "Database Security and Integrity" },
      { week: 9, topic: "Distributed Databases" },
      { week: 10, topic: "Object-Oriented and Object-Relational Databases" },
      { week: 11, topic: "XML and Web Databases" },
      { week: 12, topic: "Summary and Advanced Topics" }
    ]
  },
  {
    subject: "Programming, Data Structures and Algorithms using Python",
    weeks: [
      { week: 1, topic: "Python Refresher" },
      { week: 2, topic: "Complexity, Notations, Sorting and Searching Algorithms" },
      { week: 3, topic: "Arrays, Lists, Stacks, Queues, Hashing" },
      { week: "4–5", topic: "Graph Algorithms" },
      { week: 6, topic: "Union-Find, Priority Queue, Heap, BST" },
      { week: 7, topic: "Balanced Search Tree, Greedy Algorithms" },
      { week: 8, topic: "Divide and Conquer" },
      { week: 9, topic: "Dynamic Programming" },
      { week: 10, topic: "String or Pattern Matching Algorithms" },
      { week: 11, topic: "Network Flows, Linear Programming" },
      { week: 12, topic: "Summary" }
    ]
  },
  {
    subject: "Modern Application Development I",
    weeks: [
      { week: 1, topic: "Basic terminologies of Web" },
      { week: 2, topic: "Webpages written in HTML and CSS" },
      { week: 3, topic: "Presentation layer - View" },
      { week: 4, topic: "Models - Introduction to databases" },
      { week: 5, topic: "Controllers - Business logic" },
      { week: 6, topic: "APIs and REST APIs" },
      { week: 7, topic: "Backend Systems" },
      { week: 8, topic: "Application Frontend" },
      { week: 9, topic: "Application Security" },
      { week: 10, topic: "Testing of Web Applications" },
      { week: 11, topic: "HTML Evolution and Beyond HTML" },
      { week: 12, topic: "Application Deployment" }
    ]
  },
  {
    subject: "Programming Concepts using Java",
    weeks: [
      { week: 1, topic: "OOP Class Hierarchy" },
      { week: 2, topic: "Inheritance and Overriding" },
      { week: 3, topic: "Polymorphism" },
      { week: 4, topic: "Abstract Classes" },
      { week: 5, topic: "Collections and Iterators" },
      { week: 6, topic: "Generics and Callbacks" },
      { week: "7–8", topic: "Cloning, I/O Serialization, Packages" },
      { week: 9, topic: "Exception Handling" },
      { week: "10–12", topic: "Concurrent Programming" }
    ]
  },
  {
    subject: "Modern Application Development II",
    weeks: [
      { week: 1, topic: "Basics of JavaScript" },
      { week: 2, topic: "Advanced JavaScript" },
      { week: 3, topic: "Introduction to Web Frontend" },
      { week: 4, topic: "Introduction to VueJS" },
      { week: 5, topic: "Vue with APIs" },
      { week: 6, topic: "Advanced VueJS" },
      { week: 7, topic: "Advanced State Management" },
      { week: 8, topic: "Authentication and Designing APIs" },
      { week: 9, topic: "Asynchronous Jobs" },
      { week: 10, topic: "Inter-Service Messaging and Webhooks" },
      { week: 11, topic: "Performance" },
      { week: 12, topic: "Project" }
    ]
  },
  {
    subject: "System Commands",
    weeks: [
      { week: 1, topic: "Intro to GNU/Linux and Command Line" },
      { week: 2, topic: "Package Management, File Permissions, Environment Variables" },
      { week: 3, topic: "Shell Variables and File Systems" },
      { week: 4, topic: "Redirection, Regex, Editors, Bash Scripts" },
      { week: 5, topic: "Filters (head, tail, cut, paste, sort, uniq)" },
      { week: 6, topic: "Advanced Regex (sed, awk)" },
      { week: 7, topic: "Process Management and Networking" },
      { week: 8, topic: "Bash Scripting" }
    ]
  },
  {
    subject: "Machine Learning Foundations",
    weeks: [
      { week: 1, topic: "Introduction to ML" },
      { week: 2, topic: "Calculus for ML" },
      { week: "3–5", topic: "Linear Algebra concepts (Least Squares, Eigenvalues, Symmetric Matrices)" },
      { week: 6, topic: "SVD and PCA" },
      { week: 7, topic: "Unconstrained Optimization" },
      { week: 8, topic: "Convex Optimization" },
      { week: 9, topic: "Constrained Optimization" },
      { week: 10, topic: "Probabilistic Models" },
      { week: 11, topic: "Exponential Family" },
      { week: 12, topic: "Parameter Estimation and EM" }
    ]
  },
  {
    subject: "Business Data Management",
    weeks: [
      { week: 1, topic: "Economics basics" },
      { week: 2, topic: "Demand/Supply and Cost" },
      { week: 3, topic: "Firm strategies" },
      { week: 4, topic: "Industry data and metrics" },
      { week: "5–6", topic: "E-commerce case study" },
      { week: "7–8", topic: "Manufacturing case study" },
      { week: 9, topic: "HR data" },
      { week: "10–11", topic: "FinTech and risk" },
      { week: 12, topic: "Project wrap-up" }
    ]
  },
  {
    subject: "Machine Learning Techniques",
    weeks: [
      { week: "1–2", topic: "Unsupervised Learning and PCA" },
      { week: 3, topic: "Clustering" },
      { week: 4, topic: "Estimation and GMM" },
      { week: "5–6", topic: "Regression" },
      { week: 7, topic: "Classification basics" },
      { week: 8, topic: "Naive Bayes" },
      { week: 9, topic: "Logistic Regression and Perceptron" },
      { week: 10, topic: "SVM" },
      { week: 11, topic: "Ensemble Methods" },
      { week: 12, topic: "Neural Networks" }
    ]
  },
  {
    subject: "Machine Learning Practice",
    weeks: [
      { week: 1, topic: "End-to-end ML project" },
      { week: 2, topic: "Graph Theory" },
      { week: "3–4", topic: "Regression models" },
      { week: 5, topic: "Logistic Regression" },
      { week: "6–7", topic: "Classification" },
      { week: 8, topic: "SVM" },
      { week: "9–10", topic: "Decision Trees and Ensembles" },
      { week: 11, topic: "Neural Networks" },
      { week: 12, topic: "Unsupervised Learning" }
    ]
  },
  {
    subject: "Tools in Data Science",
    weeks: [
      { week: 1, topic: "Dev Tools (Git)" },
      { week: 2, topic: "Jupyter and Environments" },
      { week: 3, topic: "Deployment tools" },
      { week: 4, topic: "LLMs and APIs" },
      { week: 5, topic: "Data sourcing" },
      { week: 6, topic: "Data cleaning" },
      { week: 7, topic: "EDA" },
      { week: 8, topic: "Visualization" },
      { week: 9, topic: "Advanced visualization" },
      { week: 10, topic: "Project structure" },
      { week: 11, topic: "Case study" },
      { week: 12, topic: "Final presentation" }
    ]
  },
  {
    subject: "Business Analytics",
    weeks: [
      { week: 1, topic: "Dashboarding" },
      { week: 2, topic: "Data summarization" },
      { week: 3, topic: "Preference analysis" },
      { week: 4, topic: "Regression basics" },
      { week: 5, topic: "Regression diagnostics" },
      { week: 6, topic: "Logistic Regression" },
      { week: 7, topic: "ANOVA" },
      { week: "8–9", topic: "Time series" },
      { week: 10, topic: "Decision Trees" },
      { week: 11, topic: "Clustering" },
      { week: 12, topic: "Capstone" }
    ]
  },
  {
    subject: "Deep Learning and Generative AI",
    weeks: [
      { week: 1, topic: "ANN theory" },
      { week: 2, topic: "ANN practice" },
      { week: 3, topic: "CNN theory" },
      { week: 4, topic: "CNN practice" },
      { week: 5, topic: "RNN/LSTM theory" },
      { week: 6, topic: "Sequential data practice" },
      { week: "7–8", topic: "Generative models (GANs, VAEs, Diffusion)" },
      { week: 9, topic: "Image generation" },
      { week: 10, topic: "Transformers and LLM basics" },
      { week: 11, topic: "BERT and fine-tuning" },
      { week: 12, topic: "Prompting and LLM practice" }
    ]
  }
];

const QUIZ_1_MAPPING: Record<string, string> = {
  "Machine Learning Practice": "No quiz",
  "Tools in Data Science": "No quiz",
};

const QUIZ_2_MAPPING: Record<string, string> = {
  "Computational Thinking": "Week 1–8",
  "Mathematics for Data Science I": "Week 5–8",
  "Programming in Python": "No quiz",
};

const LEVELS: { key: Level; label: string; note: string }[] = [
  { key: 'Foundation', label: 'Foundation', note: 'Topics grouped by weeks' },
  { key: 'Diploma', label: 'Diploma', note: 'Week-by-week plan' },
  { key: 'Reattempt', label: 'Reattempt', note: 'Revision topics' },
  { key: 'Degree', label: 'Degree', note: 'Coming soon' },
];

const BY_LEVEL: Record<Level, AnySubject[]> = {
  Foundation: FOUNDATION_SYLLABUS,
  Diploma: DIPLOMA_SYLLABUS,
  Reattempt: REATTEMPT_SYLLABUS,
  Degree: [],
};

const quiz1 = (subject: string) => QUIZ_1_MAPPING[subject] || 'Week 1–4';
const quiz2 = (subject: string) => QUIZ_2_MAPPING[subject];

/** "Week 5–8" → [5, 8]; "No quiz" → null */
function range(label?: string): [number, number] | null {
  const m = label?.match(/(\d+)\D+(\d+)/);
  return m ? [Number(m[1]), Number(m[2])] : null;
}
const firstWeek = (w: number | string) => Number(String(w).match(/\d+/)?.[0] ?? 0);
const inRange = (w: number | string, r: [number, number] | null) => !!r && firstWeek(w) >= r[0] && firstWeek(w) <= r[1];

function topicsOf(item: AnySubject): string[] {
  if ('topics' in item) return item.topics;
  if ('groups' in item) return item.groups.flatMap((g) => g.topics);
  return item.weeks.map((w) => w.topic);
}
const norm = (v: string) => v.toLowerCase().replace(/\s+/g, ' ').trim();

function Mark({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>;
  const i = norm(text).indexOf(q);
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className={y.mark}>{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

function SubjectCard({ item, index, open, onToggle, q }: { item: AnySubject; index: number; open: boolean; onToggle: () => void; q: string }) {
  const q1 = quiz1(item.subject);
  const q2 = quiz2(item.subject);
  const r1 = range(q1);
  const r2 = range(q2);
  const count = topicsOf(item).length;
  return (
    <article className={`${y.subject} ${open ? y.subjectOpen : ''}`} style={{ '--i': index } as CSSProperties}>
      <button type="button" className={y.subjectHead} onClick={onToggle} aria-expanded={open}>
        <span className={y.num}>{String(index + 1).padStart(2, '0')}</span>
        <span className={y.subjectMain}>
          <h3><Mark text={item.subject} q={q} /></h3>
          <span className={y.chips}>
            <span className={`${y.chip} ${r1 ? y.q1 : y.none}`}>Quiz 1 · {q1}</span>
            {q2 && <span className={`${y.chip} ${r2 ? y.q2 : y.none}`}>Quiz 2 · {q2}</span>}
            <span className={y.chip}>{count} topics</span>
          </span>
        </span>
        <span className={y.toggle} aria-hidden>
          <ChevronDown size={20} />
        </span>
      </button>

      {open && (
        <div className={y.body}>
          {'groups' in item && (
            <div className={y.groups}>
              {item.groups.map((g, gi) => (
                <div key={g.name} className={y.group}>
                  <span className={`${y.groupName} ${y[`g${gi % 3}`]}`}>{g.name}</span>
                  <div className={y.pills}>
                    {g.topics.map((tp) => (
                      <span key={tp} className={q && norm(tp).includes(q) ? y.hit : ''}>
                        <Mark text={tp} q={q} />
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {'weeks' in item && (
            <>
              <div className={y.weeks}>
                {item.weeks.map((w) => (
                  <div
                    key={String(w.week)}
                    className={`${y.week} ${inRange(w.week, r1) ? y.wq1 : inRange(w.week, r2) ? y.wq2 : ''} ${q && norm(w.topic).includes(q) ? y.hit : ''}`}
                  >
                    <span>Week {w.week}</span>
                    <b><Mark text={w.topic} q={q} /></b>
                  </div>
                ))}
              </div>
              {(r1 || r2) && (
                <p className={y.legend}>
                  {r1 && <><i className={y.lq1} /> Covered in Quiz 1</>}
                  {r2 && <><i className={y.lq2} /> Covered in Quiz 2</>}
                </p>
              )}
            </>
          )}

          {'topics' in item && (
            <div className={y.pills}>
              {item.topics.map((tp) => (
                <span key={tp} className={q && norm(tp).includes(q) ? y.hit : ''}>
                  <Mark text={tp} q={q} />
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </article>
  );
}

export default function Syllabus() {
  const [program, setProgram] = useState<Program>('Data Science');
  const [level, setLevel] = useState<Level>('Foundation');
  const [query, setQuery] = useState('');
  const [openSet, setOpenSet] = useState<Set<string>>(new Set([FOUNDATION_SYLLABUS[0].subject]));
  const [closedHits, setClosedHits] = useState<Set<string>>(new Set());
  useReveal();

  const q = norm(query);
  const subjects = BY_LEVEL[level];

  // Search runs across every level, so a student can find "PCA" without knowing where it sits.
  const hits = useMemo(() => {
    if (!q) return [];
    return (Object.keys(BY_LEVEL) as Level[]).flatMap((lv) =>
      BY_LEVEL[lv]
        .filter((it) => norm(it.subject).includes(q) || topicsOf(it).some((tp) => norm(tp).includes(q)))
        .map((it) => ({ level: lv, item: it })),
    );
  }, [q]);

  const key = (lv: Level, subject: string) => `${lv}|${subject}`;
  const isOpen = (lv: Level, subject: string) => (q ? !closedHits.has(key(lv, subject)) : openSet.has(subject) && lv === level);
  const toggleHit = (k: string) =>
    setClosedHits((prev) => {
      const next = new Set(prev);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });
  const toggle = (subject: string) =>
    setOpenSet((prev) => {
      const next = new Set(prev);
      if (next.has(subject)) next.delete(subject);
      else next.add(subject);
      return next;
    });
  const allOpen = subjects.length > 0 && subjects.every((it) => openSet.has(it.subject));
  const pickLevel = (lv: Level) => {
    setLevel(lv);
    setQuery('');
    setOpenSet(new Set(BY_LEVEL[lv][0] ? [BY_LEVEL[lv][0].subject] : []));
  };
  const jump = () => document.getElementById('browse')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className={`${s.page} ${y.sy}`}>
      <MascotSprite />

      {/* ---------- Hero ---------- */}
      <Frame tone="lime" next={{ label: 'Browse the syllabus', tone: 'ink', href: '#browse' }}>
        <div className={s.hero}>
          <span className={y.badge}>
            <i /> IIT Madras BS · Syllabus
          </span>
          <h1 className={`${s.h1} ${y.h1}`}>
            Every subject. Every week. <Mascot name="doodle" className={s.inline} /> <span className={y.hl}>One page.</span>
          </h1>
          <p className={s.lead}>
            Browse the Data Science syllabus by level, see what each quiz covers, and search any topic, from SQL to PCA.
          </p>

          <label className={y.search}>
            <Search size={20} />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setClosedHits(new Set());
              }}
              onKeyDown={(e) => e.key === 'Enter' && jump()}
              placeholder="Search any subject or topic, like SQL"
              aria-label="Search the syllabus"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear search">
                <X size={16} />
              </button>
            )}
          </label>
          {q && (
            <button type="button" className={y.searchHint} onClick={jump}>
              {hits.length} {hits.length === 1 ? 'subject matches' : 'subjects match'} “{query}” <ArrowRight size={15} />
            </button>
          )}

          <dl className={s.proof}>
            <div><dd>{FOUNDATION_SYLLABUS.length}</dd><dt>Foundation subjects</dt></div>
            <div><dd>{DIPLOMA_SYLLABUS.length}</dd><dt>Diploma subjects</dt></div>
            <div><dd>12</dd><dt>weeks a term</dt></div>
            <div><dd>Quiz 1 & 2</dd><dt>coverage marked</dt></div>
          </dl>
        </div>
      </Frame>

      {/* ---------- Browser ---------- */}
      <Frame id="browse" tone="ink" next={{ label: 'Study it with us', tone: 'coral', href: '#study' }}>
        <div className={s.reveal}>
          <div className={y.bar}>
            <div className={y.seg} role="tablist" aria-label="Program">
              {(['Data Science', 'Electronics'] as Program[]).map((pg) => (
                <button key={pg} type="button" role="tab" aria-selected={program === pg} className={program === pg ? y.segOn : ''} onClick={() => setProgram(pg)}>
                  {pg}
                </button>
              ))}
            </div>
            {program === 'Data Science' && !q && (
              <div className={y.seg} role="tablist" aria-label="Level">
                {LEVELS.map((lv) => (
                  <button key={lv.key} type="button" role="tab" aria-selected={level === lv.key} className={level === lv.key ? y.segOn : ''} onClick={() => pickLevel(lv.key)}>
                    {lv.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {program === 'Electronics' ? (
            <div className={y.empty}>
              <Mascot name="spark" size={72} />
              <h3>Electronics is on its way.</h3>
              <p>We are putting together the Electronics syllabus. It will appear here soon.</p>
              <button type="button" className={`${s.pill} ${s.pillLime}`} onClick={() => setProgram('Data Science')}>
                See Data Science instead
              </button>
            </div>
          ) : q ? (
            <>
              <div className={y.listHead}>
                <div>
                  <h2 className={y.h2}>Results for “{query}”</h2>
                  <p>{hits.length} {hits.length === 1 ? 'subject' : 'subjects'} across all levels</p>
                </div>
                <button type="button" className={`${s.pill}`} onClick={() => setQuery('')}>
                  Clear search
                </button>
              </div>
              {hits.length === 0 ? (
                <div className={y.empty}>
                  <Mascot name="doodle" size={64} />
                  <h3>Nothing matches “{query}”.</h3>
                  <p>Try a shorter word, like “regress” or “SQL”.</p>
                </div>
              ) : (
                <div className={y.list}>
                  {hits.map(({ level: lv, item }, i) => (
                    <div key={key(lv, item.subject)} className={y.hitWrap}>
                      <span className={y.levelTag}>{lv}</span>
                      <SubjectCard item={item} index={i} open={isOpen(lv, item.subject)} onToggle={() => toggleHit(key(lv, item.subject))} q={q} />
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : level === 'Degree' ? (
            <div className={y.empty}>
              <Mascot name="topper" size={72} />
              <h3>Degree level is coming soon.</h3>
              <p>We are adding the detailed Degree syllabus. Foundation and Diploma are ready now.</p>
              <button type="button" className={`${s.pill} ${s.pillLime}`} onClick={() => pickLevel('Diploma')}>
                Browse Diploma
              </button>
            </div>
          ) : (
            <>
              <div className={y.listHead}>
                <div>
                  <h2 className={y.h2}>{level} curriculum</h2>
                  <p>
                    {subjects.length} subjects · {LEVELS.find((lv) => lv.key === level)?.note}
                  </p>
                </div>
                <button
                  type="button"
                  className={`${s.pill}`}
                  onClick={() => setOpenSet(allOpen ? new Set() : new Set(subjects.map((it) => it.subject)))}
                >
                  {allOpen ? 'Collapse all' : 'Expand all'}
                </button>
              </div>
              <div className={y.list}>
                {subjects.map((item, i) => (
                  <SubjectCard key={key(level, item.subject)} item={item} index={i} open={isOpen(level, item.subject)} onToggle={() => toggle(item.subject)} q="" />
                ))}
              </div>
            </>
          )}
        </div>
      </Frame>

      {/* ---------- Study CTA ---------- */}
      <Frame id="study" tone="coral" last>
        <div className={`${y.study} ${s.reveal}`}>
          <h2 className={s.h2}>
            Studying one of these? <Mascot name="gz" className={s.inline} /> Don&apos;t do it alone.
          </h2>
          <p className={s.sub}>Live classes that follow this exact syllabus, notes for every week, and past papers for every quiz.</p>
          <div className={y.studyCards}>
            <Link to="/explore/courses" className={`${y.studyCard} ${y.sc0}`}>
              <b>Live courses</b>
              <span>Classes week by week, with doubt sessions</span>
              <ArrowRight size={18} />
            </Link>
            <Link to="/resources" className={`${y.studyCard} ${y.sc1}`}>
              <b>Notes & PYQs</b>
              <span>Free notes and past papers for each subject</span>
              <ArrowRight size={18} />
            </Link>
            <Link to="/one-to-one" className={`${y.studyCard} ${y.sc2}`}>
              <b>1:1 teaching</b>
              <span>A teacher who follows your pace</span>
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </Frame>
    </div>
  );
}
