'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import useSWR from 'swr';
import CourseArtwork from '@/components/CourseArtwork';
import { useUserData } from '@/components/UserDataProvider';
import { courseArtwork } from '@/lib/course-artwork';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  MessagesSquare,
  Radio,
  SlidersHorizontal,
  SendHorizontal,
} from 'lucide-react';
import { Mascot, MascotSprite, type MascotName } from '@/landing/home-v3/Mascots';
import { PLAY_STORE_URL } from '@/lib/app-links';
import s from '../dashboard-v2.module.css';
import GenZie from '../GenZie';
import {
  CALENDAR,
  COUNTDOWN,
  HOURS,
  LIVE_TODAY,
  TERM,
  USER,
} from '../data';

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ');
const fetcher = async (url: string) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Request failed');
  return response.json();
};

export default function HomePage() {
  return (
    <main className={s.grid}>
        <div className={s.colLeft}>
          <ProfileCard />
          <UpcomingClasses />
        </div>
        <div className={s.colMid}>
          <CoursesStrip />
          <BannerSlider />
          <DashboardSlider />
        </div>
        <div className={s.colRight}>
          <div className={s.statPair}>
            <div className={cx(s.card, s.statLime)}>
              <b>{COUNTDOWN.value}</b>
              <span>{COUNTDOWN.label}</span>
              <small>{COUNTDOWN.sub}</small>
            </div>
            <div className={cx(s.card, s.stat)}>
              <b>{LIVE_TODAY.value}</b>
              <span>{LIVE_TODAY.label}</span>
              <small>Next at 8:30 PM</small>
            </div>
          </div>
          <HoursChart />
          <TermCalendar />
        </div>
        <AskGenZie />
    </main>
  );
}

/* ---------- top bar (removed: lives in Shell) ---------- */

/* ---------- left column ---------- */

function ProfileCard() {
  const { userData } = useUserData();
  const user = userData?.user;
  const name = user?.firstName || user?.name?.split(' ')[0] || 'learner';
  return (
    <section className={cx(s.card, s.profile)}>
      <div className={s.hello}>
        <div className={s.avatarRing}>
          <span className={s.avatarBig}>{name[0].toUpperCase()}</span>
          {user?.iitmLevel && <em className={s.levelPill}>{user.iitmLevel}</em>}
        </div>
        <div>
          <h1>
            Welcome back,
            <br />
            {name}
          </h1>
          <p className={s.mutedSm}>
            {USER.term}
          </p>
        </div>
      </div>

      <div className={s.bigStat}>
        <b>{TERM.progress}%</b>
        <span>
          Term
          <br />
          completed
        </span>
      </div>

      <div className={s.splitBar} aria-hidden>
        {TERM.parts.map((p) => (
          <i key={p.label} className={s[`tone_${p.tone}`]} style={{ flexGrow: p.value }} />
        ))}
        <i className={s.tone_rest} style={{ flexGrow: 100 - TERM.progress }} />
      </div>
      <ul className={s.splitLegend}>
        {TERM.parts.map((p) => (
          <li key={p.label}>
            <i className={s[`tone_${p.tone}`]} />
            {p.label} <b>{p.value}%</b>
          </li>
        ))}
      </ul>

      <div className={s.counters}>
        {TERM.counters.map((c) => {
          const Icon = c.icon === 'clock' ? Clock : c.icon === 'calendar' ? CalendarDays : Check;
          return (
            <div key={c.label}>
              <span className={cx(s.counterIcon, s[`chip_${c.tone}`])}>
                <Icon size={14} strokeWidth={2.25} />
              </span>
              <b>{c.value}</b>
              <small>{c.label}</small>
            </div>
          );
        })}
      </div>
    </section>
  );
}

type ScheduledClass = {
  id: string;
  title: string;
  startTime: string;
};

const classDate = new Intl.DateTimeFormat('en-IN', {
  month: 'short', day: 'numeric', weekday: 'short',
  hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata',
});

