'use client';

import { useMemo, useState, type CSSProperties } from 'react';
import { ArrowLeft, ArrowRight, Check, Info, Lock, Plus, ShieldCheck } from 'lucide-react';
import { Mascot, MascotSprite } from '@/landing/home-v3/Mascots';
import { Frame } from '@/landing/home-v3/HomeV3';
import s from '@/landing/home-v3/home-v3.module.css';
import d from './draft.module.css';

/* Enrolment draft: pick a term, a level, ONE exam, then tick as many subjects as you need.
   Each subject can add the earlier weeks as recordings. Prices are SAMPLE values for review. */

type Level = 'Qualifier' | 'Foundation' | 'Diploma';
type ExamKey = 'first' | 'reattempt' | 'q1' | 'q2' | 'et' | 'oppe1' | 'oppe2' | 'project';

type Exam = {
  key: ExamKey;
  title: string;
  live: string; // what the live batch covers
  addon?: { label: string; price: number }; // earlier weeks, as recordings
  price: number; // per subject
};

const EXAMS: Record<ExamKey, Exam> = {
  first: { key: 'first', title: 'First attempt', live: 'Live · Weeks 1–4 + qualifier exam prep', price: 1299 },
  reattempt: { key: 'reattempt', title: 'Re-attempt', live: 'Live revision · Weeks 1–4 + exam prep', price: 999 },
  q1: { key: 'q1', title: 'Quiz 1', live: 'Live · Weeks 1–4', price: 699 },
  q2: { key: 'q2', title: 'Quiz 2', live: 'Live · Weeks 5–8', addon: { label: 'Weeks 1–4', price: 199 }, price: 699 },
  et: { key: 'et', title: 'End Term', live: 'Live · Weeks 9–12 + full revision', addon: { label: 'Weeks 1–8', price: 349 }, price: 999 },
  oppe1: { key: 'oppe1', title: 'OPPE 1', live: 'Live coding practice + mock OPPE', price: 599 },
  oppe2: { key: 'oppe2', title: 'OPPE 2', live: 'Live coding practice + mock OPPE', price: 599 },
  project: { key: 'project', title: 'Projects', live: 'Project guidance + viva practice', price: 1499 },
};

const LEVELS: { key: Level; note: string; exams: ExamKey[] }[] = [
  { key: 'Qualifier', note: 'First attempt or re-attempt', exams: ['first', 'reattempt'] },
  { key: 'Foundation', note: 'Quiz 1, Quiz 2, End Term, OPPE', exams: ['q1', 'q2', 'et', 'oppe1', 'oppe2'] },
  { key: 'Diploma', note: 'Quizzes, OPPE and projects', exams: ['q1', 'q2', 'et', 'oppe1', 'oppe2', 'project'] },
];

type Subject = { name: string; short: string; exams: ExamKey[] };
const ALL_THEORY: ExamKey[] = ['q1', 'q2', 'et'];

