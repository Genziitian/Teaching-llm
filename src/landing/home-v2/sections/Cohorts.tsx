'use client';

import { useState } from 'react';
import { ArrowUpRight, Check, ChevronRight } from 'lucide-react';
import s from '../home-v2.module.css';
import { COHORTS, Cohort } from '../content';

const FILTERS: ('All' | Cohort['level'])[] = ['All', 'Qualifier', 'Foundation', 'Diploma'];
const ART = [s.artDots, s.artRings, s.artGrid];

export default function Cohorts() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const list = (filter === 'All' ? COHORTS : COHORTS.filter((c) => c.level === filter)).slice(0, 3);

  return (
    <section className={s.section} id="courses">
      <div className={s.wrap}>
        <div className={s.headRow}>
          <div className={s.head}>
            <span className={s.label}>Sept 2026 cohorts</span>
            <h2 className={s.h2}>Pick your level. We handle the plan.</h2>
          </div>
          <div className={s.seg} role="radiogroup" aria-label="Filter by level">
            {FILTERS.map((f) => (
              <button key={f} type="button" role="radio" aria-checked={filter === f} onClick={() => setFilter(f)}>
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className={s.cohorts}>
          {list.map((c, i) => (
            <article key={c.title} className={`${s.cohort} ${c.featured ? s.cohortPicked : ''}`}>
              <div className={`${s.cohortArt} ${ART[i % ART.length]}`} />
              {c.featured && <span className={s.flag}>{c.tag}</span>}
              <div className={s.cohortBody}>
                <div className={s.cohortTitle}>
                  <h3>{c.title}</h3>
                  <p className={s.cohortPrice}>
                    <b>{c.price}</b>
                    {c.was && <del>{c.was}</del>}
                  </p>
                </div>
                <p className={s.cohortSub}>{c.subjects}</p>
                <p className={s.cohortMeta}>
                  <span>{c.level}</span>
                  <span>{c.starts}</span>
                  <span>{c.format}</span>
                </p>
                <ul className={s.checks}>
                  {c.includes.map((x) => (
                    <li key={x}><Check size={14} strokeWidth={2.5} /> {x}</li>
                  ))}
                </ul>
                <a href="/explore/courses" className={`${s.btn} ${c.featured ? s.btnBlue : s.btnLine} ${s.btnBlock}`}>
                  View course <ChevronRight size={14} strokeWidth={2.5} />
                </a>
              </div>
            </article>
          ))}
        </div>

        <p className={s.cohortFoot}>
          Buying more than one subject? Bundle discounts apply at checkout.{' '}
          <a href="/explore/courses">See all 43 courses <ArrowUpRight size={13} strokeWidth={2.25} /></a>
        </p>
      </div>
    </section>
  );
}