function UpcomingClasses() {
  const { data, error, isLoading } = useSWR<ScheduledClass[]>(
    '/api/events?type=class&upcoming=1',
    fetcher,
    { refreshInterval: 60_000 },
  );
  const upcoming = (data ?? []).filter(event => Date.parse(event.startTime) > Date.now());

  return (
    <section className={s.card} aria-labelledby="home-upcoming-classes">
      <div className={s.cardHead}>
        <h2 id="home-upcoming-classes">Upcoming classes</h2>
        <Link href="/calendar" className={s.circleLine} aria-label="Open class calendar"><CalendarDays size={16} /></Link>
      </div>
      {upcoming.length ? (
        <ul className={s.classList}>
          {upcoming.map(event => (
            <li key={event.id}>
              <Radio size={16} aria-hidden="true" />
              <div>
                <strong title={event.title}>{event.title}</strong>
                <time dateTime={event.startTime}>{classDate.format(new Date(event.startTime))} IST</time>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className={s.homeEmpty}>
          {isLoading ? 'Loading classes…' : error ? 'Could not load upcoming classes.' : 'No upcoming classes are scheduled.'}
        </p>
      )}
    </section>
  );
}

/* ---------- middle column ---------- */

function CoursesStrip() {
  const { data, isLoading, error } = useSWR<{
    id: string;
    name: string;
    subject?: string;
    teacherName?: string;
    bannerUrl?: string;
    academicTerm?: string;
    enrollmentType?: string;
    isExpired?: boolean;
    isDemo?: boolean;
  }[]>('/api/courses', fetcher, { revalidateOnFocus: false });
  const courses = Array.isArray(data) ? data.filter(course => !course.isExpired) : [];
  const track = useRef<HTMLDivElement>(null);
  const nudge = (dir: 1 | -1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * (el.clientWidth / 2), behavior: 'smooth' });
  };

  return (
    <section className={s.darkCard}>
      <div className={s.cardHead}>
        <h2>Your courses</h2>
        <div className={s.headActions}>
          {courses.length > 1 && <><button type="button" className={s.circleDark} aria-label="Previous courses" onClick={() => nudge(-1)}>
            <ChevronLeft size={16} />
          </button>
          <button type="button" className={s.circleDark} aria-label="Next courses" onClick={() => nudge(1)}>
            <ChevronRight size={16} />
          </button></>}
          <Link href="/courses" className={s.ghostDark}>View all</Link>
        </div>
      </div>
      {courses.length > 0 ? <div className={s.courseTrack} ref={track}>
        {courses.map(course => (
          <Link key={course.id} href={`/courses/${course.id}`} className={s.course}>
            <CourseArtwork src={courseArtwork(course, course.enrollmentType === 'FREE' || course.isDemo)} className={s.courseImage} />
            <div className={s.courseCopy}>
              <h3>{course.name}</h3>
              {course.teacherName && <p>{course.teacherName}</p>}
            </div>
          </Link>
        ))}
      </div> : (
        <p className={s.courseEmpty}>
          {isLoading ? 'Loading courses…' : error ? 'Could not load courses.' : 'Your enrolled courses will appear here.'}
        </p>
      )}
    </section>
  );
}

const SLIDES = [
  { title: 'Live classroom', description: 'Join classes and doubt sessions.', href: '/live', icon: Radio },
  { title: 'Your calendar', description: 'See classes, deadlines, and quizzes.', href: '/calendar', icon: CalendarDays },
  { title: 'Community', description: 'Join your course group or start a discussion.', href: '/community', icon: MessagesSquare },
];

function DashboardSlider() {
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index];
  const move = (step: number) => setIndex(current => (current + step + SLIDES.length) % SLIDES.length);

  return (
    <section className={s.sliderBar} aria-roledescription="carousel" aria-label="Dashboard shortcuts">
      <div aria-live="polite">
        <Link href={slide.href} className={s.sliderLink}>
          <span className={s.sliderIcon}><slide.icon size={20} aria-hidden="true" /></span>
          <div className={s.sliderCopy}>
            <h2>{slide.title}</h2>
            <p>{slide.description}</p>
          </div>
          <ArrowUpRight size={17} aria-hidden="true" className={s.sliderArrow} />
        </Link>
      </div>
      <div className={s.sliderControls}>
        <span>{index + 1} / {SLIDES.length}</span>
        <button type="button" aria-label="Previous shortcut" onClick={() => move(-1)}><ChevronLeft size={17} /></button>
        <button type="button" aria-label="Next shortcut" onClick={() => move(1)}><ChevronRight size={17} /></button>
      </div>
    </section>
  );
}

