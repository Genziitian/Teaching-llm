'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Users, Play, Check, Heart, Menu, Minus, Plus, X } from 'lucide-react';
import s from './home-v3.module.css';
import { Mascot, MascotSprite } from './Mascots';
import FounderBanner from './FounderBanner';
import Image from 'next/image';
import StudyScene from './StudyScene';
import DotWordmark from './DotWordmark';
import { useAuth } from '@/landing/context/AuthContext';
import { usePathname } from 'next/navigation';
import { PLAY_STORE_URL } from '@/lib/app-links';
import {
  APP_FEATURES,
  COMPARE,
  FAQ,
  FOOTER_COLS,
  FOOTER_SOCIAL,
  LEVELS,
  NAV_LINKS,
  ONE_FACTS,
  ONE_PLANS,
  REVIEWS,
  REVISION_CHIPS,
  STATS,
  TERM_CHIPS,
  WEEKDAY,
  YOUTUBE_URL,
} from './content';

const loginHref = process.env.NODE_ENV === 'development' ? '/login?next=%2Fv2' : '/login';

export type Tone = 'lime' | 'coral' | 'cobalt' | 'ink';

/** Every mascot's pupils turn toward the pointer. One listener, one frame per move. */
export function useEyes() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    let x = 0;
    let y = 0;
    const update = () => {
      frame = 0;
      document.querySelectorAll<SVGSVGElement>('svg[data-eyes]').forEach((svg) => {
        const r = svg.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        const dx = x - (r.left + r.width / 2);
        const dy = y - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy) || 1;
        svg.style.setProperty('--px', `${((dx / d) * 3).toFixed(2)}px`);
        svg.style.setProperty('--py', `${((dy / d) * 3).toFixed(2)}px`);
      });
    };
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(frame);
    };
  }, []);
}

/** Sections fade up the first time they scroll into view. */
export function useReveal() {
  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>(`.${s.reveal}`);
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add(s.shown));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add(s.shown);
            io.unobserve(e.target);
          }
        }),
      { rootMargin: '0px 0px -10% 0px' },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

export function Frame({
  id,
  tone,
  next,
  last,
  children,
}: {
  id?: string;
  tone: Tone;
  next?: { label: string; tone: Tone; href: string };
  last?: boolean;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`${s.frame} ${s[`f_${tone}`]} ${last ? s.frameLast : ''}`}>
      <div className={`${s.canvas} ${last ? s.canvasLast : ''}`}>{children}</div>
      {next && (
        <a href={next.href} className={`${s.tab} ${s[`t_${next.tone}`]}`}>
          {next.label}
        </a>
      )}
    </section>
  );
}

function PlayBadge({ className = '' }: { className?: string }) {
  return (
    <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" className={`${s.play} ${className}`} aria-label="Download the app on Google Play">
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 2.5v19l10-9.5z" fill="#c6f432" />
        <path d="M4 2.5l13 7.3-3 2.7z" fill="#fff" />
        <path d="M4 21.5l13-7.3-3-2.7z" fill="#2546f5" />
        <path d="M17 9.8l3.5 2-3.5 2.2-3-2.5z" fill="#ff6b4a" />
      </svg>
      <span>
        <small>Download app</small>
        <b>Google Play</b>
      </span>
    </a>
  );
}

function YouTubeIcon() {
  return (
    <svg width="24" height="17" viewBox="0 0 24 17" aria-hidden="true" className={s.yt}>
      <rect width="24" height="17" rx="4.5" fill="#ff0033" />
      <path d="M9.6 4.6v7.8l6.6-3.9z" fill="#fff" />
    </svg>
  );
}

