'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, Check, Phone } from 'lucide-react';
import BookingModal1on1 from '@/landing/components/BookingModal1on1';
import { useAuth } from '@/landing/context/AuthContext';
import { Mascot, MascotSprite, type MascotName } from '@/landing/home-v3/Mascots';
import { Faq, Frame, useReveal } from '@/landing/home-v3/HomeV3';
import { ONE_FACTS } from '@/landing/home-v3/content';
import s from '@/landing/home-v3/home-v3.module.css';
import o from './one-on-one.module.css';

// Plan names must match the options in BookingModal1on1.
const PLAN_1ON1 = '1:1 Personalised Teaching';
const PLAN_BATCH = '1:5 Small Batch Teaching';
const PLAN_REFUND = 'Qualify or Refund Plan';
const CALLBACK = 'Request a call from support';
const INTENTS = [PLAN_1ON1, PLAN_BATCH, PLAN_REFUND, CALLBACK];

const PLANS = [
  {
    plan: PLAN_BATCH,
    tag: 'Small batch',
    title: 'Five students, one teacher',
    blurb: 'A small live class with room for every question.',
    points: ['Every doubt answered in the class', 'Shared weekly plan and practice board', 'Lowest fee of the three plans'],
  },
  {
    plan: PLAN_1ON1,
    tag: 'Most chosen',
    title: '1:1 Personalised Teaching',
    blurb: 'A teacher who teaches only you, on your timetable.',
    points: ['Class timings you choose each week', 'Topics re-taught until they land', 'Notes and a practice set after each class', 'WhatsApp doubts with the same teacher'],
    featured: true,
  },
  {
    plan: PLAN_REFUND,
    tag: 'Qualify or Refund',
    title: 'Full fee back if you don’t qualify',
    blurb: 'Everything in 1:1, with the fee on the line.',
    points: ['Everything in 1:1 Personalised', 'Attendance and practice conditions apply', 'Terms shared in writing before you pay'],
  },
];

const STEPS: { mascot: MascotName; title: string; body: string }[] = [
  { mascot: 'gz', title: 'Free 15-minute call', body: 'Tell us the subject, your exam date and where you get stuck.' },
  { mascot: 'topper', title: 'Meet your teacher', body: 'We match you with someone who has taught that exact course.' },
  { mascot: 'doodle', title: 'First class', body: 'Try it. If the style doesn’t suit you, we change the teacher.' },
  { mascot: 'spark', title: 'Your weekly rhythm', body: 'Pick slots each week. Practice is set between classes.' },
];

const FOR_WHO: { mascot: MascotName; title: string; body: string }[] = [
  { mascot: 'doodle', title: 'Lost after the recording', body: 'Stop at the exact step you missed and go through it together.' },
  { mascot: 'spark', title: 'One subject pulls your marks down', body: 'Use your quiz attempts to decide what to fix first.' },
  { mascot: 'topper', title: 'A timetable that changes weekly', body: 'Classes fit around college, a job or shifts.' },
];

const INCLUDED = [
  ['Live class', 'On the topic you pick'],
  ['Class recording', 'Replay it when you revise'],
  ['Notes and practice', 'A problem set after every class'],
  ['WhatsApp doubts', 'Ask your teacher between classes'],
  ['Progress check', 'Reviewed together before each quiz'],
];

const COMPARE = [
  ['Class size', 'Hundreds of students', 'Just you'],
  ['Pace', 'Set for the whole batch', 'Set by you'],
  ['Timings', 'Fixed timetable', 'Slots you pick each week'],
  ['Doubts', 'Wait in the chat queue', 'Answered on the spot'],
  ['Hard topics', 'Rewatch the recording', 'Re-taught until they land'],
  ['Before a quiz', 'Revise on your own', 'Checked together'],
];

const FAQ_1ON1 = [
  {
    q: 'Who takes the class?',
    a: 'A teacher from the team that runs our course batches, who has taught the subject before. If the match doesn’t feel right after the first class, support changes the teacher.',
  },
  {
    q: 'How are timings decided?',
    a: 'You pick your slots each week around college, work or anything else. Early mornings, late evenings and weekends all work.',
  },
  {
    q: 'What does it cost?',
    a: 'It depends on your subjects and how many classes a week you want. Support shares a clear quote after the free 15-minute call. Nothing to pay upfront.',
  },
  {
    q: 'Can I take only one subject?',
    a: 'Yes. Most 1:1 students pick one tough subject, like Maths II, Stats II or Python.',
  },
  {
    q: 'How does the refund plan work?',
    a: 'On the Qualify or Refund plan, if you attend the scheduled classes, finish the practice and still don’t qualify, your full fee is refunded. The terms are shared in writing before you pay.',
  },
];

const WORDS = ['syllabus.', 'pace.', 'timings.', 'doubts.'];

/** The last word of the headline cycles through what the student gets to choose. */
function RotatingWord() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % WORDS.length), 2200);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className={o.rotWrap}>
      <span key={WORDS[i]} className={o.rot}>
        {WORDS[i]}
      </span>
      <span className={o.srOnly}>{WORDS.join(' ')}</span>
    </span>
  );
}