// Programming subjects (Python, Java) have no quizzes: they are tested in OPPE 1 / OPPE 2 and the End Term.
const SUBJECTS: Record<Level, Subject[]> = {
  Qualifier: [
    { name: 'Mathematics I', short: 'Maths 1', exams: ['first', 'reattempt'] },
    { name: 'Statistics I', short: 'Stats 1', exams: ['first', 'reattempt'] },
    { name: 'Computational Thinking', short: 'CT', exams: ['first', 'reattempt'] },
    { name: 'English I', short: 'English 1', exams: ['first', 'reattempt'] },
  ],
  Foundation: [
    { name: 'Mathematics I', short: 'Maths 1', exams: ALL_THEORY },
    { name: 'Statistics I', short: 'Stats 1', exams: ALL_THEORY },
    { name: 'Computational Thinking', short: 'CT', exams: ALL_THEORY },
    { name: 'English I', short: 'English 1', exams: ALL_THEORY },
    { name: 'Mathematics II', short: 'Maths 2', exams: ALL_THEORY },
    { name: 'Statistics II', short: 'Stats 2', exams: ALL_THEORY },
    { name: 'English II', short: 'English 2', exams: ALL_THEORY },
    { name: 'Programming in Python', short: 'Python', exams: ['et', 'oppe1', 'oppe2'] },
  ],
  Diploma: [
    { name: 'Database Management Systems', short: 'DBMS', exams: ALL_THEORY },
    { name: 'Programming, DS & Algorithms', short: 'PDSA', exams: ALL_THEORY },
    { name: 'Modern App Development I', short: 'MAD 1', exams: ALL_THEORY },
    { name: 'Programming Concepts using Java', short: 'Java', exams: ['et', 'oppe1', 'oppe2'] },
    { name: 'Modern App Development II', short: 'MAD 2', exams: ALL_THEORY },
    { name: 'System Commands', short: 'System Commands', exams: ALL_THEORY },
    { name: 'Machine Learning Foundations', short: 'MLF', exams: ALL_THEORY },
    { name: 'Business Data Management', short: 'BDM', exams: ALL_THEORY },
    { name: 'Machine Learning Techniques', short: 'MLT', exams: ALL_THEORY },
    { name: 'Machine Learning Practice', short: 'MLP', exams: ['q2', 'et'] },
    { name: 'Tools in Data Science', short: 'TDS', exams: ['q2', 'et'] },
    { name: 'Business Analytics', short: 'BA', exams: ALL_THEORY },
    { name: 'MAD 1 Project', short: 'MAD 1 Project', exams: ['project'] },
    { name: 'MAD 2 Project', short: 'MAD 2 Project', exams: ['project'] },
    { name: 'MLP Project', short: 'MLP Project', exams: ['project'] },
    { name: 'BDM Project', short: 'BDM Project', exams: ['project'] },
  ],
};

const TERMS = ['Jan 2027', 'May 2027', 'Sep 2027'];

// Sample multi-subject saving: 2 subjects 10% off, 3 or more 15% off (subject fees only).
const bundleRate = (n: number) => (n >= 3 ? 0.15 : n === 2 ? 0.1 : 0);
const rupees = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');

