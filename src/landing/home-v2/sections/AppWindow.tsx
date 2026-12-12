import {
  BookOpen,
  CalendarDays,
  FileText,
  LayoutGrid,
  MessageSquare,
  Radio,
  Search,
  Trophy,
} from 'lucide-react';
import s from '../home-v2.module.css';

// A picture of the class dashboard, built in markup so it stays sharp at any size.

const SIDEBAR = [
  { icon: LayoutGrid, label: 'Overview', on: true },
  { icon: BookOpen, label: 'My courses' },
  { icon: Radio, label: 'Live classes' },
  { icon: FileText, label: 'PYQs & notes' },
  { icon: Trophy, label: 'Quiz lab' },
  { icon: MessageSquare, label: 'Community' },
];

const TILES = [
  { label: 'Term progress', value: 'Week 6', note: 'of 12 · on track' },
  { label: 'Quiz average', value: '84%', note: '+11% since Quiz 1' },
  { label: 'Next live class', value: '8:30 PM', note: 'Maths II · Eigenvalues' },
  { label: 'Study streak', value: '12 days', note: 'Longest this term' },
];

// study hours per day over six weeks
const HOURS = [2, 3, 1.5, 4, 3.5, 1, 0.5, 3, 4, 2.5, 4.5, 3, 1.5, 1, 3.5, 4, 5, 3, 2, 2.5, 1, 4, 3.5, 4.5, 5.5, 3, 2, 1.5, 4, 5, 4.5, 6, 3.5, 3, 2, 5, 5.5, 4, 6.5, 5, 3];

const COURSES = [
  { code: 'MA1002', name: 'Mathematics II', done: 72 },
  { code: 'ST1002', name: 'Statistics II', done: 81 },
  { code: 'CS1002', name: 'Programming in Python', done: 58 },
];

export default function AppWindow() {
  const max = Math.max(...HOURS);

  return (
    <div className={s.app} aria-hidden="true">
      <div className={s.appBar}>
        <span className={s.appDots}><i /><i /><i /></span>
        <span className={s.appUrl}>class.genziitian.in</span>
        <span />
      </div>

      <div className={s.appBody}>
        <aside className={s.appSide}>
          <div className={s.appWho}>
            <span className={s.appAvatar}>P</span>
            <div>
              <strong>Priya Patel</strong>
              <span>Foundation · Sept &rsquo;26</span>
            </div>
          </div>
          <span className={s.appSideLabel}>Learn</span>
          <ul>
            {SIDEBAR.map(({ icon: Icon, label, on }) => (
              <li key={label} className={on ? s.appSideOn : ''}>
                <Icon size={13} strokeWidth={2} /> {label}
              </li>
            ))}
          </ul>
        </aside>

        <div className={s.appMain}>
          <div className={s.appTop}>
            <strong>Overview</strong>
            <span className={s.appSearch}><Search size={11} strokeWidth={2.25} /> Search lectures, PYQs…</span>
            <span className={s.appCal}><CalendarDays size={11} strokeWidth={2.25} /> Quiz 2 in 9 days</span>
          </div>

          <div className={s.appTiles}>
            {TILES.map((t) => (
              <div key={t.label} className={s.appTile}>
                <span>{t.label}</span>
                <strong>{t.value}</strong>
                <em>{t.note}</em>
              </div>
            ))}
          </div>

          <div className={s.appLower}>
            <div className={s.appChart}>
              <div className={s.appChartHead}>
                <div>
                  <strong>Study hours</strong>
                  <span>Last 6 weeks</span>
                </div>
                <span className={s.appSeg}><i className={s.appSegOn}>6 weeks</i><i>Term</i></span>
              </div>
              <div className={s.appBars}>
                {HOURS.map((h, i) => (
                  <span key={i} style={{ height: `${(h / max) * 100}%` }} />
                ))}
              </div>
            </div>

            <div className={s.appCourses}>
              <strong>Courses</strong>
              <ul>
                {COURSES.map((c) => (
                  <li key={c.code}>
                    <div>
                      <span className={s.appCode}>{c.code}</span>
                      <span>{c.name}</span>
                      <b>{c.done}%</b>
                    </div>
                    <span className={s.appTrack}><i style={{ width: `${c.done}%` }} /></span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
