'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Bookmark, CalendarDays, Check, Clock, FileText, MessageCircleQuestion, Radio, Search, Video } from 'lucide-react';
import u from '../ui.module.css';
import s from './live.module.css';
import { ATTENDANCE, COURSE_TONE, LIVE_AGENDA, LIVE_CLOCK, LIVE_NOW, RECORDINGS_V2, SCHEDULE, type LiveSlot } from '../data';
import { Avatar, PageHead, Seg, cx } from '../ui';

const COURSE_FILTER = ['All', 'Maths II', 'Statistics II', 'Python', 'English II'] as const;
const WEEKS = ['This week', 'Next week'] as const;

const dur = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ''}` : `${m}m`);

export default function LivePage() {
  const [week, setWeek] = useState<(typeof WEEKS)[number]>('This week');
  const [saved, setSaved] = useState<string[]>([]);
  const [course, setCourse] = useState<(typeof COURSE_FILTER)[number]>('All');
  const [q, setQ] = useState('');

  const days = SCHEDULE.find((w) => w.week === week)!.days;
  const recs = RECORDINGS_V2.filter(
    (r) => (course === 'All' || r.course === course) && r.title.toLowerCase().includes(q.trim().toLowerCase()),
  );
  const pct = Math.round((LIVE_CLOCK.elapsed / LIVE_CLOCK.total) * 100);
  const rate = Math.round((ATTENDANCE.attended / ATTENDANCE.held) * 100);

  return (
    <div className={u.wrap}>
      <PageHead title="Live classes" sub="Find your class schedule, doubt rooms and recordings. Showing sample sessions.">
        <Link href="/v2/calendar" className={s.ghost}>
          <CalendarDays size={15} /> View calendar
        </Link>
      </PageHead>

      {/* ---------- now + attendance ---------- */}
      <div className={s.top}>
        <section className={s.now} aria-label="Live now">
          <div className={s.nowMain}>
            <div className={s.nowMeta}>
              <span className={s.livePill}>
                <i /> Live
              </span>
              <span>{LIVE_NOW.course}</span>
              <span className={s.clock}>
                <Clock size={13} /> {LIVE_CLOCK.elapsed} of {LIVE_CLOCK.total} min
              </span>
            </div>
            <h2>{LIVE_NOW.title}</h2>
            <div className={s.teacher}>
              <Avatar name={LIVE_NOW.teacher} tone="cobalt" size={32} />
              <div>
                <strong>{LIVE_NOW.teacher}</strong>
                <small>Instructor</small>
              </div>
            </div>
            <div className={s.nowActions}>
              <Link href="/live" className={s.join}>
                <Radio size={16} /> Open live classroom
              </Link>
              <Link href="/courses" className={s.darkGhost}>
                <FileText size={15} /> Course notes
              </Link>
              <span className={s.watching}>
                <span className={s.faces} aria-hidden>
                  {['R', 'A', 'S'].map((n) => (
                    <i key={n}>{n}</i>
                  ))}
                </span>
                {LIVE_NOW.watching} in class
              </span>
            </div>
          </div>

          <div className={s.nowSide}>
            <p className={s.sideLabel}>In this class</p>
            <ol className={s.agenda}>
              {LIVE_AGENDA.map((a) => (
                <li key={a.label} className={s[`ag_${a.state}`]}>
                  <i>{a.state === 'done' && <Check size={11} strokeWidth={3} />}</i>
                  {a.label}
                  {a.state === 'now' && <em>Now</em>}
                </li>
              ))}
            </ol>
            <div className={s.bar} role="progressbar" aria-label="Class progress" aria-valuenow={pct}>
              <span style={{ width: `${pct}%` }} />
            </div>
          </div>
        </section>

        <section className={s.attend} aria-label="Attendance">
          <div className={s.attendHead}>
            <h2>Attendance</h2>
            <span className={s.streak}>{ATTENDANCE.streak} week streak</span>
          </div>
          <div className={s.attendBig}>
            <b>{rate}%</b>
            <span>
              {ATTENDANCE.attended} of {ATTENDANCE.held} classes
              <br />
              attended this term
            </span>
          </div>
          <div className={s.weeks} aria-label="Attendance by week">
            {ATTENDANCE.weeks.map((w, i) => (
              <span key={i} className={s[`wk_${w}`]} title={`Week ${i + 1}`}>
                {i + 1}
              </span>
            ))}
          </div>
          <ul className={s.legend}>
            <li>
              <i className={s.wk_a} /> Attended
            </li>
            <li>
              <i className={s.wk_m} /> Missed
            </li>
            <li>
              <i className={s.wk_n} /> Coming
            </li>
          </ul>
        </section>
      </div>

      {/* ---------- schedule ---------- */}
      <section className={s.card} id="schedule">
        <div className={s.cardHead}>
          <div>
            <h2>Schedule</h2>
            <p className={s.sub}>All times are in IST.</p>
          </div>
          <Seg label="Week" options={WEEKS} value={week} onChange={setWeek} />
        </div>

        <div className={s.days}>
          {days.map((day) => (
            <div key={day.date} className={s.day}>
              <div className={s.dayLabel}>
                <strong>{day.label}</strong>
                <small>{day.date}</small>
              </div>
              <ul className={s.slots}>
                {day.slots.map((slot) => (
                  <Slot
                    key={slot.title}
                    slot={slot}
                    on={saved.includes(slot.title)}
                    toggle={() =>
                      setSaved((sessions) =>
                        sessions.includes(slot.title)
                          ? sessions.filter((title) => title !== slot.title)
                          : [...sessions, slot.title],
                      )
                    }
                  />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- recordings ---------- */}
      <section className={s.card}>
        <div className={s.cardHead}>
          <div>
            <h2>Recordings</h2>
            <Link href="/courses" className={s.libraryLink}>
              Browse course videos <ArrowUpRight size={14} />
            </Link>
          </div>
          <div className={s.recTools}>
            <label className={cx(u.searchField, s.recSearch)}>
              <Search size={15} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search recordings" aria-label="Search recordings" />
            </label>
            <Seg label="Course" options={COURSE_FILTER} value={course} onChange={setCourse} />
          </div>
        </div>

        {recs.length ? (
          <div className={s.recGrid}>
            {recs.map((r) => (
              <article key={r.title} className={s.rec}>
                <div className={cx(s.thumb, s[`th_${COURSE_TONE[r.course]}`])}>
                  <span className={s.thWeek}>W{r.week}</span>
                  <span className={s.videoIcon} aria-hidden="true">
                    <Video size={18} />
                  </span>
                  <em>{r.length}</em>
                  {r.watched > 0 && r.watched < 100 && (
                    <span className={s.thBar}>
                      <span style={{ width: `${r.watched}%` }} />
                    </span>
                  )}
                </div>
                <div className={s.recBody}>
                  <strong>{r.title}</strong>
                  <small>
                    {r.course} · {r.date}
                  </small>
                </div>
                {r.watched === 100 && (
                  <span className={s.done}>
                    <Check size={12} strokeWidth={3} /> Watched
                  </span>
                )}
                {r.watched > 0 && r.watched < 100 && <span className={s.resume}>{r.watched}% watched</span>}
              </article>
            ))}
          </div>
        ) : (
          <p className={s.empty}>No recordings match. Try another course or search.</p>
        )}
      </section>
    </div>
  );
}

function Slot({ slot, on, toggle }: { slot: LiveSlot; on: boolean; toggle: () => void }) {
  const tone = COURSE_TONE[slot.course];
  return (
    <li className={cx(s.slot, slot.status === 'now' && s.slotNow, slot.status === 'done' && s.slotDone)}>
      <span className={s.time}>
        {slot.time}
        <small>{dur(slot.mins)}</small>
      </span>
      <i className={cx(s.rail, s[`rail_${tone}`])} />
      <div className={s.slotBody}>
        <strong>{slot.title}</strong>
        <small>
          {slot.course} · {slot.teacher}
        </small>
      </div>
      <span className={cx(s.kind, slot.kind === 'doubt' && s.kindDoubt)}>
        {slot.kind === 'doubt' ? <MessageCircleQuestion size={13} /> : <Radio size={13} />}
        {slot.kind === 'doubt' ? 'Doubt room' : 'Live class'}
      </span>
      {slot.status === 'now' ? (
        <Link href="/live" className={s.slotJoin}>
          Open live
        </Link>
      ) : slot.status === 'done' ? (
        <span className={s.slotWatch}><Check size={12} /> Ended</span>
      ) : (
        <button type="button" className={cx(s.remind, on && s.remindOn)} aria-pressed={on} onClick={toggle}>
          <Bookmark size={14} fill={on ? 'currentColor' : 'none'} />
          {on ? 'Saved' : 'Save'}
        </button>
      )}
    </li>
  );
}
