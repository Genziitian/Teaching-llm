'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  GraduationCap,
  MessageCircleQuestion,
  Radio,
} from 'lucide-react';
import u from '../ui.module.css';
import s from './calendar.module.css';
import { CALENDAR, EVENTS, type CalEvent } from '../data';
import { PageHead, Seg, cx } from '../ui';

const KINDS: { key: CalEvent['kind']; label: string; icon: typeof Radio }[] = [
  { key: 'live', label: 'Live class', icon: Radio },
  { key: 'doubt', label: 'Doubt room', icon: MessageCircleQuestion },
  { key: 'due', label: 'GA due', icon: ClipboardList },
  { key: 'quiz', label: 'Quiz', icon: GraduationCap },
];
const VIEWS = ['Month', 'List'] as const;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const short = (e: CalEvent) =>
  e.kind === 'due' ? e.title.replace(' due', '').replace('GA week', 'GA W') : e.kind === 'quiz' ? e.title : e.course;

const previewDate = new Date(CALENDAR.year, CALENDAR.month, CALENDAR.today);

export default function CalendarPage() {
  const { today } = CALENDAR;
  const [selected, setSelected] = useState(previewDate);
  const [view, setView] = useState<(typeof VIEWS)[number]>('Month');
  const [show, setShow] = useState<CalEvent['kind'][]>(['live', 'doubt', 'due', 'quiz']);
  const year = selected.getFullYear();
  const month = selected.getMonth();
  const day = selected.getDate();
  const previewMonth = year === CALENDAR.year && month === CALENDAR.month;
  const monthEvents = previewMonth ? EVENTS : [];
  const events = monthEvents.filter((e) => show.includes(e.kind));
  const moveMonth = (step: number) => setSelected((current) => new Date(current.getFullYear(), current.getMonth() + step, 1));

  const first = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  const monthName = new Date(year, month, 1).toLocaleString('en-IN', { month: 'long' });
  const date = (n: number) => new Date(year, month, n);
  const agenda = events.filter((e) => e.day === day);

  const nextDue = EVENTS.find((e) => e.kind === 'due' && e.day >= today)!;
  const quiz = EVENTS.find((e) => e.kind === 'quiz' && e.day >= today)!;
  const listDays = Array.from(new Set(events.map((e) => e.day)));

  return (
    <div className={u.wrap}>
      <PageHead title="Calendar" sub="Plan around live classes, doubt rooms, assignment deadlines and quizzes. Sample schedule for September 2026.">
        <Link href="/calendar" className={u.btnSoft}><CalendarDays size={16} /> Open my schedule</Link>
      </PageHead>

      <div className={s.layout}>
        <section className={s.card}>
          <div className={s.head}>
            <div className={s.monthNav}>
              <h2>
                {monthName} <span>{year}</span>
              </h2>
              <div className={s.navBtns}>
                <button type="button" aria-label="Previous month" onClick={() => moveMonth(-1)}>
                  <ChevronLeft size={16} />
                </button>
                <button type="button" className={s.todayBtn} onClick={() => setSelected(previewDate)}>
                  Today
                </button>
                <button type="button" aria-label="Next month" onClick={() => moveMonth(1)}>
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
            <Seg label="View" options={VIEWS} value={view} onChange={setView} />
          </div>

          <div className={s.filters} role="group" aria-label="Show event types">
            {KINDS.map((k) => {
              const on = show.includes(k.key);
              return (
                <button
                  key={k.key}
                  type="button"
                  aria-pressed={on}
                  className={cx(s.filter, on && s.filterOn)}
                  onClick={() => setShow((v) => (on ? v.filter((x) => x !== k.key) : [...v, k.key]))}
                >
                  <i className={s[`dot_${k.key}`]} />
                  {k.label}
                  <b>{monthEvents.filter((e) => e.kind === k.key).length}</b>
                </button>
              );
            })}
          </div>

          {view === 'Month' ? (
            <div className={s.grid}>
              {WEEKDAYS.map((w) => (
                <span key={w} className={s.wd}>
                  {w}
                </span>
              ))}
              {cells.map((n, i) => {
                if (n === null) return <span key={i} className={s.blank} />;
                const list = events.filter((e) => e.day === n);
                return (
                  <button
                    key={i}
                    type="button"
                    className={cx(s.cell, date(n) < previewDate && s.past, n === day && s.sel)}
                    aria-pressed={n === day}
                    aria-current={previewMonth && n === today ? 'date' : undefined}
                    aria-label={`${date(n).toDateString()}, ${list.length} events`}
                    onClick={() => setSelected(date(n))}
                  >
                    <b className={cx(previewMonth && n === today && s.today)}>{n}</b>
                    <span className={s.evs}>
                      {list.slice(0, 2).map((e) => (
                        <span key={e.title + e.time} className={cx(s.ev, s[`ev_${e.kind}`])}>
                          <i />
                          <span>{short(e)}</span>
                        </span>
                      ))}
                      {list.length > 2 && <span className={s.more}>+{list.length - 2} more</span>}
                    </span>
                    {list.length > 0 && (
                      <span className={s.dots} aria-hidden>
                        {list.map((e) => (
                          <i key={e.title + e.time} className={s[`dot_${e.kind}`]} />
                        ))}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ) : listDays.length ? (
            <div className={s.list}>
              {listDays.map((n) => (
                <div key={n} className={s.listDay}>
                  <div className={cx(s.listDate, n === today && s.listToday)}>
                    <b>{n}</b>
                    <small>{date(n).toLocaleString('en-IN', { weekday: 'short' })}</small>
                  </div>
                  <ul>
                    {events
                      .filter((e) => e.day === n)
                      .map((e) => (
                        <EventRow key={e.title + e.time} e={e} withAction={n >= today} />
                      ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <p className={s.free}>No events match this month and filters.</p>
          )}
        </section>

        <aside className={s.aside}>
          <section className={s.card}>
            <div className={s.dayHead}>
              <span className={cx(s.bigDate, previewMonth && day === today && s.bigToday)}>
                <small>{date(day).toLocaleString('en-IN', { weekday: 'short' })}</small>
                <b>{day}</b>
              </span>
              <div>
                <h2>{previewMonth && day === today ? 'Today' : date(day).toLocaleString('en-IN', { weekday: 'long' })}</h2>
                <p className={s.muted}>
                  {date(day).toLocaleString('en-IN', { day: 'numeric', month: 'long' })} ·{' '}
                  {`${agenda.length} event${agenda.length === 1 ? '' : 's'}`}
                </p>
              </div>
            </div>
            {agenda.length ? (
              <ul className={s.agenda}>
                {agenda.map((e) => (
                  <EventRow key={e.title + e.time} e={e} withAction={day >= today} />
                ))}
              </ul>
            ) : (
              <p className={s.free}>No events to show for this day.</p>
            )}
          </section>

          <section className={s.quiz}>
            <p className={s.quizLabel}>Next exam</p>
            <div className={s.quizRow}>
              <b>{quiz.day - today}</b>
              <span>
                days to {quiz.title}
                <small>
                  {new Date(CALENDAR.year, CALENDAR.month, quiz.day).toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })} · {quiz.time}
                </small>
              </span>
            </div>
            <div className={s.quizBar}>
              <span style={{ width: `${Math.round(((15 - (quiz.day - today)) / 15) * 100)}%` }} />
            </div>
          </section>

          <section className={s.card}>
            <p className={s.cardLabel}>Next deadline</p>
            <div className={s.due}>
              <span className={s.dueIcon}>
                <ClipboardList size={18} />
              </span>
              <div>
                <strong>{nextDue.title.replace('GA', 'Graded assignment')}</strong>
                <small>
                  {new Date(CALENDAR.year, CALENDAR.month, nextDue.day).toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })} · {nextDue.time}
                </small>
              </div>
              <em>in {nextDue.day - today}d</em>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

function EventRow({ e, withAction }: { e: CalEvent; withAction: boolean }) {
  const k = KINDS.find((x) => x.key === e.kind)!;
  return (
    <li className={cx(s.row, s[`row_${e.kind}`])}>
      <span className={s.rowTime}>{e.time}</span>
      <span className={s.rowIcon}>
        <k.icon size={15} />
      </span>
      <div className={s.rowBody}>
        <strong>{e.title}</strong>
        <small>
          {k.label} · {e.course}
        </small>
      </div>
      {withAction && (e.kind === 'live' || e.kind === 'doubt') && (
        <Link href="/v2/live#schedule" className={s.rowBtn}>
          Schedule
        </Link>
      )}
    </li>
  );
}
