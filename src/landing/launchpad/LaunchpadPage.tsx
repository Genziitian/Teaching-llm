'use client';

import { useEffect, useState, type CSSProperties, type FormEvent, type ReactElement } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Check,
  CircleDot,
  FileSearch,
  Lock,
  MessageCircle,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { Link } from '@/landing/shims/router';
import s from '@/landing/home-v3/home-v3.module.css';
import { Faq, Frame, useReveal, type Tone } from '@/landing/home-v3/HomeV3';
import { Mascot, MascotSprite } from '@/landing/home-v3/Mascots';
import l from './launchpad.module.css';
import { LAUNCHPAD, LP_ORDER, MENTOR, PROOFS, QUIZ, RATING, TESTIMONIALS, WHATSAPP_NUMBER, type LpKey, type LpPage, type TitlePart } from './content';

/* ------------------------------------------------------------------ hero visuals */

function ResearchVisual() {
  const rows = [
    { who: 'ML lab · US university', st: 'Replied', tone: l.stGood },
    { who: 'NLP group · UK university', st: 'Interview', tone: l.stLime },
    { who: 'Systems lab · IIT', st: 'Opened', tone: l.stSoft },
    { who: 'Vision lab · US university', st: 'Follow-up Thu', tone: l.stSoft },
  ];
  return (
    <div className={l.visual}>
      <div className={l.win}>
        <div className={l.winBar}>
          <i /><i /><i />
          <span>Outreach tracker · milestone 3</span>
        </div>
        <div className={l.winBody}>
          <div className={l.kpis}>
            <div><b>64</b><span>emails sent</span></div>
            <div><b>11</b><span>replies</span></div>
            <div><b>3</b><span>interviews</span></div>
          </div>
          <ul className={l.rows}>
            {rows.map((r) => (
              <li key={r.who}>
                <span className={l.dot} />
                <span className={l.rowWho}>{r.who}</span>
                <em className={r.tone}>{r.st}</em>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className={`${l.float} ${l.floatA}`}>
        <span className={l.floatLabel}>Mentor review</span>
        <p>“Lead with your repo, not your CGPA. Cut line 2.”</p>
      </div>
      <div className={`${l.float} ${l.floatB}`}>
        <Check size={15} strokeWidth={3} />
        <span>Preprint draft submitted</span>
      </div>
      <p className={l.visualNote}>Illustration of the dashboard tracker</p>
    </div>
  );
}

function JobsVisual() {
  return (
    <div className={l.visual}>
      <div className={l.win}>
        <div className={l.winBar}>
          <i /><i /><i />
          <span>Profile check · before → after</span>
        </div>
        <div className={l.winBody}>
          <div className={l.meter}>
            <div className={l.meterHead}>
              <span>Resume</span>
              <b>54 → 86</b>
            </div>
            <div className={l.bar}><i style={{ '--w': '86%' } as CSSProperties} /></div>
          </div>
          <div className={l.meter}>
            <div className={l.meterHead}>
              <span>GitHub</span>
              <b>2 pinned projects</b>
            </div>
            <div className={l.bar}><i style={{ '--w': '72%' } as CSSProperties} /></div>
          </div>
          <div className={l.meter}>
            <div className={l.meterHead}>
              <span>Mock interviews</span>
              <b>3 of 3</b>
            </div>
            <div className={l.bar}><i style={{ '--w': '100%' } as CSSProperties} /></div>
          </div>
          <ul className={l.rows}>
            <li><span className={l.dot} /><span className={l.rowWho}>Data analyst intern · remote</span><em className={l.stGood}>Interview</em></li>
            <li><span className={l.dot} /><span className={l.rowWho}>ML engineer intern · Bengaluru</span><em className={l.stSoft}>Applied</em></li>
          </ul>
        </div>
      </div>
      <div className={`${l.float} ${l.floatA}`}>
        <span className={l.floatLabel}>Mock interview feedback</span>
        <p>“Great project story. Quantify the impact in line one.”</p>
      </div>
      <div className={`${l.float} ${l.floatB}`}>
        <Check size={15} strokeWidth={3} />
        <span>Project 2 deployed</span>
      </div>
      <p className={l.visualNote}>Illustration of the dashboard</p>
    </div>
  );
}

function PatentsVisual() {
  const items = [
    { t: 'Problem it solves', done: true },
    { t: 'How it works (method)', done: true },
    { t: 'Diagrams', done: true },
    { t: 'Claim ideas', done: false },
  ];
  return (
    <div className={l.visual}>
      <div className={l.win}>
        <div className={l.winBar}>
          <i /><i /><i />
          <span>Invention disclosure · draft</span>
        </div>
        <div className={l.winBody}>
          <ul className={l.checks}>
            {items.map((it) => (
              <li key={it.t} className={it.done ? l.checkOn : ''}>
                <span>{it.done ? <Check size={13} strokeWidth={3.5} /> : null}</span>
                {it.t}
              </li>
            ))}
          </ul>
          <div className={l.prior}>
            <FileSearch size={18} />
            <div>
              <b>Prior-art search</b>
              <span>3 close matches · 1 clear gap found</span>
            </div>
          </div>
        </div>
      </div>
      <div className={`${l.float} ${l.floatA}`}>
        <span className={l.floatLabel}>Patentability note</span>
        <p>“The sensor-fusion step looks new. Worth filing.”</p>
      </div>
      <div className={`${l.float} ${l.floatB}`}>
        <ShieldCheck size={15} />
        <span>NDA signed</span>
      </div>
      <p className={l.visualNote}>Illustration of a disclosure in progress</p>
    </div>
  );
}

const VISUALS: Record<LpKey, () => ReactElement> = { research: ResearchVisual, jobs: JobsVisual, patents: PatentsVisual };

function HeroPart({ part }: { part: TitlePart }) {
  if (typeof part === 'string') return <>{part}</>;
  if ('hl' in part) return <span className={l.hl}>{part.hl}</span>;
  return <Mascot name={part.m} className={s.inline} />;
}

/* ------------------------------------------------------------------ apply modal */

function ApplyModal({ page, plan, onClose }: { page: LpPage; plan: string; onClose: () => void }) {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: '', whatsapp: '', email: '', level: '', track: '', plan, why: '' });
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const message = [
    `Hi Launchpad by GenZ IITian, I'd like to apply.`,
    `Program: ${form.plan}`,
    `Name: ${form.name}`,
    `WhatsApp: ${form.whatsapp}`,
    `Email: ${form.email}`,
    `Degree & level: ${form.level}`,
    `Track: ${form.track}`,
    `${page.whyLabel.replace(/ \(.*\)$/, '')}: ${form.why}`,
  ].join('\n');
  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
    window.open(waHref, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className={l.overlay} role="dialog" aria-modal="true" aria-labelledby="lp-apply-title" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={l.sheet}>
        <button type="button" className={l.close} onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>
        {sent ? (
          <div className={l.done}>
            <span className={l.doneIcon}><Check size={28} strokeWidth={3} /></span>
            <h3 id="lp-apply-title">Almost done. Send it on WhatsApp.</h3>
            <p>We opened WhatsApp with your application filled in. Press send there, and a mentor will reply on the same chat.</p>
            <div className={l.doneBtns}>
              <a href={waHref} target="_blank" rel="noopener noreferrer" className={`${l.btn} ${l.btnAccent}`}>
                <MessageCircle size={17} /> Open WhatsApp again
              </a>
              <button type="button" className={`${l.btn} ${l.btnGhost}`} onClick={onClose}>Back to the page</button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className={l.form}>
            <span className={l.formKicker}>{page.tab} · Launchpad by GenZ IITian</span>
            <h3 id="lp-apply-title">{form.plan.startsWith('Free guide') ? 'Get the free guide' : form.plan.startsWith('Weekly') ? 'Get weekly alerts, free' : 'Apply in 5 minutes'}</h3>
            <p className={l.formSub}>Six quick fields. A mentor replies on WhatsApp.</p>

            <div className={l.grid2}>
              <label className={l.field}>
                <span>Name</span>
                <input required value={form.name} onChange={set('name')} autoComplete="name" placeholder="Your full name" />
              </label>
              <label className={l.field}>
                <span>WhatsApp</span>
                <input required value={form.whatsapp} onChange={set('whatsapp')} inputMode="tel" autoComplete="tel" placeholder="+91 98xxxxxx" pattern="[+0-9 ]{10,15}" />
              </label>
            </div>
            <label className={l.field}>
              <span>Email</span>
              <input required type="email" value={form.email} onChange={set('email')} autoComplete="email" placeholder="you@example.com" />
            </label>
            <div className={l.grid2}>
              <label className={l.field}>
                <span>Degree &amp; level</span>
                <select required value={form.level} onChange={set('level')}>
                  <option value="" disabled>Choose one</option>
                  <option>IITM BS · Foundation</option>
                  <option>IITM BS · Diploma</option>
                  <option>IITM BS · Degree</option>
                  <option>B.Tech / BE</option>
                  <option>Other degree</option>
                  <option>Graduated</option>
                </select>
              </label>
              <label className={l.field}>
                <span>Track</span>
                <select required value={form.track} onChange={set('track')}>
                  <option value="" disabled>Choose one</option>
                  {page.tracks.map((t) => <option key={t}>{t}</option>)}
                </select>
              </label>
            </div>
            <label className={l.field}>
              <span>Program</span>
              <select value={form.plan} onChange={set('plan')}>
                {page.plans.map((p) => <option key={p}>{p}</option>)}
              </select>
            </label>
            <label className={l.field}>
              <span>{page.whyLabel}</span>
              <input required value={form.why} onChange={set('why')} maxLength={160} />
            </label>
            <button type="submit" className={`${l.btn} ${l.btnAccent} ${l.btnFull}`}>
              Send on WhatsApp <ArrowRight size={17} />
            </button>
            <p className={l.formFine}>We only use these details to reply to you. No spam.</p>
          </form>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ readiness quiz */

function ReadinessQuiz({ onClose, onApply }: { onClose: () => void; onApply: (plan: string) => void }) {
  const [answers, setAnswers] = useState<number[]>([]);
  const step = answers.length;
  const done = step >= QUIZ.length;
  const score = answers.reduce((a, b) => a + b, 0);
  const result =
    score >= 7
      ? { title: 'You are ready for the program.', body: 'You have the basics. The program turns them into a project and outreach that professors take seriously.', plan: 'Research Mentorship Program' }
      : score >= 4
        ? { title: 'Ready, with a push.', body: 'You can join the program. Your first milestone will close gaps in Python and paper reading. You move on when you are ready.', plan: 'Research Mentorship Program' }
        : { title: 'Start with the Starter pack.', body: 'Take the masterclass and explore the professor databases first. Come back to the program with a small project.', plan: 'Starter: masterclass + professor databases' };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className={l.overlay} role="dialog" aria-modal="true" aria-label="Research readiness check" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={l.sheet}>
        <button type="button" className={l.close} onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>
        <div className={l.quizProgress} aria-hidden>
          {QUIZ.map((_, i) => <i key={i} className={i < step ? l.qOn : ''} />)}
        </div>
        {!done ? (
          <div className={l.quiz} key={step}>
            <span className={l.formKicker}>Question {step + 1} of {QUIZ.length}</span>
            <h3>{QUIZ[step].q}</h3>
            <div className={l.options}>
              {QUIZ[step].options.map((o, i) => (
                <button key={o} type="button" onClick={() => setAnswers((a) => [...a, i])}>
                  <span>{String.fromCharCode(65 + i)}</span>
                  {o}
                </button>
              ))}
            </div>
            {step > 0 && (
              <button type="button" className={l.back} onClick={() => setAnswers((a) => a.slice(0, -1))}>← Back</button>
            )}
          </div>
        ) : (
          <div className={l.quiz}>
            <span className={l.formKicker}>Your readiness · {score}/10</span>
            <div className={l.scoreBar}><i style={{ '--w': `${score * 10}%` } as CSSProperties} /></div>
            <h3>{result.title}</h3>
            <p className={l.formSub}>{result.body}</p>
            <div className={l.doneBtns}>
              <button type="button" className={`${l.btn} ${l.btnAccent}`} onClick={() => onApply(result.plan)}>
                {result.plan.startsWith('Starter') ? 'Get the Starter pack' : 'Apply to the program'} <ArrowRight size={17} />
              </button>
              <button type="button" className={`${l.btn} ${l.btnGhost}`} onClick={() => setAnswers([])}>Retake</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ page */

export default function LaunchpadPage({ program }: { program: LpKey }) {
  const page = LAUNCHPAD[program];
  const accent = page.accent as Tone;
  const [plan, setPlan] = useState<string | null>(null);
  const [quiz, setQuiz] = useState(false);
  const [sticky, setSticky] = useState(false);
  const Visual = VISUALS[program];
  useReveal();

  useEffect(() => {
    const onScroll = () => setSticky(window.scrollY > 640);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const apply = (p: string = page.defaultPlan) => {
    setQuiz(false);
    setPlan(p);
  };
  const second = () => (page.hero.second.action === 'quiz' ? setQuiz(true) : apply(page.hero.second.plan));

  const ApplyBtn = ({ label = page.cta, p, ink }: { label?: string; p?: string; ink?: boolean }) => (
    <button type="button" className={`${l.btn} ${ink ? l.btnInk : l.btnAccent} ${l.btnLg}`} onClick={() => apply(p)}>
      {label} <ArrowRight size={18} />
    </button>
  );

  const showMentor = program !== 'patents';

  return (
    <div className={`${s.page} ${l.lp} ${l[`a_${page.accent}`]}`}>
      <MascotSprite />

      {/* ================= HERO ================= */}
      <section className={`${s.frame} ${s[`f_${accent}`]}`}>
        <div className={`${s.canvas} ${l.heroCanvas}`}>
          <nav className={l.switch} aria-label="Launchpad programs">
            <span className={l.brand}>
              <Sparkles size={15} /> Launchpad
              <small>by GenZ IITian</small>
            </span>
            <span className={l.switchLinks}>
              {LP_ORDER.map((k) => (
                <Link key={k} to={`/launchpad/${k}`} className={`${l.switchLink} ${k === program ? l.switchOn : ''}`} aria-current={k === program ? 'page' : undefined}>
                  {LAUNCHPAD[k].tab}
                </Link>
              ))}
            </span>
          </nav>

          <div className={`${s.hero} ${l.hero}`}>
            <span className={l.heroKicker}>
              <i /> {page.hero.kicker}
            </span>
            <h1 className={`${s.h1} ${l.h1}`}>
              {page.hero.title.map((part, i) => <HeroPart key={i} part={part} />)}
            </h1>
            <p className={s.lead}>{page.hero.sub}</p>
            <div className={s.ctas}>
              <ApplyBtn />
              <button type="button" className={`${l.btn} ${l.btnGhost} ${l.btnLg}`} onClick={second}>
                {page.hero.second.label}
                {page.hero.second.action === 'quiz' && <small className={l.free}>free · 3 min</small>}
              </button>
            </div>
            <dl className={`${s.proof} ${l.stats4}`}>
              {page.hero.stats.map((st) => (
                <div key={st.label}>
                  <dd>{st.value}</dd>
                  <dt>{st.label}</dt>
                </div>
              ))}
            </dl>
          </div>

          <div className={l.heroVisual}>
            <Visual />
          </div>

          {page.strip && (
            <div className={l.strip}>
              <span>{page.strip.label}</span>
              <div className={l.stripItems}>
                {page.strip.items.map((u) => <b key={u}>{u}</b>)}
              </div>
            </div>
          )}
        </div>
        <a href={page.proofs ? '#proof' : '#why'} className={`${s.tab} ${s.t_ink}`}>
          {page.proofs ? 'Proof, not promises' : 'Why a patent'}
        </a>
      </section>

      {/* ================= PROOF (mentee messages) ================= */}
      {page.proofs && (
        <Frame id="proof" tone="lime" next={{ label: 'Why this exists', tone: 'ink', href: '#problem' }}>
          <div className={s.reveal}>
            <div className={l.head}>
              <span className={s.kicker}>Proof, not promises</span>
              <h2 className={s.h2}>
                Messages we <Mascot name="topper" className={s.inline} /> actually got.
              </h2>
              <p className={s.sub}>Straight from mentees&apos; chats after their sessions. Personal details removed.</p>
            </div>
            <div className={l.chats}>
              {page.proofs.map((k, i) => {
                const pr = PROOFS[k];
                return (
                  <figure key={k} className={l.chat} style={{ '--tilt': `${[-1.2, 0.9, -0.5][i % 3]}deg`, '--i': i } as CSSProperties}>
                    <div className={l.chatHead}>
                      <span className={l.chatAv}>{pr.initials}</span>
                      <span>
                        <b>{pr.name}</b>
                        <small>Mentee · WhatsApp</small>
                      </span>
                      <MessageCircle size={18} className={l.chatIcon} />
                    </div>
                    <div className={l.chatBody}>
                      {pr.attachment && (
                        <div className={`${l.attach} ${pr.attachment.kind === 'email' ? l.attachMail : l.attachLink}`}>
                          <span>{pr.attachment.from}</span>
                          <b>{pr.attachment.title}</b>
                          <p>{pr.attachment.body}</p>
                        </div>
                      )}
                      {pr.messages.map((m) => (
                        <p key={m} className={l.bubble}>{m}</p>
                      ))}
                      {pr.reply && <p className={`${l.bubble} ${l.bubbleMe}`}>{pr.reply}</p>}
                    </div>
                    <figcaption className={l.outcomeTag}>
                      <BadgeCheck size={15} /> {pr.outcome}
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          </div>
        </Frame>
      )}

      {/* ================= PROBLEM ================= */}
      {page.problem && (
        <Frame id="problem" tone="ink" next={{ label: page.outcomes.kicker, tone: accent, href: '#outcomes' }}>
          <div className={`${l.problem} ${s.reveal}`}>
            <div>
              <span className={s.kicker}>{page.problem.kicker}</span>
              <h2 className={`${s.h2} ${l.left}`}>{page.problem.title}</h2>
              <p className={l.body}>{page.problem.body}</p>
            </div>
            <div className={l.inbox} aria-hidden>
              <div className={l.inboxHead}>
                <span>{program === 'jobs' ? 'Applications' : 'Sent'}</span>
                <b>{program === 'jobs' ? '200 sent · silence' : '50 sent · 0 replies'}</b>
              </div>
              {(program === 'jobs'
                ? ['Easy Apply · Data analyst', 'Easy Apply · SDE intern', 'Easy Apply · ML intern', 'Easy Apply · Analyst']
                : ['Request for research internship', 'Research internship opportunity', 'Interested in your lab', 'Following up on my email']
              ).map((t, i) => (
                <div key={t} className={l.mail} style={{ '--i': i } as CSSProperties}>
                  <span className={l.mailDot} />
                  <span>{t}</span>
                  <em>{program === 'jobs' ? 'No response' : 'No reply'}</em>
                </div>
              ))}
              <div className={l.fix}>
                <Mascot name="topper" size={44} />
                <p>
                  <b>With a mentor:</b> {program === 'jobs' ? 'fewer, better applications, each backed by a project.' : 'fewer emails, each one reviewed and matched to the lab.'}
                </p>
              </div>
            </div>
          </div>
        </Frame>
      )}

      {/* ================= OUTCOMES / WHY ================= */}
      <Frame
        id={page.problem ? 'outcomes' : 'why'}
        tone={page.problem ? accent : 'ink'}
        next={page.roadmap ? { label: 'The milestones', tone: 'ink', href: '#roadmap' } : { label: 'How it works', tone: accent, href: '#how' }}
      >
        <div className={s.reveal}>
          <div className={l.head}>
            <span className={s.kicker}>{page.outcomes.kicker}</span>
            <h2 className={s.h2}>{page.outcomes.title}</h2>
          </div>
          <div className={`${l.outcomes} ${page.outcomes.items.length === 3 ? l.three : page.outcomes.items.length === 5 ? l.five : ''}`}>
            {page.outcomes.items.map((o, i) => (
              <article key={o.title} className={l.outcome} style={{ '--i': i } as CSSProperties}>
                <span className={l.num}>{String(i + 1).padStart(2, '0')}</span>
                <h3>{o.title}</h3>
                <p>{o.body}</p>
              </article>
            ))}
          </div>

          {page.who && (
            <div className={l.who}>
              <div>
                <h3>{page.who.title}</h3>
                <p>{page.who.body}</p>
              </div>
              <div className={l.chips}>
                {page.who.chips.map((c) => <span key={c}>{c}</span>)}
              </div>
            </div>
          )}
        </div>
      </Frame>

      {/* ================= ROADMAP ================= */}
      {page.roadmap && (
        <Frame id="roadmap" tone="ink" next={{ label: page.feed ? 'Opportunity feed' : 'Your mentor', tone: page.feed ? 'cobalt' : 'lime', href: page.feed ? '#feed' : '#mentor' }}>
          <div className={s.reveal}>
            <div className={l.head}>
              <span className={s.kicker}>Milestones</span>
              <h2 className={s.h2}>{page.roadmap.title}</h2>
              <p className={s.sub}>{page.roadmap.sub}</p>
            </div>
            <ol className={l.miles}>
              {page.roadmap.rows.map((r, i) => (
                <li key={r.title} className={l.mile} style={{ '--i': i } as CSSProperties}>
                  <span className={l.mileNum}>{i + 1}</span>
                  <span className={l.mileTag}>Milestone {i + 1}</span>
                  <h3>{r.title}</h3>
                  <p>{r.phase}</p>
                  <div className={l.mileOut}>
                    <span>You leave with</span>
                    <b>{r.out}</b>
                  </div>
                </li>
              ))}
            </ol>
            <p className={l.pace}>
              <Check size={16} strokeWidth={3} /> Done when the outcome is done: a mentor signs off each milestone before you move on.
            </p>
            <div className={l.tracks}>
              <span>Tracks</span>
              {page.roadmap.tracks.map((t) => <b key={t}>{t}</b>)}
            </div>
          </div>
        </Frame>
      )}

      {/* ================= HOW IT WORKS (patents) ================= */}
      {page.steps && (
        <Frame id="how" tone={accent} next={{ label: 'Myths vs facts', tone: 'ink', href: '#myths' }}>
          <div className={s.reveal}>
            <div className={l.head}>
              <span className={s.kicker}>How it works</span>
              <h2 className={s.h2}>{page.steps.title}</h2>
              <p className={s.sub}>{page.steps.sub}</p>
            </div>
            <ol className={l.steps}>
              {page.steps.items.map((st, i) => (
                <li key={st.title} className={i === 3 ? l.stepAgent : ''}>
                  <span className={l.stepNum}>{i + 1}</span>
                  <h3>{st.title}</h3>
                  <p>{st.body}</p>
                  {i === 3 && <em>Registered patent agent</em>}
                </li>
              ))}
            </ol>
          </div>
        </Frame>
      )}

      {/* ================= MYTHS (patents) ================= */}
      {page.myths && (
        <Frame id="myths" tone="cobalt" next={{ label: 'Pricing', tone: accent, href: '#pricing' }}>
          <div className={s.reveal}>
            <div className={l.head}>
              <span className={s.kicker}>Myths vs facts</span>
              <h2 className={s.h2}>What students get wrong about patents.</h2>
            </div>
            <div className={l.myths}>
              {page.myths.map((m) => (
                <div key={m.myth} className={l.myth}>
                  <div className={l.mythQ}>
                    <span>Myth</span>
                    <s>{m.myth}</s>
                  </div>
                  <div className={l.mythA}>
                    <span>Fact</span>
                    <p>{m.fact}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Frame>
      )}

      {/* ================= FEED (jobs) ================= */}
      {page.feed && (
        <Frame id="feed" tone="cobalt" next={{ label: 'Your mentor', tone: 'lime', href: '#mentor' }}>
          <div className={`${l.feed} ${s.reveal}`}>
            <div>
              <span className={s.kicker}>Opportunity feed · free</span>
              <h2 className={`${s.h2} ${l.left}`}>Fresh internships, jobs and hackathons every week.</h2>
              <p className={l.body}>
                We filter openings that welcome online degree and early-career students, so you don&apos;t scroll through 500 irrelevant posts.
              </p>
              <div className={l.feedCtas}>
                <button type="button" className={`${l.btn} ${l.btnInk} ${l.btnLg}`} onClick={() => apply('Weekly opportunity alerts (free)')}>
                  Get free weekly alerts <ArrowRight size={18} />
                </button>
              </div>
            </div>
            <div className={l.feedCards}>
              {[
                { cat: 'Research internships', fields: ['Institute', 'Area', 'Deadline', 'Stipend'] },
                { cat: 'Industry internships', fields: ['Company', 'Role', 'Remote?', 'Deadline'] },
                { cat: 'Jobs', fields: ['Company', 'Role', 'Experience', 'Deadline'] },
                { cat: 'Hackathons', fields: ['Organiser', 'Theme', 'Dates', 'Prize'] },
              ].map((f, i) => (
                <div key={f.cat} className={l.feedCard} style={{ '--i': i } as CSSProperties}>
                  <div className={l.feedTop}>
                    <b>{f.cat}</b>
                    <span className={l.newTag}>New this week</span>
                  </div>
                  <div className={l.feedFields}>
                    {f.fields.map((x) => <span key={x}>{x}</span>)}
                  </div>
                  <div className={l.feedLock}>
                    <Lock size={13} /> Sign in to see the apply link
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Frame>
      )}

      {/* ================= MENTOR + QUOTES ================= */}
      {showMentor && (
        <Frame id="mentor" tone="lime" next={{ label: 'Pricing', tone: 'ink', href: '#pricing' }}>
          <div className={s.reveal}>
            <div className={l.mentor}>
              <div className={l.mentorCard}>
                <div className={l.avatar}>
                  <span>{MENTOR.initials}</span>
                  <i><BadgeCheck size={18} /></i>
                </div>
                <b className={l.mentorName}>{MENTOR.name}</b>
                <span className={l.mentorRole}>{MENTOR.role}</span>
                <div className={l.places}>
                  {MENTOR.places.map((p) => <span key={p}>{p}</span>)}
                </div>
                <div className={l.stats}>
                  {MENTOR.stats.map((st) => (
                    <div key={st.small}>
                      <b>{st.big}</b>
                      <span>{st.small}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <span className={s.kicker}>Meet your mentor</span>
                <h2 className={`${s.h2} ${l.left}`}>Learn from someone who sat where you sit.</h2>
                <p className={l.body}>{MENTOR.bio}</p>
                <div className={l.areas}>
                  <span>Works on</span>
                  {MENTOR.areas.map((a) => <b key={a}>{a}</b>)}
                  <b>Co-founder, OBLIQ</b>
                </div>
              </div>
            </div>

            {page.testimonialTopic && (
              <div className={l.wall}>
                <div className={l.rating}>
                  <div className={l.ratingScore}>
                    <b>{RATING.score}</b>
                    <span className={l.stars} aria-label="5 out of 5">
                      {Array.from({ length: 5 }).map((_, k) => <Star key={k} size={15} fill="currentColor" />)}
                    </span>
                    <small>{RATING.ratings} ratings · {RATING.testimonials} testimonials on Topmate</small>
                  </div>
                  <div className={l.ratingTags}>
                    {RATING.tags.map((tg) => (
                      <span key={tg.t}>
                        {tg.t} <b>{tg.n}</b>
                      </span>
                    ))}
                  </div>
                </div>
                <div className={l.masonry}>
                  {TESTIMONIALS.filter((q) => q.topics.includes(page.testimonialTopic!)).map((q, i) => (
                    <figure key={q.name + i} className={l.quote}>
                      <div className={l.quoteTop}>
                        <span className={l.stars} aria-label="5 stars">
                          {Array.from({ length: 5 }).map((_, k) => <Star key={k} size={12} fill="currentColor" />)}
                        </span>
                        {q.date && <small>{q.date}</small>}
                      </div>
                      <blockquote>{q.quote}</blockquote>
                      <figcaption>
                        <span className={l.qAv}>{q.name === 'Mentee' ? <Quote size={14} /> : q.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span>
                        <span>
                          <b>{q.name === 'Mentee' ? 'Verified mentee' : q.name}</b>
                          <small>{q.meta && q.name !== 'Mentee' ? `${q.meta} · ` : ''}Topmate review</small>
                        </span>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Frame>
      )}

      {/* ================= PRICING ================= */}
      <Frame id="pricing" tone="ink" next={{ label: 'Questions', tone: accent, href: '#faq' }}>
        <div className={s.reveal}>
          <div className={l.head}>
            <span className={s.kicker}>Pricing</span>
            <h2 className={s.h2}>{page.pricing.title}</h2>
            <p className={s.sub}>{page.pricing.sub}</p>
          </div>
          <div className={l.prices}>
            {page.pricing.cards.map((c) => (
              <article key={c.name} className={`${l.price} ${c.featured ? l.featured : ''}`}>
                {c.featured && <span className={l.ribbon}>Most chosen</span>}
                <h3>{c.name}</h3>
                <span className={l.forWho}>{c.forWho}</span>
                <div className={l.amount}>
                  <b>{c.price}</b>
                  {c.priceNote && <small>{c.priceNote}</small>}
                </div>
                <ul>
                  {c.features.map((f) => (
                    <li key={f}>
                      <Check size={15} strokeWidth={3} /> {f}
                    </li>
                  ))}
                </ul>
                <button type="button" className={`${l.btn} ${c.featured ? l.btnAccent : l.btnInk} ${l.btnFull}`} onClick={() => apply(c.plan)}>
                  {c.button} <ArrowRight size={17} />
                </button>
              </article>
            ))}
          </div>
          <p className={l.promise}>
            <ShieldCheck size={18} /> {page.pricing.footnote}
          </p>
          {page.pricing.addons && <p className={l.addons}>{page.pricing.addons}</p>}
        </div>
      </Frame>

      {/* ================= FAQ ================= */}
      <Frame id="faq" tone={accent} next={{ label: 'Apply', tone: 'ink', href: '#apply' }}>
        <div className={`${l.faqWrap} ${s.reveal}`}>
          <div>
            <span className={s.kicker}>FAQ</span>
            <h2 className={`${s.h2} ${l.left}`}>Straight answers.</h2>
            <p className={l.body}>Still unsure? Ask us on WhatsApp. A mentor replies, not a bot.</p>
            <a
              className={`${l.btn} ${l.btnGhost}`}
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hi, I have a question about Launchpad ${page.tab}.`)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={17} /> Ask on WhatsApp
            </a>
          </div>
          <Faq items={page.faq} />
        </div>
      </Frame>

      {/* ================= FINAL CTA ================= */}
      <section id="apply" className={`${s.frame} ${s[`f_${accent}`]} ${s.frameLast}`}>
        <div className={`${s.canvas} ${s.canvasLast} ${l.darkCanvas}`}>
        <div className={`${l.final} ${s.reveal}`}>
          <Mascot name="gz" size={72} className={l.finalMascot} />
          <h2 className={s.h2}>{page.final.title}</h2>
          <p className={s.sub}>{page.final.body}</p>
          <div className={l.finalCtas}>
            <ApplyBtn label={page.final.button} />
          </div>
          <div className={l.otherPrograms}>
            <span>Other Launchpad programs</span>
            {LP_ORDER.filter((k) => k !== program).map((k) => (
              <Link key={k} to={`/launchpad/${k}`}>
                {LAUNCHPAD[k].tab} <ArrowUpRight size={15} />
              </Link>
            ))}
          </div>
        </div>
        </div>
      </section>

      {/* ================= MOBILE STICKY ================= */}
      <div className={`${l.sticky} ${sticky ? l.stickyOn : ''}`} aria-hidden={!sticky}>
        <span>
          <CircleDot size={14} /> {page.tab}
        </span>
        <button type="button" className={`${l.btn} ${l.btnAccent}`} onClick={() => apply()} tabIndex={sticky ? 0 : -1}>
          {program === 'patents' ? 'Book a check' : program === 'jobs' ? 'Join now' : 'Apply now'} <ArrowRight size={16} />
        </button>
      </div>

      {plan && <ApplyModal page={page} plan={plan} onClose={() => setPlan(null)} />}
      {quiz && <ReadinessQuiz onClose={() => setQuiz(false)} onApply={apply} />}
    </div>
  );
}