export default function CheckoutDraft() {
  const [term, setTerm] = useState(TERMS[0]);
  const [level, setLevel] = useState<Level>('Foundation');
  const [exam, setExam] = useState<ExamKey>('q2');
  const [picked, setPicked] = useState<string[]>(['Mathematics II', 'Statistics II']);
  const [addons, setAddons] = useState<string[]>([]);
  const [review, setReview] = useState(false);

  const ex = EXAMS[exam];
  const eligible = SUBJECTS[level].filter((sub) => sub.exams.includes(exam));
  const notHere = SUBJECTS[level].filter((sub) => !sub.exams.includes(exam));

  const chooseLevel = (lv: Level) => {
    setLevel(lv);
    setExam(LEVELS.find((l) => l.key === lv)!.exams[0]);
    setPicked([]);
    setAddons([]);
  };
  const chooseExam = (k: ExamKey) => {
    setExam(k);
    // keep subjects that still fit this exam
    setPicked((p) => p.filter((n) => SUBJECTS[level].find((sub) => sub.name === n)?.exams.includes(k)));
    if (!EXAMS[k].addon) setAddons([]);
  };
  const togglePick = (name: string) => {
    setPicked((p) => (p.includes(name) ? p.filter((n) => n !== name) : [...p, name]));
    setAddons((a) => a.filter((n) => n !== name || !picked.includes(name)));
  };
  const toggleAddon = (name: string) => setAddons((a) => (a.includes(name) ? a.filter((n) => n !== name) : [...a, name]));
  const allPicked = eligible.length > 0 && eligible.every((sub) => picked.includes(sub.name));
  const pickAll = () => setPicked(allPicked ? [] : eligible.map((sub) => sub.name));

  const sum = useMemo(() => {
    const subjects = picked.length * ex.price;
    const rate = bundleRate(picked.length);
    const saving = subjects * rate;
    const extra = ex.addon ? addons.filter((n) => picked.includes(n)).length * ex.addon.price : 0;
    return { subjects, rate, saving, extra, total: subjects - saving + extra };
  }, [picked, addons, ex]);

  const nextSaving = picked.length === 1 ? 10 : picked.length === 2 ? 15 : 0;
  const shortOf = (n: string) => SUBJECTS[level].find((sub) => sub.name === n)?.short ?? n;

  const go = (v: boolean) => {
    setReview(v);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={`${s.page} ${d.dr}`}>
      <MascotSprite />

      <Frame tone="cobalt" last>
        <div className={d.top}>
          <span className={d.badge}>
            <i /> Enrol · {term} term
          </span>
          <h1 className={`${s.h1} ${d.h1}`}>
            {review ? (
              <>Check and pay.</>
            ) : (
              <>
                Pick your exam. <Mascot name="topper" className={s.inline} /> Tick your subjects.
              </>
            )}
          </h1>
          <ol className={d.steps} aria-label="Progress">
            <li className={d.stepOn}><span>1</span> Choose</li>
            <li className={review ? d.stepOn : ''}><span>2</span> Review</li>
            <li><span>3</span> Pay</li>
          </ol>
        </div>

        <div className={d.layout}>
          <section className={d.main}>
            {review ? (
              <div className={d.review}>
                <button type="button" className={d.back} onClick={() => go(false)}>
                  <ArrowLeft size={16} /> Edit choices
                </button>
                <div className={d.reviewHead}>
                  <span className={d.examTag}>{ex.title}</span>
                  <div>
                    <b>{level} · {term} term</b>
                    <small>{ex.live}</small>
                  </div>
                </div>
                <ul className={d.reviewList}>
                  {picked.map((n) => (
                    <li key={n}>
                      <span className={d.tick}><Check size={14} strokeWidth={3} /></span>
                      <span>
                        <b>{n}</b>
                        <small>
                          {ex.live}
                          {ex.addon && addons.includes(n) ? ` · + ${ex.addon.label} recordings` : ''}
                        </small>
                      </span>
                      <em>{rupees(ex.price + (ex.addon && addons.includes(n) ? ex.addon.price : 0))}</em>
                    </li>
                  ))}
                </ul>
                <p className={d.assure}>
                  <ShieldCheck size={17} /> Classes appear in your dashboard as soon as payment is done.
                </p>
              </div>
            ) : (
              <>
                {/* 1. term */}
                <div className={d.row}>
                  <span className={d.label}>Term</span>
                  <div className={d.chips}>
                    {TERMS.map((t) => (
                      <button key={t} type="button" aria-pressed={term === t} className={term === t ? d.chipOn : ''} onClick={() => setTerm(t)}>
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. level slider */}
                <div className={d.levels} role="tablist" aria-label="Level">
                  {LEVELS.map((lv) => (
                    <button key={lv.key} type="button" role="tab" aria-selected={level === lv.key} className={level === lv.key ? d.levelOn : ''} onClick={() => chooseLevel(lv.key)}>
                      <b>{lv.key}</b>
                      <small>{lv.note}</small>
                    </button>
                  ))}
                </div>

                {/* 3. exam */}
                <h2 className={d.h2}>
                  <span>1</span> Which exam are you preparing for?
                </h2>
                <div className={d.exams}>
                  {LEVELS.find((l) => l.key === level)!.exams.map((k) => {
                    const e = EXAMS[k];
                    return (
                      <button key={k} type="button" aria-pressed={exam === k} className={`${d.exam} ${exam === k ? d.examOn : ''}`} onClick={() => chooseExam(k)}>
                        <b>{e.title}</b>
                        <small>{e.live}</small>
                        <em>from {rupees(e.price)}</em>
                      </button>
                    );
                  })}
                </div>

                {/* 4. subjects, many at once */}
                <div className={d.subHead}>
                  <h2 className={d.h2}>
                    <span>2</span> Tick every subject you need
                  </h2>
                  {eligible.length > 1 && (
                    <button type="button" className={d.all} onClick={pickAll}>
                      {allPicked ? 'Clear all' : 'Select all'}
                    </button>
                  )}
                </div>
                {nextSaving > 0 && (
                  <p className={d.nudge}>
                    <Mascot name="spark" size={26} /> Add one more subject and save {nextSaving}% on subject fees.
                  </p>
                )}

                <div className={d.subjects}>
                  {eligible.map((sub, i) => {
                    const on = picked.includes(sub.name);
                    const add = addons.includes(sub.name);
                    return (
                      <div key={sub.name} className={`${d.subject} ${on ? d.subjectOn : ''}`} style={{ '--i': i } as CSSProperties}>
                        <button type="button" className={d.subBtn} aria-pressed={on} onClick={() => togglePick(sub.name)}>
                          <span className={d.box}>{on && <Check size={15} strokeWidth={3.5} />}</span>
                          <span className={d.subText}>
                            <b>{sub.short}</b>
                            <small>{sub.name}</small>
                          </span>
                          <em>{rupees(ex.price)}</em>
                        </button>
                        {on && ex.addon && (
                          <button type="button" className={`${d.addon} ${add ? d.addonOn : ''}`} aria-pressed={add} onClick={() => toggleAddon(sub.name)}>
                            {add ? <Check size={14} strokeWidth={3} /> : <Plus size={14} strokeWidth={3} />}
                            Also {ex.addon.label} (recordings)
                            <b>+{rupees(ex.addon.price)}</b>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {notHere.length > 0 && (
                  <p className={d.note}>
                    <Info size={15} />
                    <span>
                      Not in {ex.title}: {notHere.map((n) => n.short).join(', ')}.
                      {notHere.some((n) => /Python|Java/.test(n.name)) && ' Python and Java have no quizzes. Pick OPPE 1 or OPPE 2 for them.'}
                    </span>
                  </p>
                )}
              </>
            )}
          </section>

          {/* summary */}
          <aside className={d.summary} aria-live="polite">
            <span className={d.sumLabel}>Your order</span>
            <b className={d.sumTitle}>
              {level} · {ex.title}
            </b>
            <small className={d.sumSub}>{term} term</small>

            {picked.length === 0 ? (
              <div className={d.sumEmpty}>
                <Mascot name="doodle" size={44} />
                <span>Tick at least one subject.</span>
              </div>
            ) : (
              <ul className={d.lines}>
                {picked.map((n) => (
                  <li key={n}>
                    <span>{shortOf(n)}{ex.addon && addons.includes(n) && <small>+ {ex.addon.label}</small>}</span>
                    <b>{rupees(ex.price + (ex.addon && addons.includes(n) ? ex.addon.price : 0))}</b>
                  </li>
                ))}
                {sum.saving > 0 && (
                  <li className={d.save}>
                    <span>{Math.round(sum.rate * 100)}% off for {picked.length} subjects</span>
                    <b>−{rupees(sum.saving)}</b>
                  </li>
                )}
              </ul>
            )}

            <div className={d.total}>
              <span>Total</span>
              <strong>{rupees(sum.total)}</strong>
            </div>

            {review ? (
              <button type="button" className={d.cta} disabled>
                <Lock size={16} /> Pay {rupees(sum.total)}
              </button>
            ) : (
              <button type="button" className={d.cta} disabled={picked.length === 0} onClick={() => go(true)}>
                Continue <ArrowRight size={17} />
              </button>
            )}
            <small className={d.fine}>Draft · sample prices · no payment is taken</small>
          </aside>
        </div>
      </Frame>

      {/* mobile bar */}
      <div className={d.bar}>
        <span>
          <small>{picked.length} {picked.length === 1 ? 'subject' : 'subjects'}</small>
          <b>{rupees(sum.total)}</b>
        </span>
        {review ? (
          <button type="button" disabled><Lock size={15} /> Pay</button>
        ) : (
          <button type="button" disabled={picked.length === 0} onClick={() => go(true)}>
            Continue <ArrowRight size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
