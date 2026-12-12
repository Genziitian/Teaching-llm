'use client';

import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { Link, useNavigate } from '@/landing/shims/router';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  ClipboardList,
  Clock,
  Laptop,
  MapPin,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { Mascot, MascotSprite, type MascotName } from '@/landing/home-v3/Mascots';
import { Frame, useReveal } from '@/landing/home-v3/HomeV3';
import s from '@/landing/home-v3/home-v3.module.css';
import c from './careers.module.css';
import { useAuth } from '@/landing/context/AuthContext';
import type { CareersRole } from '@/components/storefront/native/CareersTypes';

/* ---------------------------------------------------------------------------
 * Careers, in the home page style: coloured frames, paper canvases, Fraunces headlines, mascots.
 * Apply flow: login gate, pending-role resume, then /careers/apply/:role for every open role.
 * ------------------------------------------------------------------------- */

// Built-in roles have a dedicated brief + application form; roles added by managers at
// /manage/careers use any string id and the generic application form (/careers/apply/:role).
type RoleId = string;

type LandingRole = {
  id: RoleId;
  title: string;
  summary: string;
  tags: string[];
  comp: string;
};

// Fallback while the managed roles load, or if the request fails.
const FALLBACK_ROLES: LandingRole[] = [
  {
    id: 'tutor',
    title: 'Subject Tutor (Faculty)',
    summary: 'Teach foundation and diploma-level subjects to fellow students in Hindi, English or both.',
    tags: ['Part-time', 'Paid', 'Remote'],
    comp: '₹5,000 – ₹10,000 / month',
  },
  {
    id: 'campus-leader',
    title: 'Campus Leader',
    summary: 'Partner with us as the owner of an IIT Madras BS student community and grow it with real support.',
    tags: ['Part-time', 'Performance-based', 'Remote'],
    comp: 'Up to ₹5,000 / month',
  },
];

function toLandingRoles(value: unknown): LandingRole[] | null {
  if (!Array.isArray(value)) return null;
  return (value as Partial<CareersRole>[])
    .filter(r => r && typeof r === 'object' && r.id && r.title && r.open !== false)
    .map(r => ({
      id: String(r.id),
      title: String(r.title),
      summary: String(r.summary || ''),
      tags: Array.isArray(r.tags) ? r.tags.map(String) : [],
      comp: String(r.comp || ''),
    }));
}

const testimonials = [
  {
    name: 'Vaibhav',
    role: 'Maths 1 Tutor',
    quote:
      'Working here helped me master my own college subjects. Teaching others the same syllabus I studied gave me a unique edge in my career interviews.',
  },
  {
    name: 'Ayush',
    role: 'Computational Thinking Tutor',
    quote:
      'The flexible hours let me balance my own studies while earning a good stipend. The students are eager to learn, which makes the work very rewarding.',
  },
  {
    name: 'Ankit K.',
    role: 'Machine Learning Tutor',
    quote:
      'It is an amazing platform for peer-to-peer learning. Preparing course material strengthened my ML foundations more than regular coursework could.',
  },
];

const WHY: { title: string; body: string; mascot: MascotName }[] = [
  {
    title: 'A culture where ideas matter',
    body: 'Flexible working hours, creative freedom in how you teach, and a peer-driven team that pushes you to do your best work.',
    mascot: 'spark',
  },
  {
    title: 'Experience that bridges theory and practice',
    body: 'Teaching the syllabus you studied makes your own foundations stronger, and adds real weight to your résumé.',
    mascot: 'topper',
  },
  {
    title: 'Remote, on your schedule',
    body: 'Every role is part-time and online. Fit the work around your own classes and exams.',
    mascot: 'doodle',
  },
];

const steps = [
  { title: 'Apply', body: 'Complete the role-specific application. Sign-in is required so you can follow its progress.' },
  { title: 'Review', body: 'Our team reads every application and may reach out for clarifications.' },
  { title: 'Shortlist', body: 'Shortlisted candidates are contacted directly by the team for the next round.' },
  { title: 'Decision', body: 'The outcome appears in your application tracker as soon as it is recorded.' },
];

function H4({ children }: { children: ReactNode }) {
  return <h4 className={c.h4}>{children}</h4>;
}

