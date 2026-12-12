'use client';

import { useState } from 'react';
import { Award, Flame, Pencil, Target, Timer } from 'lucide-react';
import d from '../dashboard-v2.module.css';
import u from '../ui.module.css';
import { BADGES, COMPLETED_COURSES, COURSES, USER } from '../data';
import { PageHead, cx } from '../ui';

const FIELDS = [
  { key: 'name', label: 'Full name' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone' },
  { key: 'roll', label: 'IITM roll number' },
  { key: 'city', label: 'City' },
  { key: 'level', label: 'Current level' },
] as const;

export default function ProfilePage() {
  const [edit, setEdit] = useState(false);

  return (
    <div className={u.wrap}>
      <PageHead title="Profile" />

      <div className={u.profileGrid}>
        <section className={cx(d.card, u.idCard)}>
          <div className={d.avatarRing}>
            <span className={d.avatarBig}>{USER.first[0]}</span>
            <em className={d.levelPill}>{USER.level}</em>
          </div>
          <h2>{USER.name}</h2>
          <p className={u.muted}>
            {USER.roll} · member since {USER.joined}
          </p>
          <ul className={u.idStats}>
            <li>
              <Flame size={16} />
              <b>{USER.streak}</b>
              <small>day streak</small>
            </li>
            <li>
              <Timer size={16} />
              <b>142h</b>
              <small>studied</small>
            </li>
            <li>
              <Target size={16} />
              <b>236</b>
              <small>PYQs solved</small>
            </li>
          </ul>
        </section>

        <section className={d.card}>
          <div className={d.cardHead}>
            <h2>Details</h2>
            <button type="button" className={edit ? u.btnBlue : d.ghostBtn} onClick={() => setEdit(!edit)}>
              {edit ? 'Save' : (<><Pencil size={13} /> Edit</>)}
            </button>
          </div>
          <div className={u.fields}>
            {FIELDS.map((f) => (
              <label key={f.key}>
                {f.label}
                <input defaultValue={USER[f.key]} readOnly={!edit || f.key === 'roll' || f.key === 'email'} />
              </label>
            ))}
          </div>
          {edit && <p className={u.note}>Email and roll number are linked to your IITM account. Raise a support ticket to change them.</p>}
        </section>

        <section className={d.card}>
          <div className={d.cardHead}>
            <h2>Badges</h2>
          </div>
          <ul className={u.badges}>
            {BADGES.map((b, i) => (
              <li key={b.label}>
                <span className={cx(u.badge, u[`badge${i % 3}`])}>
                  <Award size={18} />
                </span>
                <strong>{b.label}</strong>
                <small>{b.desc}</small>
              </li>
            ))}
          </ul>
        </section>

        <section className={d.card}>
          <div className={d.cardHead}>
            <h2>Academic record</h2>
          </div>
          <ul className={u.record}>
            {COURSES.map((c) => (
              <li key={c.id}>
                <span>{c.name}</span>
                <small>{c.code} · Sept 2026</small>
                <em className={u.recNow}>In progress</em>
              </li>
            ))}
            {COMPLETED_COURSES.map((c) => (
              <li key={c.id}>
                <span>{c.name}</span>
                <small>
                  {c.code} · {c.term}
                </small>
                <em className={u.grade}>{c.grade}</em>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
