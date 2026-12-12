'use client';

import { useState } from 'react';
import { Download, Eye, FileText, PlayCircle, Search } from 'lucide-react';
import d from '../dashboard-v2.module.css';
import u from '../ui.module.css';
import { FREE_COURSES, MATERIALS, PURCHASED_NOTES } from '../data';
import { Art, PageHead, Seg, cx } from '../ui';

const TABS = ['Materials', 'Free courses', 'Purchased'] as const;
const LEVELS = ['All', 'Qualifier', 'Foundation', 'Diploma'] as const;

export default function ResourcesPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]>('Materials');
  const [level, setLevel] = useState<(typeof LEVELS)[number]>('All');
  const [q, setQ] = useState('');
  const mats = MATERIALS.filter(
    (m) => (level === 'All' || m.level === level) && `${m.title} ${m.subject} ${m.category}`.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <div className={u.wrap}>
      <PageHead title="Free resources" sub="Short notes, formula sheets, previous-year questions and free courses for every level.">
        <Seg label="Resource type" options={TABS} value={tab} onChange={setTab} />
      </PageHead>

      {tab === 'Materials' && (
        <>
          <div className={u.toolbar}>
            <label className={u.searchField}>
              <Search size={16} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search notes, PYQs, subjects" />
            </label>
            <div className={u.chipRow}>
              {LEVELS.map((l) => (
                <button key={l} type="button" className={cx(u.chip, level === l && u.chipOn)} onClick={() => setLevel(l)}>
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div className={u.matGrid}>
            {mats.map((m) => (
              <article key={m.title} className={cx(d.card, u.mat)}>
                <div className={u.matTop}>
                  <span className={u.pdf}>
                    <FileText size={18} />
                    <small>PDF</small>
                  </span>
                  <span className={m.category === 'PYQ' ? d.tag_lime : m.category === 'Notes' ? d.tag_cobalt : d.tagPlain}>{m.category}</span>
                </div>
                <h3>{m.title}</h3>
                <p className={u.muted}>
                  {m.subject} · {m.pages} pages · {m.size}
                </p>
                <div className={u.btnRow}>
                  <a href="#" className={u.btnSoft}>
                    <Eye size={15} /> View
                  </a>
                  <a href="#" className={u.iconSoft} aria-label={`Download ${m.title}`}>
                    <Download size={15} />
                  </a>
                </div>
              </article>
            ))}
            {!mats.length && <p className={u.emptyText}>No resources match “{q}”.</p>}
          </div>
        </>
      )}

      {tab === 'Free courses' && (
        <div className={u.courseGrid}>
          {FREE_COURSES.map((f, i) => (
            <article key={f.title} className={cx(d.card, u.courseCard)}>
              <Art tone={(['lime', 'cobalt', 'ink'] as const)[i % 3]} kind={i + 1}>
                <span className={u.artFlag}>Free</span>
                <span className={u.artLevel}>{f.level}</span>
              </Art>
              <div className={u.courseBody}>
                <h2>{f.title}</h2>
                <p className={u.muted}>
                  {f.lessons} lessons · {f.hours}
                </p>
                <a href="#" className={cx(u.btnDark, u.btnBlock)}>
                  <PlayCircle size={15} /> Start learning
                </a>
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === 'Purchased' && (
        <div className={cx(d.card, u.tableCard)}>
          <ul className={u.doneList}>
            {PURCHASED_NOTES.map((p) => (
              <li key={p.title}>
                <span className={u.tile}>
                  <FileText size={17} />
                </span>
                <div>
                  <strong>{p.title}</strong>
                  <small>
                    {p.pages} pages · updated {p.updated}
                  </small>
                </div>
                <a href="#" className={d.ghostBtn}>
                  Open
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