function Bullets({ items }: { items: ReactNode[] }) {
  return (
    <ul className={c.bullets}>
      {items.map((it, i) => (
        <li key={i}>
          <span className={c.dot} />
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}

function Perks({ items }: { items: ReactNode[] }) {
  return (
    <ul className={c.bullets}>
      {items.map((it, i) => (
        <li key={i}>
          <Check size={16} strokeWidth={3} className={c.tick} />
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}

function Fact({ icon: Icon, label, value }: { icon: typeof Clock; label: string; value: string }) {
  return (
    <div className={c.fact}>
      <Icon size={16} />
      <div>
        <span>{label}</span>
        <b>{value}</b>
      </div>
    </div>
  );
}

export default function Careers() {
  const { user, openLoginModal } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState<RoleId | null>(null);
  const [roles, setRoles] = useState<LandingRole[]>(FALLBACK_ROLES);
  useReveal();

  // Load the open roles managed at /manage/careers; keep the fallback on error.
  useEffect(() => {
    let cancelled = false;
    fetch('/api/site/careers-roles', { cache: 'no-store' })
      .then(res => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then(data => {
        const next = toLandingRoles(data?.roles);
        if (!cancelled && next) setRoles(next);
      })
      .catch(() => {
        /* keep fallback roles */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Resume an apply intent that started before sign-in
  useEffect(() => {
    if (!user) return;
    try {
      const pending = localStorage.getItem('gzi_pending_apply_role');
      if (pending && pending.trim()) {
        localStorage.removeItem('gzi_pending_apply_role');
        // The apply page checks the role is still open.
        navigate(`/careers/apply/${encodeURIComponent(pending.trim())}`);
      }
    } catch {
      /* storage unavailable */
    }
  }, [user, navigate]);

  const handleApply = (role: RoleId) => {
    if (!user) {
      try {
        localStorage.setItem('gzi_pending_apply_role', role);
      } catch {
        /* storage unavailable */
      }
      openLoginModal();
      return;
    }
    navigate(`/careers/apply/${encodeURIComponent(role)}`);
  };

  const focusRole = (role: RoleId) => {
    setOpen(role);
    requestAnimationFrame(() => {
      document.getElementById(`role-${role}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };


  const roleCount = `${roles.length} open ${roles.length === 1 ? 'role' : 'roles'}`;

  return (
    <div className={`${s.page} ${c.cr}`}>
      <MascotSprite />

      {/* ───────────── Hero ───────────── */}
      <Frame tone="cobalt" next={{ label: 'Open roles', tone: 'lime', href: '#openings' }}>
        <div className={s.hero}>
          <span className={c.badge}>
            <i /> Careers at Gen-Z IITian · {roleCount}
          </span>
          <h1 className={`${s.h1} ${c.h1}`}>
            Teach what you&apos;ve <Mascot name="topper" className={s.inline} /> mastered. Build what&apos;s{' '}
            <span className={c.hl}>next.</span>
          </h1>
          <p className={s.lead}>
            We&apos;re a student-built learning platform for the IIT Madras BS community. Join as a tutor or campus
            leader, work remotely on your own schedule, and graduate with experience that stands out.
          </p>
          <div className={s.ctas}>
            <a href="#openings" className={`${s.pill} ${s.pillLime} ${s.pillLg}`}>
              View open roles <ArrowRight size={16} />
            </a>
            <Link to="/careers/track" className={`${s.pill} ${s.pillLg}`}>
              <ClipboardList size={16} /> Track my application
            </Link>
          </div>
          <dl className={s.proof}>
            <div><dd>{roles.length}</dd><dt>open {roles.length === 1 ? 'role' : 'roles'}</dt></div>
            <div><dd>100%</dd><dt>remote</dt></div>
            <div><dd>Part-time</dd><dt>flexible hours</dt></div>
            <div><dd>Paid</dd><dt>stipends for tutors</dt></div>
          </dl>
        </div>
      </Frame>

      {/* ───────────── Open roles ───────────── */}
      <Frame id="openings" tone="lime" next={{ label: 'Why work with us', tone: 'coral', href: '#why' }}>
        <div className={s.reveal}>
          <div className={c.head}>
            <span className={s.kicker}>Open roles</span>
            <h2 className={s.h2}>Find where you fit.</h2>
            <p className={s.sub}>
              {roles.length === 2 ? 'Both roles are' : roles.length === 1 ? 'This role is' : 'All roles are'} remote and
              flexible. Open a role to read the full brief before you apply.
            </p>
          </div>

          {roles.length === 0 && (
            <div className={c.empty}>
              <Mascot name="doodle" size={64} />
              <b>No open roles right now.</b>
              <p>Please check back soon.</p>
            </div>
          )}

          <div className={c.roles}>
            {roles.map((r, i) => {
              const isOpen = open === r.id;
              return (
                <article key={r.id} id={`role-${r.id}`} className={`${c.role} ${isOpen ? c.roleOpen : ''}`}>
                  <button type="button" className={c.roleHead} onClick={() => setOpen(isOpen ? null : r.id)} aria-expanded={isOpen}>
                    <span className={`${c.roleIcon} ${c[`ri${i % 3}`]}`}>
                      <Mascot name={(['topper', 'gz', 'spark'] as MascotName[])[i % 3]} size={40} />
                    </span>
                    <span className={c.roleMain}>
                      <h3>{r.title}</h3>
                      <p>{r.summary}</p>
                      <span className={c.tags}>
                        {r.tags.map((t) => <span key={t}>{t}</span>)}
                        {r.comp && <span className={c.comp}><Wallet size={13} /> {r.comp}</span>}
                      </span>
                    </span>
                    <span className={c.roleToggle}>
                      {isOpen ? 'Close' : 'Read the brief'}
                      <ChevronDown size={18} />
                    </span>
                  </button>

                  {isOpen && (
                    <div className={c.brief}>
                      <div className={c.briefBody}>
                        {r.id === 'tutor' ? <TutorBrief /> : r.id === 'campus-leader' ? <LeaderBrief /> : <GenericBrief summary={r.summary} />}
                      </div>
                      <aside className={c.glance}>
                        <span className={c.glanceLabel}>At a glance</span>
                        <Fact icon={Clock} label="Commitment" value="Part-time, flexible hours" />
                        <Fact icon={MapPin} label="Location" value="Remote" />
                        {r.comp && <Fact icon={Wallet} label="Compensation" value={r.comp} />}
                        {r.id === 'tutor' && <Fact icon={Laptop} label="Setup" value="Laptop, pen tablet, mic, stable internet" />}
                        <button type="button" onClick={() => handleApply(r.id)} className={`${s.pill} ${s.pillLime} ${s.pillFull} ${c.apply}`}>
                          Apply for this role <ArrowRight size={16} />
                        </button>
                        <Link to="/careers/track" className={c.glanceLink}>
                          Already applied? Track your application
                        </Link>
                        {r.id === 'campus-leader' && (
                          <a href="https://forms.gle/bQL5p6Bb9zX3pk2n8" target="_blank" rel="noopener noreferrer" className={c.glanceLink}>
                            Prefer a form? Open Google Form
                          </a>
                        )}
                      </aside>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </Frame>

      {/* ───────────── Why us ───────────── */}
      <Frame id="why" tone="coral" next={{ label: 'How hiring works', tone: 'ink', href: '#process' }}>
        <div className={s.reveal}>
          <div className={c.head}>
            <span className={s.kicker}>Why Gen-Z IITian</span>
            <h2 className={s.h2}>Work that compounds for your career.</h2>
          </div>
          <div className={c.why}>
            {WHY.map((w, i) => (
              <div key={w.title} className={`${s.card} ${s.note} ${c.whyCard}`} style={{ '--tilt': `${[-1.4, 1, -0.6][i]}deg` } as CSSProperties}>
                <Mascot name={w.mascot} size={52} className={s.hop} />
                <b>{w.title}</b>
                <p>{w.body}</p>
              </div>
            ))}
          </div>
        </div>
      </Frame>

      {/* ───────────── Process ───────────── */}
      <Frame id="process" tone="ink" next={{ label: 'Tutor voices', tone: 'cobalt', href: '#voices' }}>
        <div className={s.reveal}>
          <div className={c.head}>
            <span className={s.kicker}>How it works</span>
            <h2 className={s.h2}>A clear, trackable hiring process.</h2>
            <p className={s.sub}>Sign in once, apply, and watch every step in your application tracker.</p>
          </div>
          <ol className={c.steps}>
            {steps.map((st, i) => (
              <li key={st.title}>
                <span className={c.stepNum}>{i + 1}</span>
                <h3>{st.title}</h3>
                <p>{st.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </Frame>

      {/* ───────────── Voices ───────────── */}
      <Frame id="voices" tone="cobalt" next={{ label: 'Track or verify', tone: 'ink', href: '#track' }}>
        <div className={s.reveal}>
          <div className={c.head}>
            <span className={s.kicker}>Tutor voices</span>
            <h2 className={s.h2}>What our tutors say.</h2>
          </div>
          <div className={c.voices}>
            {testimonials.map((t, i) => (
              <figure key={t.name} className={c.voice} style={{ '--tilt': `${[-1, 0.8, -0.5][i % 3]}deg` } as CSSProperties}>
                <blockquote>“{t.quote}”</blockquote>
                <figcaption>
                  <span className={c.av}>{t.name[0]}</span>
                  <span>
                    <b>{t.name}</b>
                    <small>{t.role}</small>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </Frame>

      {/* ───────────── Track + Recruiters ───────────── */}
      <Frame id="track" tone="ink" last>
        <div className={`${c.duo} ${s.reveal}`}>
          <div className={`${c.duoCard} ${c.duoDark}`}>
            <Mascot name="gz" size={56} className={c.duoMascot} />
            <h3>Already applied?</h3>
            <p>Follow your application&apos;s status and add extra notes, links or subjects to strengthen it.</p>
            <Link to="/careers/track" className={`${s.pill} ${s.pillLime}`}>
              Track my application <ArrowRight size={16} />
            </Link>
          </div>
          <div className={c.duoCard}>
            <span className={c.duoIcon}><ShieldCheck size={26} /></span>
            <span className={s.kicker}>For recruiters</span>
            <h3>Verify a candidate</h3>
            <p>Check career histories, contract durations and department roles against our record of verified certificates.</p>
            <Link to="/verify" className={`${s.pill} ${s.pillInk}`}>
              Open recruiter portal <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </Frame>
    </div>
  );
}

/* ───────────── Role briefs ───────────── */

function GenericBrief({ summary }: { summary: string }) {
  return (
    <div>
      <p className={c.lede}>
        {summary || 'Open the application to share your details and experience for this role.'}
      </p>
    </div>
  );
}

function TutorBrief() {
  return (
    <div>
      <p className={c.lede}>
        Are you passionate about educating peers and simplifying tough subjects? We're looking for dedicated Subject
        Tutors to guide students towards academic excellence. Share your knowledge, earn while you learn, and build a
        stellar profile.
      </p>

      <H4>Roles &amp; responsibilities</H4>
      <Bullets
        items={[
          <>Deliver high-quality lessons in <strong>Hindi, English, or comfortably blended (both)</strong>.</>,
          'Teach foundational or diploma-level subjects aligned with the curriculum.',
          'Solve student doubts and create engaging academic content.',
        ]}
      />

      <H4>What we need from you</H4>
      <Bullets
        items={[
          <><strong>Tech-ready:</strong> a digital pen tablet / graphic pad, a laptop, a good microphone and stable internet are mandatory.</>,
          <><strong>Academic excellence:</strong> a CGPA of 7.5+ in the subject you wish to teach is highly preferred.</>,
          <><strong>Background:</strong> being an IIT Madras BS student is a bonus, but completely optional.</>,
          'Unwavering passion for teaching.',
        ]}
      />

      <H4>Perks &amp; compensation</H4>
      <Perks
        items={[
          <><strong>Stipend:</strong> ₹5,000 to ₹10,000 per month, based on interview and merit.</>,
          <><strong>Experience:</strong> add a highly valued teaching internship to your CV.</>,
          <><strong>Visibility:</strong> open doors to future career prospects.</>,
        ]}
      />

      <p className={c.para}>
        Want to see how we teach?{' '}
        <a
          href="https://www.youtube.com/@Gen-ZIITian/videos"
          target="_blank"
          rel="noopener noreferrer"
          className={c.inlineLink}
        >
          Watch our videos on YouTube
        </a>
        .
      </p>
    </div>
  );
}

function LeaderBrief() {
  return (
    <div>
      <p className={c.lede}>
        Do you own or manage an <strong>IIT Madras BS Degree</strong> WhatsApp, Telegram, Discord or other student
        community? If yes, we'd love to work with you.
      </p>
      <p className={c.para}>
        At GenZ IITian we're building a unified ecosystem for IIT Madras BS students through high-quality resources,
        mentorship and community-driven initiatives. Instead of communities working in isolation, we believe they can
        grow together while continuing to serve students independently. So far we've launched:
      </p>
      <Bullets
        items={[
          <><strong>exam.genziitian.in</strong> — previous-year questions, video solutions, PDFs and exam resources.</>,
          <><strong>genziitian.in/resources</strong> — completely free study materials.</>,
          <><strong>Free YouTube marathon classes</strong> before exams.</>,
          <><strong>genziitian.live</strong> — a dedicated social platform for IIT Madras BS students with better privacy and organised discussions.</>,
        ]}
      />

      <H4>Who can apply</H4>
      <Bullets
        items={[
          <>You must be the <strong>owner or primary administrator</strong> of an IIT Madras BS student community.</>,
          'Your community should actively serve IIT Madras BS Degree students.',
          'You should be interested in a long-term partnership with GenZ IITian.',
        ]}
      />

      <H4>What you'll get</H4>
      <Perks
        items={[
          <>Official <strong>GenZ IITian Campus Leader</strong> recognition.</>,
          'Your own referral code with earning opportunities.',
          <>Students using your code receive <strong>5% off</strong> on courses.</>,
          'Rewards on every successful referral.',
          <>A free onboarding course worth approximately <strong>₹500</strong>.</>,
          <>Performance-based stipends of <strong>up to ₹5,000 per month</strong>.</>,
          <>Priority consideration for future <strong>paid internships, part-time roles and leadership opportunities</strong>.</>,
          'Direct access to our core team and upcoming projects.',
        ]}
      />
    </div>
  );
}
