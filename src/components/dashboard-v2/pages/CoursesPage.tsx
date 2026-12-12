'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Award, BookOpen, Plus, Radio } from 'lucide-react';
import d from '../dashboard-v2.module.css';
import u from '../ui.module.css';
import { COMPLETED_COURSES, COURSES, USER } from '../data';
import { Art, PageHead, Seg, cx } from '../ui';

const FILTERS = ['In progress', 'Completed'] as const;

export default function CoursesPage() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('In progress');

  return (
    <div className={u.wrap}>
      <PageHead
        eyebrow={`${USER.term} · Week ${USER.week} of 12`}
        title="My courses"
        sub="Lectures, short notes, PYQs and graded assignments for every course you are enrolled in."
      >
        <Seg label="Filter courses" options={FILTERS} value={filter} onChange={setFilter} />
        <Link href="/v2/store" className={u.btnDark}>
          <Plus size={15} /> Add a course
        </Link>
      </PageHead>

      {filter === 'In progress' ? (
        <div className={u.courseGrid}>
          {COURSES.map((c, i) => (
            <article key={c.id} className={cx(d.card, u.courseCard)}>
              <Art tone={c.tone} kind={i}>
                <span className={u.artCode}>{c.code}</span>
                <span className={u.artLevel}>{c.level}</span>
              </Art>
              <div className={u.courseBody}>
                <h2>{c.name}</h2>
                <p className={u.muted}>with {c.teacher}</p>
                <div className={u.pctRow}>
                  <b>{c.pct}%</b>
                  <span>{c.week}</span>
                </div>
                <i className={d.bar}>
                  <i style={{ width: `${c.pct}%` }} />
                </i>
                <ul className={u.metaRow}>
                  <li>
                    <BookOpen size={14} /> {c.lectures} lectures
                  </li>
                  <li>
                    <Radio size={14} /> {c.nextLive}
                  </li>
                </ul>
                <div className={u.btnRow}>
                  <Link href={`/v2/courses/${c.id}`} className={u.btnDark}>
                    Continue <ArrowRight size={15} />
                  </Link>
                  <Link href={`/v2/courses/${c.id}?week=${c.weeksDone}`} className={u.btnSoft}>
                    Week {c.weeksDone}
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className={cx(d.card, u.tableCard)}>
          <ul className={u.doneList}>
            {COMPLETED_COURSES.map((c) => (
              <li key={c.id}>
                <span className={u.tile}>
                  <Award size={17} />
                </span>
                <div>
                  <strong>{c.name}</strong>
                  <small>
                    {c.code} · {c.term}
                  </small>
                </div>
                <span className={u.grade}>{c.grade}</span>
                <Link href={`/v2/courses/${c.id}`} className={d.ghostBtn}>
                  Recordings
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
