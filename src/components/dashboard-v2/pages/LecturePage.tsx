'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Gauge,
  Maximize,
  Play,
  Settings2,
  Volume2,
} from 'lucide-react';
import d from '../dashboard-v2.module.css';
import u from '../ui.module.css';
import { courseById, weekLessons } from '../data';
import { Avatar, Seg, cx } from '../ui';

const TABS = ['Overview', 'Notes', 'Doubts'] as const;

const DOUBTS = [
  { who: 'Ananya K.', at: '2h ago', text: 'At 14:20, why is the second eigenvector scaled by 1/√2?', reply: 'To normalise it. Any non-zero multiple is still an eigenvector; we scale so its length is 1.', by: 'Aditya Rao' },
  { who: 'Rahul Verma', at: '5h ago', text: 'Will the repeated eigenvalue case be in Quiz 2?' },
];

export default function LecturePage({ id, lectureId }: { id: string; lectureId: string }) {
  const c = courseById(id);
  const wk = Number(/-w(\d+)-/.exec(lectureId)?.[1] ?? c.weeksDone);
  const lessons = weekLessons(c, wk);
  const videos = lessons.filter((l) => l.kind === 'video');
  const idx = Math.max(0, videos.findIndex((l) => l.id === lectureId));
  const lesson = videos[idx];
  const [tab, setTab] = useState<(typeof TABS)[number]>('Overview');
  const [done, setDone] = useState(lesson.done && lesson.progress !== 60);

  return (
    <div className={u.wrap}>
      <nav className={u.crumbs} aria-label="Breadcrumb">
        <Link href="/v2/courses">Courses</Link>
        <ChevronRight size={14} />
        <Link href={`/v2/courses/${c.id}?week=${wk}`}>{c.name}</Link>
        <ChevronRight size={14} />
        <span>Week {wk}</span>
      </nav>

      <div className={u.split}>
        <div className={u.stack}>
          <div className={u.player}>
            <div className={u.playerScreen}>
              <p className={u.playerTopic}>
                {c.code} · Week {wk}
              </p>
              <button type="button" className={u.playBig} aria-label="Play">
                <Play size={26} fill="currentColor" />
              </button>
            </div>
            <div className={u.controls}>
              <Play size={16} fill="currentColor" />
              <span className={u.time}>18:24 / 42:10</span>
              <i className={u.scrub}>
                <i style={{ width: '44%' }} />
              </i>
              <Volume2 size={16} />
              <Gauge size={16} />
              <Settings2 size={16} />
              <Maximize size={16} />
            </div>
          </div>

          <section className={d.card}>
            <div className={u.lectureHead}>
              <div>
                <h1>{lesson.title}</h1>
                <p className={u.muted}>
                  {c.name} · Week {wk} · {lesson.meta} · {c.teacher}
                </p>
              </div>
              <button type="button" className={done ? u.btnLimeSm : u.btnDarkSm} onClick={() => setDone(!done)}>
                <Check size={15} /> {done ? 'Completed' : 'Mark complete'}
              </button>
            </div>
            <Seg label="Lecture tabs" options={TABS} value={tab} onChange={setTab} />
            <div className={u.tabBody}>
              {tab === 'Overview' && (
                <>
                  <p>
                    {c.weeks[wk - 1]}, from the definition to exam-style questions. Keep the Week {wk} short notes open; the last 10 minutes
                    solve previous-year questions.
                  </p>
                  <ul className={u.chapters}>
                    {['00:00 Recap of Week ' + (wk - 1 || 1), '06:40 Definitions', '18:10 Worked example 1', '27:30 Worked example 2', '34:05 PYQs'].map((ch) => (
                      <li key={ch}>
                        <b>{ch.split(' ')[0]}</b> {ch.split(' ').slice(1).join(' ')}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {tab === 'Notes' && (
                <ul className={u.files}>
                  {['Lecture slides', 'Short notes, 2 pages', 'Practice problems'].map((f) => (
                    <li key={f}>
                      <FileText size={16} />
                      <span>{f}</span>
                      <button type="button" className={u.iconSoft} aria-label={`Download ${f}`}>
                        <Download size={15} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {tab === 'Doubts' && (
                <div className={u.doubts}>
                  <form className={u.inputRow} onSubmit={(e) => e.preventDefault()}>
                    <input placeholder="Ask a doubt about this lecture, add a timestamp like 14:20" aria-label="Ask a doubt" />
                    <button type="submit" className={u.btnDarkSm}>
                      Post
                    </button>
                  </form>
                  {DOUBTS.map((q) => (
                    <article key={q.text} className={u.doubt}>
                      <Avatar name={q.who} tone="well" size={32} />
                      <div>
                        <p>
                          <strong>{q.who}</strong> <small>{q.at}</small>
                        </p>
                        <p>{q.text}</p>
                        {q.reply && (
                          <div className={u.reply}>
                            <strong>{q.by}</strong> <span className={u.roleTag}>Instructor</span>
                            <p>{q.reply}</p>
                          </div>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>

        <aside className={u.aside}>
          <section className={d.card}>
            <div className={d.cardHead}>
              <div>
                <p className={d.mutedSm}>Week {wk}</p>
                <h2>{c.weeks[wk - 1]}</h2>
              </div>
            </div>
            <ul className={u.lessons}>
              {lessons.map((l) => (
                <li key={l.id}>
                  <Link
                    href={l.kind === 'video' ? `/v2/courses/${c.id}/lectures/${l.id}` : `/v2/courses/${c.id}?week=${wk}`}
                    className={cx(u.lesson, l.id === lesson.id && u.lessonOn)}
                  >
                    <span className={cx(u.lessonIcon, l.kind === 'video' && u.lessonVideo)}>
                      {l.kind === 'video' ? <Play size={14} /> : <FileText size={14} />}
                    </span>
                    <span className={u.lessonText}>
                      <strong>{l.title}</strong>
                      <small>{l.meta}</small>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <div className={u.prevNext}>
            {idx > 0 ? (
              <Link href={`/v2/courses/${c.id}/lectures/${videos[idx - 1].id}`} className={u.btnSoft}>
                <ChevronLeft size={15} /> Previous
              </Link>
            ) : (
              <span />
            )}
            {idx < videos.length - 1 && (
              <Link href={`/v2/courses/${c.id}/lectures/${videos[idx + 1].id}`} className={u.btnDark}>
                Next lecture <ChevronRight size={15} />
              </Link>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