const BANNERS: {
  tone: 'lime' | 'cobalt' | 'coral' | 'ink';
  mascot: MascotName;
  kicker: string;
  title: string;
  body: string;
  cta: string;
  href: string;
  external?: boolean;
}[] = [
  {
    tone: 'lime',
    mascot: 'spark',
    kicker: 'Important',
    title: 'Quiz 2 revision schedule is out',
    body: 'Two revision lives per subject, plus a PYQ drill the night before.',
    cta: 'See the schedule',
    href: '/v2/calendar',
  },
  {
    tone: 'cobalt',
    mascot: 'gz',
    kicker: 'Sept term',
    title: 'Enrolments for the Sept term are open',
    body: 'Qualifier, Foundation and Diploma batches start on 15 Sept.',
    cta: 'Browse courses',
    href: '/courses/explore',
  },
  {
    tone: 'coral',
    mascot: 'doodle',
    kicker: '1:1 Program',
    title: 'Stuck on one subject? Get your own tutor',
    body: 'Book a free 15-minute call. Classes at times you choose.',
    cta: 'Book a free slot',
    href: '/one-to-one',
  },
  {
    tone: 'ink',
    mascot: 'topper',
    kicker: 'Android app',
    title: 'Your whole degree, in your pocket',
    body: 'Live classes, recordings, notes and PYQs on your phone.',
    cta: 'Get it on Google Play',
    href: PLAY_STORE_URL,
    external: true,
  },
];

