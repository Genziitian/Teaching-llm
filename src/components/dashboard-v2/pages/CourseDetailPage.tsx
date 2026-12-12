'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Download,
  FileText,
  Lock,
  MessagesSquare,
  Play,
  Radio,
  Target,
} from 'lucide-react';
import d from '../dashboard-v2.module.css';
import u from '../ui.module.css';
import { COUNTDOWN, courseById, weekLessons, type Lesson } from '../data';
import { Avatar, Status, cx } from '../ui';

const KIND_ICON = { video: Play, notes: FileText, pyq: Target, ga: ClipboardList } as const;

export default function CourseDetailPage({ id, week }: { id: string; week?: number }) {
  const c = courseById(id);
  const [open, setOpen] = useState<number | null>(week ?? c.weeksDone);
  const resume = weekLessons(c, c.weeksDone)[1];

  return (
    <div className={u.wrap}>
      <nav className={u.crumbs} aria-label="Breadcrumb">
        <Link href="/v2/courses">Courses</Link>
        <ChevronRight size={14} />
        <span>{c.name}</span>
      </nav>

      <section className={cx(d.darkCard, u.courseHero)}>
        <div>
          <div className={d.tags}>
            <span className={d.tag_lime}>{c.code}</span>
            <span className={u.tagGlass}>{c.level}</span>
            <span className={u.tagGlass}>{c.week}</span>
          </div>
          <h1>{c.name}</h1>
          <p>
            Taught by {c.teacher}. Week {c.weeksDone}: {c.weeks[c.weeksDone - 1]}.
          </p>
          <div className={u.btnRow}>
            <Link href={`/v2/courses/${c.id}/lectures/${resume.id}`} className={u.btnLime}>
              <Play size={15} /> Resume Week {c.weeksDone}
            </Link>
            <Link href="/v2/live" className={u.btnGlass}>
              <Radio size={15} /> Next live: {c.nextLive}
            </Link>
            <Link href="/v2/community" className={u.btnGlass}>
              <MessagesSquare size={15} /> Course chat
            </Link>
          </div>
        </div>
        <div className={u.ring} style={{ ['--p' as string]: c.pct }}>
          <div>
            <b>{c.pct}%</b>
            <small>completed</small>
          </div>
        </div>
      </section>

      <div className={u.split}>
        <section className={d.card}>
          <div className={d.cardHead}>
            <h2>Weekly content</h2>
            <span className={u.muted}>{c.weeks.length} weeks</span>
          </div>
          <ol className={u.weeks}>
            {c.weeks.map((topic, i) => {
              const wk = i + 1;
              const state = wk < c.weeksDone ? 'done' : wk === c.weeksDone ? 'current' : wk === c.weeksDone + 1 ? 'next' : 'locked';
              const isOpen = open === wk;
              return (
                <li key={wk} className={cx(u.week, isOpen && u.weekOpen)}>
                  <button type="button" className={u.weekHead} aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : wk)}>
                    <span className={cx(u.weekNo, u[`wk_${state}`])}>
                      {state === 'done' ? <CheckCircle2 size={16} /> : state === 'locked' ? <Lock size={14} /> : wk}
                    </span>
                    <span className={u.weekTitle}>
                      <small>Week {wk}</small>
                      <strong>{topic}</strong>
                    </span>
                    {state === 'current' && <Status tone="cobalt">This week</Status>}
                    {state === 'done' && <Status tone="lime">Done</Status>}
                    {state === 'locked' && <Status tone="plain">Opens later</Status>}
                    {state === 'next' && <Status tone="plain">Next week</Status>}
                    <ChevronDown size={16} className={u.chev} />
                  </button>
                  {isOpen && (
                    <ul className={u.lessons}>
                      {state === 'locked' ? (
                        <li className={u.lockedNote}>Content for this week unlocks when the official week starts.</li>
                      ) : (
                        weekLessons(c, wk).map((l) => <LessonRow key={l.id} courseId={c.id} lesson={l} />)
                      )}
                    </ul>
                  )}
                </li>
              );
            })}
          </ol>
        </section>

        <aside className={u.aside}>
          <div className={cx(d.card, d.statLime)}>
            <b>{COUNTDOWN.value}</b>
            <span>{COUNTDOWN.label}</span>
            <small>Weeks 1–8 are in the syllabus</small>
          </div>

          <section className={d.card}>
            <div className={d.cardHead}>
              <h2>This week</h2>
            </div>
            <ul className={d.rows}>
              <li>
                <span className={d.rowIcon}>
                  <Radio size={16} />
                </span>
                <div>
                  <strong>Live class</strong>
                  <small>{c.nextLive}</small>
                </div>
              </li>
              <li>
                <span className={d.rowIcon}>
                  <ClipboardList size={16} />
                </span>
                <div>
                  <strong>GA week {c.weeksDone}</strong>
                  <small>Due Sun, 11:59 PM</small>
                </div>
              </li>
            </ul>
          </section>

          <section className={d.card}>
            <div className={d.cardHead}>
              <h2>Course files</h2>
            </div>
            <ul className={u.files}>
              {['Formula sheet', 'Premium notes, Weeks 1–6', 'PYQ bank, Quiz 2'].map((f) => (
                <li key={f}>
                  <FileText size={16} />
                  <span>{f}</span>
                  <button type="button" className={u.iconSoft} aria-label={`Download ${f}`}>
                    <Download size={15} />
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className={cx(d.card, u.mentorCard)}>
            <Avatar name={c.mentor} tone={c.tone} size={44} />
            <div>
              <small className={u.muted}>Your mentor</small>
              <strong>{c.mentor}</strong>
            </div>
            <Link href="/v2/community" className={d.ghostBtn}>
              Message
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}

function LessonRow({ courseId, lesson }: { courseId: string; lesson: Lesson }) {
  const Icon = KIND_ICON[lesson.kind];
  const href = lesson.kind === 'video' ? `/v2/courses/${courseId}/lectures/${lesson.id}` : '#';
  return (
    <li>
      <Link href={href} className={u.lesson}>
        <span className={cx(u.lessonIcon, lesson.kind === 'video' && u.lessonVideo)}>
          <Icon size={15} />
        </span>
        <span className={u.lessonText}>
          <strong>{lesson.title}</strong>
          <small>{lesson.meta}</small>
          {lesson.progress !== undefined && lesson.progress < 100 && (
            <i className={d.thinBar}>
              <i style={{ width: `${lesson.progress}%` }} />
            </i>
          )}
        </span>
        {lesson.done ? <CheckCircle2 size={18} className={u.doneTick} /> : <span className={u.todo} />}
      </Link>
    </li>
  );
}
