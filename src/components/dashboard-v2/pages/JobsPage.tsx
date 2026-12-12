'use client';

import { useState } from 'react';
import { Briefcase, Clock, MapPin, Search, Wallet } from 'lucide-react';
import d from '../dashboard-v2.module.css';
import u from '../ui.module.css';
import { JOBS } from '../data';
import { PageHead, Seg, Status, cx } from '../ui';

const TYPES = ['All', 'Internship', 'Part-time', 'Full-time'] as const;
const TONES = ['cobalt', 'lime', 'ink'] as const;

export default function JobsPage() {
  const [type, setType] = useState<(typeof TYPES)[number]>('All');
  const [q, setQ] = useState('');
  const [applied, setApplied] = useState(JOBS.filter((j) => 'applied' in j && j.applied).map((j) => j.title));
  const jobs = JOBS.filter(
    (j) => (type === 'All' || j.type === type) && `${j.title} ${j.company} ${j.tags.join(' ')}`.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <div className={u.wrap}>
      <PageHead title="Jobs" sub="Internships and roles that hire IIT Madras BS students. Apply with your Gen-Z IITian profile.">
        <Seg label="Job type" options={TYPES} value={type} onChange={setType} />
      </PageHead>

      <div className={u.split}>
        <div className={u.stack}>
          <label className={u.searchField}>
            <Search size={16} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search roles, companies or skills" />
          </label>
          {jobs.map((j, i) => {
            const on = applied.includes(j.title);
            return (
              <article key={j.title} className={cx(d.card, u.job)}>
                <span className={cx(u.logoTile, u[`av_${TONES[i % 3]}`])}>{j.company[0]}</span>
                <div className={u.jobBody}>
                  <div className={u.jobTop}>
                    <div>
                      <h2>{j.title}</h2>
                      <p className={u.muted}>{j.company}</p>
                    </div>
                    <span className={d.tagPlain}>{j.type}</span>
                  </div>
                  <ul className={u.metaRow}>
                    <li>
                      <MapPin size={14} /> {j.mode}
                    </li>
                    <li>
                      <Wallet size={14} /> {j.pay}
                    </li>
                    <li>
                      <Clock size={14} /> {j.closes}
                    </li>
                  </ul>
                  <div className={u.jobFoot}>
                    <div className={d.tags}>
                      {j.tags.map((t) => (
                        <span key={t} className={d.tag_cobalt}>
                          {t}
                        </span>
                      ))}
                      <span className={d.tagPlain}>{j.level}</span>
                    </div>
                    {on ? (
                      <Status tone="lime">Applied</Status>
                    ) : (
                      <button type="button" className={u.btnDarkSm} onClick={() => setApplied((a) => [...a, j.title])}>
                        Apply
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
          {!jobs.length && <p className={u.emptyText}>No roles match your search.</p>}
        </div>

        <aside className={u.aside}>
          <section className={d.card}>
            <div className={d.cardHead}>
              <h2>Your applications</h2>
            </div>
            <ul className={d.rows}>
              {applied.map((t) => (
                <li key={t}>
                  <span className={d.rowIcon}>
                    <Briefcase size={16} />
                  </span>
                  <div>
                    <strong>{t}</strong>
                    <small>{JOBS.find((j) => j.title === t)?.company}</small>
                  </div>
                  <Status tone="cobalt">In review</Status>
                </li>
              ))}
            </ul>
          </section>
          <section className={cx(d.darkCard, u.promo)}>
            <p className={u.eyebrowDark}>Saturday · 11 AM</p>
            <h2>Resume and LinkedIn workshop</h2>
            <p>Get your resume reviewed by mentors who place BS students every term.</p>
            <a href="#" className={u.btnLime}>
              Save my seat
            </a>
          </section>
        </aside>
      </div>
    </div>
  );
}