/** Small floating cards around the headline that show what a 1:1 week looks like. */
function HeroCards() {
  return (
    <div className={o.cards} aria-hidden="true">
      <div className={`${o.fc} ${o.fcWeek}`}>
        <span className={o.fcLabel}>Your week</span>
        <div className={o.slot}>
          <b>Tue</b> 7:00 pm · Maths II <i className={o.live}>Live</i>
        </div>
        <div className={o.slot}>
          <b>Thu</b> 8:30 pm · Stats II
        </div>
        <div className={o.slot}>
          <b>Sun</b> 11:00 am · Quiz prep
        </div>
      </div>

      <div className={`${o.fc} ${o.fcChat}`}>
        <p className={o.q}>Why is the determinant zero here?</p>
        <p className={o.a}>
          <Mascot name="topper" size={22} /> Let’s draw it. Two minutes.
        </p>
      </div>

      <div className={`${o.fc} ${o.fcScore}`}>
        <span className={o.fcLabel}>Quiz 2 · Maths II</span>
        <div className={o.score}>
          <s>41</s> <ArrowRight size={20} /> <b>78</b>
        </div>
        <span className={o.fcFoot}>after 6 classes</span>
      </div>

      <div className={`${o.fc} ${o.fcTeacher}`}>
        <Mascot name="doodle" size={40} />
        <div>
          <b>Your teacher</b>
          <span>Cleared Maths II · S grade</span>
          <span className={o.online}>
            <i /> Online now
          </span>
        </div>
      </div>
    </div>
  );
}