export function Nav() {
  const { user } = useAuth();
  const pathname = usePathname();
  const currentPage = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`) ||
    (href === '/explore/courses' && pathname.startsWith('/checkout/')) ||
    (href === '/one-to-one' && pathname === '/1-on-1');
  const account = user ? { href: '/dashboard', label: 'Dashboard' } : { href: loginHref, label: 'Log in' };
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // The site sets overflow-x: hidden on html and body, which turns them into scroll containers and
  // stops position: sticky. `clip` still hides sideways overflow without that side effect.
  useEffect(() => {
    const els = [document.documentElement, document.body];
    const saved = els.map((el) => [el.style.overflowX, el.style.overflowY] as const);
    els.forEach((el) => {
      el.style.overflowX = 'clip';
      el.style.overflowY = 'visible';
    });
    return () =>
      els.forEach((el, i) => {
        el.style.overflowX = saved[i][0];
        el.style.overflowY = saved[i][1];
      });
  }, []);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <header className={`${s.nav} ${scrolled ? s.navScrolled : ''}`}>
      <a href="/" className={s.logo} aria-label="Gen-Z IITian home">
        <Mascot name="gz" size={30} />
        Gen-Z IITian
      </a>
      <nav className={s.navMid} aria-label="Primary">
        {NAV_LINKS.map((l) => (
          <a key={l.href} href={l.href} aria-current={currentPage(l.href) ? 'page' : undefined}>
            {l.label}
          </a>
        ))}
      </nav>
      <div className={s.navRight}>
        <a href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer" className={s.ytBtn} aria-label="Gen-Z IITian on YouTube">
          <YouTubeIcon />
        </a>
        <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" className={s.ytBtn} aria-label="Download the app on Google Play">
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 2.5v19l10-9.5z" fill="#2546f5" />
            <path d="M4 2.5l13 7.3-3 2.7z" fill="#c6f432" />
            <path d="M4 21.5l13-7.3-3-2.7z" fill="#ff6b4a" />
            <path d="M17 9.8l3.5 2-3.5 2.2-3-2.5z" fill="#141414" />
          </svg>
        </a>
        <a href={account.href} className={`${s.pill} ${s.hideSm}`}>
          {account.label}
        </a>
        <button
          type="button"
          className={s.menuBtn}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
      {open && (
        <div className={s.sheet}>
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} aria-current={currentPage(l.href) ? 'page' : undefined} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
          <a href={account.href}>{account.label}</a>
        </div>
      )}
    </header>
  );
}

export function Faq({ items = FAQ }: { items?: { q: string; a: string }[] }) {
  const [open, setOpen] = useState(0);
  return (
    <div className={s.faqList}>
      {items.map((f, i) => {
        const on = open === i;
        return (
          <div key={f.q} className={`${s.faq} ${on ? s.faqOpen : ''}`}>
            <button type="button" aria-expanded={on} onClick={() => setOpen(on ? -1 : i)}>
              <span>{f.q}</span>
              {on ? <Minus size={18} /> : <Plus size={18} />}
            </button>
            {on && <p>{f.a}</p>}
          </div>
        );
      })}
    </div>
  );
}

function Reviews() {
  const track = useRef<HTMLDivElement>(null);
  const move = (dir: number) => {
    const el = track.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 320) + 14), behavior: 'smooth' });
  };
  return (
    <>
      <div className={`${s.headRow} ${s.headCenter}`}>
        <h2 className={s.h2}>
          From people who sat <br />
          the same exams.
        </h2>
        <div className={s.arrows}>
          <button type="button" aria-label="Previous reviews" onClick={() => move(-1)}>
            <ArrowLeft size={18} />
          </button>
          <button type="button" aria-label="Next reviews" onClick={() => move(1)}>
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
      <div className={s.slider} ref={track}>
        {REVIEWS.map((r) => (
          <figure key={r.name} className={`${s.card} ${s.review}`}>
            <div className={s.stars} aria-label="5 out of 5">
              ★★★★★
            </div>
            <blockquote>“{r.text}”</blockquote>
            <figcaption>
              <span className={s.avatar}>{r.name[0]}</span>
              <b>{r.name}</b>
              <span>{r.role}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </>
  );
}

type Artwork = 'laptop' | 'books' | 'high-five' | 'desk' | 'mascot';

export default function HomeV3({ artwork = 'laptop' }: { artwork?: Artwork }) {
  useEyes();
  useReveal();
  const { profile } = useAuth();
  const firstName = (profile?.full_name || '').trim().split(/\s+/)[0] || 'Sriram';

  return (
    <div className={`${s.page} ${s.premium}`}>
      <MascotSprite />
      <Nav />

      <section className={`${s.frame} ${s.f_lime} ${s.cover}`}>
        <div className={`${s.canvas} ${s.intro}`}>
          <div className={s.pitch}>
            <span className={s.kicker}>For IIT Madras BS students</span>
            <h1>
              Clear every term <Mascot name="gz" className={s.inline} /><br />
              of your IIT degree.<br />
              <em>One week at a time.</em>
            </h1>
            <p>Live classes, past papers and guidance from mentors who’ve cleared your courses.</p>
            <div className={s.actions}>
              <a href="#courses">Explore courses <ArrowRight size={20} /></a>
              <a href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer">
                <Play size={16} fill="currentColor" /> Free lectures
              </a>
            </div>
          </div>
          <div className={s.scene}>
            {artwork === 'mascot' ? <StudyScene /> : (
              <Image
                src={`/landing-assets/hero-${artwork}.webp`}
                alt=""
                width={1448}
                height={1086}
                sizes="(max-width: 850px) min(78vw, 380px), (max-width: 1500px) 42vw, 620px"
                priority
              />
            )}
            {artwork === 'laptop' && (
              <span className={s.laptopBrand} aria-hidden="true">Gen-Z<br />IITian</span>
            )}
          </div>
        </div>
        <dl className={s.metrics}>
          {STATS.map(({value,label}, i) => {
            const Icon = [Users, BookOpen, Play][i];
            return (
              <div key={label}>
                <dt><Icon size={22} aria-hidden />{label}</dt>
                <dd>{value}</dd>
              </div>
            );
          })}
        </dl>
      </section>

      <FounderBanner />

      {/* ---------- Courses ---------- */}
      <Frame id="courses" tone="coral" next={{ label: 'How it works', tone: 'cobalt', href: '#how' }}>
        <div className={s.reveal}>
          <div className={`${s.headRow} ${s.headCenter}`}>
            <div>
              <h2 className={s.h2}>Choose your level</h2>
              <p className={s.sub}>Find a full term, a single subject or help with a project.</p>
            </div>
            <a href="/explore/courses" className={s.pill}>
              All courses <ArrowRight size={15} />
            </a>
          </div>
          <div className={`${s.grid} ${s.g4}`}>
            {LEVELS.map((l) => (
              <article key={l.title} className={`${s.card} ${s.level} ${l.featured ? s.dark : ''}`}>
                <Mascot name={l.mascot} size={56} className={s.hop} />
                <span className={s.tag}>{l.tag}</span>
                <h3>{l.title}</h3>
                <p>{l.subjects}</p>
                <ul>
                  {l.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
                <div className={s.price}>
                  <small>{l.priceLabel}</small>
                  <b>{l.price}</b>
                </div>
                <a href={`/explore/courses?level=${l.title === "Diploma" || l.title === "Projects" ? "DIPLOMA" : l.title}`} className={`${s.pill} ${s.pillLime} ${s.pillFull}`}>
                  Explore {l.title} <ArrowRight size={15} />
                </a>
              </article>
            ))}
          </div>
        </div>
      </Frame>

      {/* ---------- How it works ---------- */}
      <Frame id="how" tone="cobalt" next={{ label: 'Why us', tone: 'lime', href: '#why' }}>
        <div className={s.reveal}>
          <h2 className={s.h2}>
            One plan <Mascot name="gz" className={s.inline} /> from week 0 to exam day.
          </h2>
          <p className={s.sub}>Every course runs on the same plan, timed to the official IITM calendar. You always know what to do this week.</p>
          <div className={s.plan}>
            <div className={s.stage}>
              <small>Week 0</small>
              <b>Your subject blueprint</b>
              <p>A week-by-week plan for every subject: what to watch, what to practise, and which topics carry the most marks.</p>
            </div>
            <div className={`${s.stage} ${s.stageBig}`}>
              <small>Weeks 1–12 · Every day</small>
              <b>Learn it live, then practise it</b>
              <div className={s.chips}>
                {TERM_CHIPS.map((c) => (
                  <span key={c}>
                    <i />
                    {c}
                  </span>
                ))}
              </div>
              <div className={s.today}>
                <div className={s.todayHead}>
                  <Mascot name="gz" size={30} /> A typical weekday
                </div>
                {WEEKDAY.map((w) => (
                  <div key={w.time} className={s.todayRow}>
                    <em>{w.time}</em>
                    <span>{w.label}</span>
                    {w.live && <b className={s.liveTag}>Live</b>}
                  </div>
                ))}
              </div>
            </div>
            <div className={s.stage}>
              <small>Before every quiz</small>
              <b>Topic-wise PYQs, last 5+ years</b>
              <p>Previous-year questions sorted by week and topic, with worked solutions, plus short notes for the night before.</p>
            </div>
            <div className={s.stage}>
              <small>End term</small>
              <b>The revision sprint</b>
              <div className={s.chips}>
                {REVISION_CHIPS.map((c) => (
                  <span key={c}>
                    <i />
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Frame>

      {/* ---------- Why us ---------- */}
      <Frame id="why" tone="lime" next={{ label: '1:1 Program', tone: 'cobalt', href: '#one' }}>
        <div className={s.reveal}>
          <h2 className={s.h2}>
            Why students <Mascot name="spark" className={s.inline} /> switch to us.
          </h2>
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th />
                  <th className={s.us}>Gen-Z IITian</th>
                  <th>YouTube</th>
                  <th>Other courses</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE.map((r) => (
                  <tr key={r.feature}>
                    <td>{r.feature}</td>
                    {[r.us, r.yt, r.others].map((v, i) => (
                      <td key={i} className={i === 0 ? s.us : ''}>
                        {v ? <Check size={18} strokeWidth={3} className={s.yes} aria-label="Yes" /> : <span className={s.no} aria-label="No">—</span>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Frame>

      {/* ---------- 1:1 Program ---------- */}
      <Frame id="one" tone="cobalt" next={{ label: 'Feedback', tone: 'coral', href: '#feedback' }}>
        <div className={s.reveal}>
          <div className={s.one}>
            <div>
              <h2 className={s.h2}>
                One student. <br />
                One teacher. <br />
                Your syllabus.
              </h2>
              <p className={s.sub}>Zero distraction, zero shared focus. Complete accountability, just like your own home tutor.</p>
              <div className={`${s.ctas} ${s.ctasLeft}`}>
                <a href="/one-to-one" className={`${s.pill} ${s.pillLime} ${s.pillLg}`}>
                  Book a free 15-min slot <ArrowRight size={16} />
                </a>
                <a href="/one-to-one" className={`${s.pill} ${s.pillLg}`}>
                  Request a call
                </a>
              </div>
            </div>
            <div className={s.facts}>
              {ONE_FACTS.map((f) => (
                <div key={f.small}>
                  <b>{f.big}</b>
                  <span>{f.small}</span>
                </div>
              ))}
            </div>
          </div>
          <div className={`${s.grid} ${s.g3}`}>
            {ONE_PLANS.map((p) => (
              <div key={p.title} className={`${s.card} ${p.featured ? s.dark : ''}`}>
                <span className={`${s.tag} ${p.featured ? s.tagLime : ''}`}>{p.tag}</span>
                <h3>{p.title}</h3>
                <ul>
                  {p.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className={s.fine}>Fees depend on your subjects and class count. Support shares a plan and quote after one short call.</p>
        </div>
      </Frame>

      {/* ---------- Feedback ---------- */}
      <Frame id="feedback" tone="coral" next={{ label: 'FAQ', tone: 'ink', href: '#faq' }}>
        <div className={s.reveal}>
          <Reviews />
        </div>
      </Frame>

      {/* ---------- FAQ ---------- */}
      <Frame id="faq" tone="ink" next={{ label: 'Get the app', tone: 'lime', href: '#app' }}>
        <div className={`${s.reveal} ${s.faqWrap}`}>
          <h2 className={s.h2}>Questions, answered.</h2>
          <Faq />
        </div>
      </Frame>

      {/* ---------- App ---------- */}
      <Frame id="app" tone="lime" last>
        <div className={`${s.reveal} ${s.pocket}`}>
          <div>
            <h2 className={s.h2}>
              Your whole degree, <br />
              in your pocket. <Mascot name="gz" className={s.inline} />
            </h2>
            <p className={s.sub}>
              Join tonight’s live class from the bus. Rewind a recording in the canteen. Revise PYQs in the queue. Ask GenZie at
              2 am.
            </p>
            <div className={s.feats}>
              {APP_FEATURES.map((f) => (
                <span key={f}>{f}</span>
              ))}
            </div>
            <div className={`${s.ctas} ${s.ctasLeft}`}>
              <PlayBadge className={s.playLg} />
              <a href="/explore/courses" className={`${s.pill} ${s.pillLime} ${s.pillLg}`}>
                Browse courses <ArrowRight size={16} />
              </a>
            </div>
            <p className={s.fine}>Free to download. Same account on web and app.</p>
          </div>
          <div className={s.phone} aria-hidden="true">
            <div className={s.screen}>
              <div className={s.hi}>Hi {firstName}</div>
              <div className={s.liveCard}>
                <i>● LIVE</i>
                <b>Maths II · Eigenvalues</b>
                <span>Join now · 212 in class</span>
              </div>
              <div className={s.row}>
                <span>GA week 4</span>
                <b>due Sun</b>
              </div>
              <div className={s.row}>
                <span>Quiz 1</span>
                <b>in 6 days</b>
              </div>
              <div className={s.row}>
                <span>Stats II · PYQ set 3</span>
                <b>62%</b>
              </div>
              <div className={s.ask}>
                <Mascot name="gz" size={22} /> Ask GenZie anything…
              </div>
            </div>
          </div>
        </div>

      </Frame>

      <FounderBanner founder />
      <SiteFooter />
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className={s.footer}>
      <div className={s.footTop}>
        <div className={s.footBrand}>
          <a href="/" className={s.footLogo}>
            <Mascot name="gz" size={34} /> Gen-Z IITian
          </a>
          <p>
            Live classes, notes, PYQs and mentors for IIT Madras BS students. Independent, and not affiliated with IIT
            Madras.
          </p>
          <PlayBadge />
          <div className={s.footSocial}>
            {FOOTER_SOCIAL.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
                {l.label}
              </a>
            ))}
          </div>
        </div>
        {FOOTER_COLS.map((col) => (
          <nav key={col.title} className={s.footCol} aria-label={col.title}>
            <b>{col.title}</b>
            {col.links.map((l) => (
              <a key={l.label} href={l.href} {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                {l.label}
              </a>
            ))}
          </nav>
        ))}
      </div>

      <div className={s.footBar}>
        <span>© {new Date().getFullYear()} Gen-Z IITian</span>
        <span className={s.footLove}>
          Built with <Heart size={15} fill="currentColor" className={s.heart} /> for IIT Madras BS students
        </span>
        <span className={s.footLegal}>
          <a href="/terms">Terms</a>
          <a href="/refund">Refunds</a>
          <a href="/privacy">Privacy</a>
        </span>
      </div>

      <div className={s.wordmark}>
        <DotWordmark />
        <a href="/explore/courses" className={s.wordCta}>
          <ArrowRight size={17} /> Start learning
        </a>
      </div>
    </footer>
  );
}