/** Announcement banners. Rotates every 6 seconds, pauses on hover or focus. */
function BannerSlider() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % BANNERS.length), 6000);
    return () => window.clearInterval(id);
  }, [paused]);
  const b = BANNERS[index];
  const move = (step: number) => setIndex((i) => (i + step + BANNERS.length) % BANNERS.length);

  return (
    <section
      className={cx(s.banner, s[`banner_${b.tone}`])}
      aria-roledescription="carousel"
      aria-label="Announcements"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <MascotSprite />
      <div key={index} className={s.bannerSlide} aria-live="polite">
        <div className={s.bannerCopy}>
          <span className={s.bannerKicker}>{b.kicker}</span>
          <h2>{b.title}</h2>
          <p>{b.body}</p>
          <Link
            href={b.href}
            className={s.bannerCta}
            {...(b.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          >
            {b.cta} <ArrowRight size={15} />
          </Link>
        </div>
        <Mascot name={b.mascot} className={s.bannerMascot} />
      </div>
      <div className={s.bannerNav}>
        <div className={s.bannerDots} role="tablist" aria-label="Choose announcement">
          {BANNERS.map((x, i) => (
            <button
              key={x.title}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={x.title}
              className={cx(i === index && s.dotOn)}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
        <div className={s.bannerArrows}>
          <button type="button" aria-label="Previous announcement" onClick={() => move(-1)}><ChevronLeft size={16} /></button>
          <button type="button" aria-label="Next announcement" onClick={() => move(1)}><ChevronRight size={16} /></button>
        </div>
      </div>
    </section>
  );
}

const GENZIE_TOPICS = ['Live class link', 'Can’t open a course', 'Payment or refund', 'Talk to a person'];

/** Mini chat box. GenZie itself runs in the chat panel, so every question opens that panel. */
function AskGenZie() {
  const { userData } = useUserData();
  const role = userData?.user?.role;
  const name = (userData?.user?.name || '').split(' ')[0];
  const [text, setText] = useState('');
  if (role !== 'STUDENT' && role !== 'MANAGER') return null;

  const open = () => {
    if (role === 'STUDENT') window.dispatchEvent(new Event('genie:open'));
    else window.location.href = '/support';
    setText('');
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    open();
  };

  return (
    <section className={s.chat} aria-labelledby="home-genzie">
      <div className={s.chatHead}>
        <GenZie size={56} />
        <div>
          <h2 id="home-genzie">Ask GenZie</h2>
          <p><i className={s.chatOnline} /> Online · replies in seconds</p>
        </div>
      </div>
      <div className={s.chatBody}>
        <div className={s.chatBubble}>
          Hi {name || 'there'}, I’m GenZie. I can help with classes, course access, payments and support. What do you need?
        </div>
        <div className={s.chatChips}>
          {GENZIE_TOPICS.map((t) => (
            <button key={t} type="button" onClick={open}>{t}</button>
          ))}
        </div>
      </div>
      <form className={s.chatForm} onSubmit={submit}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type your question…"
          aria-label="Ask GenZie"
        />
        <button type="submit" aria-label="Send to GenZie"><SendHorizontal size={18} /></button>
      </form>
    </section>
  );
}

/* ---------- right column ---------- */

function HoursChart() {
  const peak = HOURS.reduce((a, b) => (b.h > a.h ? b : a));
  const [hover, setHover] = useState(peak.day);
  const max = 6;
  const fmt = (h: number) => `${Math.floor(h)}h ${Math.round((h % 1) * 60)}m`;

  return (
    <section className={s.card}>
      <div className={s.cardHead}>
        <div>
          <h2>Study hours</h2>
          <p className={s.mutedSm}>
            <span className={s.up}>+12%</span> than last week
          </p>
        </div>
        <button type="button" className={s.iconBtnSoft} aria-label="Filter">
          <SlidersHorizontal size={15} />
        </button>
      </div>
      <div className={s.hours}>
        <div className={s.hoursAxis}>
          {[6, 4, 2, 0].map((t) => (
            <span key={t}>{t}h</span>
          ))}
        </div>
        <div className={s.hoursBars} onMouseLeave={() => setHover(peak.day)}>
          {HOURS.map((d) => (
            <div key={d.day} className={s.hourCol} onMouseEnter={() => setHover(d.day)}>
              <div className={s.hourTrack}>
                <div
                  className={cx(s.hourBar, d.day === hover && s.hourOn)}
                  style={{ height: `${(d.h / max) * 100}%` }}
                >
                  {d.day === hover && <em>{fmt(d.h)}</em>}
                  <i />
                </div>
              </div>
              <small>{d.day}</small>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function TermCalendar() {
  const { year, month, today, live, due, quiz } = CALENDAR;
  const first = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const prevDays = new Date(year, month, 0).getDate();
  const cells: { d: number; out?: boolean }[] = [];
  for (let i = first - 1; i >= 0; i--) cells.push({ d: prevDays - i, out: true });
  for (let d = 1; d <= days; d++) cells.push({ d });
  for (let d = 1; cells.length % 7; d++) cells.push({ d, out: true });
  const monthName = new Date(year, month, 1).toLocaleString('en-IN', { month: 'long' });

  return (
    <section className={s.card}>
      <div className={s.cardHead}>
        <div>
          <p className={s.mutedSm}>Term schedule</p>
          <h2>
            {monthName} {year}
          </h2>
        </div>
        <Link href="/v2/calendar" className={s.circleLine} aria-label="Open calendar">
          <ArrowUpRight size={16} />
        </Link>
      </div>
      <div className={s.cal}>
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((w, i) => (
          <span key={i} className={s.calHead}>
            {w}
          </span>
        ))}
        {cells.map((c, i) => {
          const mark = c.out
            ? null
            : quiz.includes(c.d)
              ? 'quiz'
              : live.includes(c.d)
                ? 'live'
                : due.includes(c.d)
                  ? 'due'
                  : null;
          return (
            <span
              key={i}
              className={cx(
                s.calDay,
                c.out && s.calOut,
                !c.out && c.d === today && s.calToday,
                mark === 'quiz' && s.calQuiz,
              )}
            >
              {c.d}
              {mark && mark !== 'quiz' && <i className={s[`dot_${mark}`]} />}
            </span>
          );
        })}
      </div>
      <div className={s.legend}>
        <span><i className={s.dot_live} /> Live class</span>
        <span><i className={s.dot_due} /> GA due</span>
        <span><i className={s.legendQuiz} /> Quiz</span>
      </div>
    </section>
  );
}