export default function OneOnOne() {
  useReveal();
  const { user, openLoginModal } = useAuth();
  const [plan, setPlan] = useState('');

  // After signing in, reopen the booking form for the plan the student picked.
  useEffect(() => {
    if (!user) return;
    const url = new URL(window.location.href);
    const intent = url.searchParams.get('consultation');
    if (intent && INTENTS.includes(intent)) {
      setPlan(intent);
      url.searchParams.delete('consultation');
      window.history.replaceState(window.history.state, '', url);
    }
  }, [user]);

  const book = (intent: string) => {
    if (user) {
      setPlan(intent);
      return;
    }
    const url = new URL(window.location.href);
    url.searchParams.set('consultation', intent);
    window.history.replaceState(window.history.state, '', url);
    openLoginModal();
  };

  return (
    <div className={`${s.page} ${o.oo}`}>
      <MascotSprite />

      {/* ---------- Hero ---------- */}
      <Frame tone="ink" next={{ label: 'Watch a class', tone: 'lime', href: '#lesson' }}>
        <div className={`${s.hero} ${o.hero}`}>
          <HeroCards />
          <span className={o.badge}>
            <i /> 1:1 Program · IIT Madras BS
          </span>
          <h1 className={`${s.h1} ${o.h1}`}>
            One student. One teacher. <br />
            Your <RotatingWord />
          </h1>
          <p className={s.lead}>
            Zero distraction, zero shared focus. A teacher who has cleared your course, on your timetable, at your pace.
          </p>
          <div className={s.ctas}>
            <button type="button" onClick={() => book(PLAN_1ON1)} className={`${s.pill} ${s.pillLime} ${s.pillLg}`}>
              Book a free 15-min call <ArrowRight size={16} />
            </button>
            <a href="#plans" className={`${s.pill} ${s.pillLg}`}>
              See the plans
            </a>
          </div>
          <ul className={o.trust}>
            {['First call is free', 'Nothing to pay upfront', 'Change your teacher anytime'].map((t) => (
              <li key={t}>
                <Check size={15} strokeWidth={3} /> {t}
              </li>
            ))}
          </ul>
          <div className={o.facts}>
            {ONE_FACTS.map((f) => (
              <div key={f.small}>
                <b>{f.big}</b>
                <span>{f.small}</span>
              </div>
            ))}
          </div>
        </div>
      </Frame>

      {/* ---------- Sample class ---------- */}
      <Frame id="lesson" tone="lime" next={{ label: 'How it works', tone: 'cobalt', href: '#how' }}>
        <div className={`${s.reveal} ${o.lesson}`}>
          <div>
            <span className={s.kicker}>Sample class · Maths II</span>
            <h2 className={`${s.h2} ${o.left}`}>See how a 1:1 class feels.</h2>
            <p className={s.sub}>
              A short piece of a real topic. One idea, one picture, one step at a time, the way your teacher would go
              through it with you.
            </p>
            <ul className={o.ticks}>
              <li>
                <Check size={16} strokeWidth={3} /> Starts with an example, not a definition
              </li>
              <li>
                <Check size={16} strokeWidth={3} /> Stops wherever you have a question
              </li>
              <li>
                <Check size={16} strokeWidth={3} /> Ends with a problem you solve yourself
              </li>
            </ul>
          </div>
          <div className={o.window}>
            <div className={o.bar}>
              <span />
              <span />
              <span />
              <b>Eigenvalues · Maths II</b>
            </div>
            <video
              aria-label="Sample lesson explaining eigenvalues"
              controls
              playsInline
              preload="metadata"
              poster="/mentoring/eigenvalues.png"
              src="/mentoring/eigenvalues.mp4"
            />
          </div>
        </div>
      </Frame>

      {/* ---------- How it works ---------- */}
      <Frame id="how" tone="cobalt" next={{ label: 'Plans', tone: 'ink', href: '#plans' }}>
        <div className={s.reveal}>
          <h2 className={s.h2}>
            From one call <Mascot name="gz" className={s.inline} /> to weekly classes.
          </h2>
          <p className={s.sub}>Four steps. Most students have their first class within a few days.</p>
          <ol className={o.steps}>
            {STEPS.map((st, i) => (
              <li key={st.title} className={s.card}>
                <div className={o.stepTop}>
                  <span className={o.num}>{String(i + 1).padStart(2, '0')}</span>
                  <Mascot name={st.mascot} size={44} className={s.hop} />
                </div>
                <h3>{st.title}</h3>
                <p>{st.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </Frame>

      {/* ---------- Plans ---------- */}
      <Frame id="plans" tone="ink" next={{ label: 'Who it’s for', tone: 'coral', href: '#fit' }}>
        <div className={s.reveal}>
          <h2 className={s.h2}>Pick how personal you want it.</h2>
          <p className={s.sub}>Fees depend on your subjects and classes per week. You get a quote after the free call.</p>
          <div className={o.plans}>
            {PLANS.map((p) => (
              <article key={p.plan} className={`${s.card} ${o.plan} ${p.featured ? `${s.dark} ${o.featured}` : ''}`}>
                <span className={`${s.tag} ${p.featured ? s.tagLime : ''}`}>{p.tag}</span>
                <h3>{p.title}</h3>
                <p>{p.blurb}</p>
                <ul className={o.planList}>
                  {p.points.map((pt) => (
                    <li key={pt}>
                      <Check size={16} strokeWidth={3} /> {pt}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => book(p.plan)}
                  className={`${s.pill} ${s.pillLg} ${s.pillFull} ${p.featured ? s.pillLime : ''}`}
                >
                  Discuss this plan <ArrowRight size={16} />
                </button>
              </article>
            ))}
          </div>
        </div>
      </Frame>

      {/* ---------- Who it's for ---------- */}
      <Frame id="fit" tone="coral" next={{ label: 'Batch vs 1:1', tone: 'lime', href: '#compare' }}>
        <div className={`${s.reveal} ${o.fit}`}>
          <div>
            <h2 className={`${s.h2} ${o.left}`}>Made for you if…</h2>
            <div className={o.forList}>
              {FOR_WHO.map((f) => (
                <div key={f.title} className={`${s.card} ${o.forCard}`}>
                  <Mascot name={f.mascot} size={46} className={s.hop} />
                  <div>
                    <h3>{f.title}</h3>
                    <p>{f.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className={`${s.card} ${s.dark} ${o.included}`}>
            <span className={`${s.tag} ${s.tagLime}`}>Every class includes</span>
            <dl>
              {INCLUDED.map(([t, d]) => (
                <div key={t}>
                  <dt>
                    <Check size={16} strokeWidth={3} /> {t}
                  </dt>
                  <dd>{d}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Frame>

      {/* ---------- Batch vs 1:1 ---------- */}
      <Frame id="compare" tone="lime" next={{ label: 'FAQ', tone: 'ink', href: '#faq' }}>
        <div className={s.reveal}>
          <h2 className={s.h2}>
            Batch class or 1:1? <Mascot name="spark" className={s.inline} />
          </h2>
          <p className={s.sub}>Our batches work for most students. 1:1 is for when you need the teacher to yourself.</p>
          <div className={s.tableWrap}>
            <table className={`${s.table} ${o.table}`}>
              <thead>
                <tr>
                  <th />
                  <th>Batch class</th>
                  <th className={s.us}>1:1 Program</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE.map(([k, batch, one]) => (
                  <tr key={k}>
                    <td>{k}</td>
                    <td>{batch}</td>
                    <td className={s.us}>{one}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Frame>

      {/* ---------- FAQ + callback ---------- */}
      <Frame id="faq" tone="ink" last>
        <div className={`${s.reveal} ${o.end}`}>
          <div>
            <h2 className={`${s.h2} ${o.left}`}>Questions, answered.</h2>
            <div className={`${s.card} ${o.callback}`}>
              <Mascot name="gz" size={54} className={s.hop} />
              <h3>Still deciding?</h3>
              <p>Share your subject, exam date and free hours. Support calls you back and helps you pick a plan.</p>
              <div className={o.callbackCtas}>
                <button type="button" onClick={() => book(CALLBACK)} className={`${s.pill} ${s.pillInk}`}>
                  <Phone size={15} /> Request a callback
                </button>
                <button type="button" onClick={() => book(PLAN_1ON1)} className={s.pill}>
                  Book the free call
                </button>
              </div>
            </div>
          </div>
          <Faq items={FAQ_1ON1} />
        </div>
      </Frame>

      <BookingModal1on1 isOpen={Boolean(plan)} onClose={() => setPlan('')} defaultPlan={plan} />
    </div>
  );
}
