'use client';

import { useState } from 'react';
import { Star } from 'lucide-react';
import d from '../dashboard-v2.module.css';
import u from '../ui.module.css';
import GenZie from '../GenZie';
import { COURSES } from '../data';
import { PageHead, cx } from '../ui';

const ASPECTS = ['Teaching', 'Notes', 'Live classes', 'PYQs', 'Doubt support', 'Pace'];
const LABELS = ['', 'Poor', 'Could be better', 'Good', 'Very good', 'Excellent'];

const PAST = [
  { course: 'Maths I', rating: 5, text: 'Week 9 calculus lectures were the best part of the term.', date: 'May 2026' },
  { course: 'Statistics I', rating: 4, text: 'More PYQ drills before Quiz 2, please.', date: 'May 2026' },
];

export default function FeedbackPage() {
  const [course, setCourse] = useState(COURSES[0].id);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [aspects, setAspects] = useState<string[]>([]);
  const [sent, setSent] = useState(false);

  return (
    <div className={u.wrap}>
      <PageHead title="Feedback" sub="Tell us what is working and what is not. Instructors read every response before the next week’s classes." />

      <div className={u.split}>
        <section className={d.card}>
          {sent ? (
            <div className={u.successCol}>
              <GenZie size={96} mood="happy" />
              <h2>Thanks, that helps.</h2>
              <p className={u.muted}>Your feedback for {COURSES.find((c) => c.id === course)?.name} has been sent to the instructor.</p>
              <button type="button" className={u.btnSoft} onClick={() => { setSent(false); setRating(0); setAspects([]); }}>
                Rate another course
              </button>
            </div>
          ) : (
            <form className={u.form} onSubmit={(e) => { e.preventDefault(); if (rating) setSent(true); }}>
              <p className={u.formLabel}>Course</p>
              <div className={u.chipRow}>
                {COURSES.map((c) => (
                  <button key={c.id} type="button" className={cx(u.chip, course === c.id && u.chipOn)} onClick={() => setCourse(c.id)}>
                    {c.name}
                  </button>
                ))}
              </div>

              <p className={u.formLabel}>Overall rating</p>
              <div className={u.stars} onMouseLeave={() => setHover(0)}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-label={`${n} star${n > 1 ? 's' : ''}`}
                    className={cx((hover || rating) >= n && u.starOn)}
                    onMouseEnter={() => setHover(n)}
                    onClick={() => setRating(n)}
                  >
                    <Star size={26} fill="currentColor" />
                  </button>
                ))}
                <span>{LABELS[hover || rating]}</span>
              </div>

              <p className={u.formLabel}>What stood out?</p>
              <div className={u.chipRow}>
                {ASPECTS.map((a) => {
                  const on = aspects.includes(a);
                  return (
                    <button key={a} type="button" aria-pressed={on} className={cx(u.chip, on && u.chipOn)} onClick={() => setAspects((x) => (on ? x.filter((y) => y !== a) : [...x, a]))}>
                      {a}
                    </button>
                  );
                })}
              </div>

              <label>
                Anything else?
                <textarea rows={4} placeholder="One thing to keep, one thing to change." />
              </label>
              <div className={u.btnRow}>
                <button type="submit" className={u.btnBlue} disabled={!rating}>
                  Send feedback
                </button>
                {!rating && <small className={u.muted}>Pick a rating to send.</small>}
              </div>
            </form>
          )}
        </section>

        <aside className={u.aside}>
          <section className={d.card}>
            <div className={d.cardHead}>
              <h2>Your past feedback</h2>
            </div>
            <ul className={u.pastList}>
              {PAST.map((p) => (
                <li key={p.course}>
                  <p>
                    <strong>{p.course}</strong>
                    <span className={u.miniStars}>{'★'.repeat(p.rating)}</span>
                  </p>
                  <p className={u.muted}>“{p.text}”</p>
                  <small className={u.muted}>{p.date}</small>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
