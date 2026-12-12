'use client';

import { useState } from 'react';
import { Laptop, Smartphone } from 'lucide-react';
import d from '../dashboard-v2.module.css';
import u from '../ui.module.css';
import { PageHead, Seg, Switch, cx } from '../ui';

const NOTIFS = [
  { key: 'push', label: 'Push notifications', desc: 'On this device and the Android app' },
  { key: 'live', label: 'Live class reminders', desc: '15 minutes before each class' },
  { key: 'due', label: 'Deadline reminders', desc: 'A day before every GA is due' },
  { key: 'community', label: 'Community replies', desc: 'When someone replies to or mentions you' },
  { key: 'email', label: 'Email digest', desc: 'A weekly summary every Sunday' },
] as const;

const THEMES = ['Light', 'Dark', 'System'] as const;
const LANGS = ['English', 'Hinglish'] as const;

const DEVICES = [
  { icon: Laptop, name: 'Chrome on macOS', where: 'Pune · this device', at: 'Active now' },
  { icon: Smartphone, name: 'Gen-Z IITian app, Android', where: 'Pune', at: '2h ago' },
  { icon: Laptop, name: 'Edge on Windows', where: 'Mumbai', at: '12 Aug' },
];

export default function SettingsPage() {
  const [on, setOn] = useState<Record<string, boolean>>({ push: true, live: true, due: true, community: true, email: false });
  const [theme, setTheme] = useState<(typeof THEMES)[number]>('Light');
  const [lang, setLang] = useState<(typeof LANGS)[number]>('English');

  return (
    <div className={cx(u.wrap, u.wrapNarrow)}>
      <PageHead title="Settings" />

      <section className={d.card}>
        <h2 className={u.setTitle}>Notifications</h2>
        <ul className={u.setList}>
          {NOTIFS.map((n) => (
            <li key={n.key}>
              <div>
                <strong>{n.label}</strong>
                <small>{n.desc}</small>
              </div>
              <Switch label={n.label} on={on[n.key]} onChange={(v) => setOn((s) => ({ ...s, [n.key]: v }))} />
            </li>
          ))}
        </ul>
      </section>

      <section className={d.card}>
        <h2 className={u.setTitle}>Preferences</h2>
        <ul className={u.setList}>
          <li>
            <div>
              <strong>Theme</strong>
              <small>Dark mode follows the same colours</small>
            </div>
            <Seg label="Theme" options={THEMES} value={theme} onChange={setTheme} />
          </li>
          <li>
            <div>
              <strong>Language</strong>
              <small>For menus and GenZie answers</small>
            </div>
            <Seg label="Language" options={LANGS} value={lang} onChange={setLang} />
          </li>
        </ul>
      </section>

      <section className={d.card}>
        <h2 className={u.setTitle}>Signed-in devices</h2>
        <ul className={u.setList}>
          {DEVICES.map((dv) => (
            <li key={dv.name}>
              <span className={u.tile}>
                <dv.icon size={17} />
              </span>
              <div>
                <strong>{dv.name}</strong>
                <small>
                  {dv.where} · {dv.at}
                </small>
              </div>
              {dv.at !== 'Active now' && (
                <button type="button" className={d.ghostBtn}>
                  Sign out
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className={cx(d.card, u.dangerCard)}>
        <h2 className={u.setTitle}>Delete account</h2>
        <p className={u.muted}>
          We will remove your profile, progress and community messages within 30 days. Purchased courses cannot be restored.
        </p>
        <button type="button" className={u.btnRed}>
          Request deletion
        </button>
      </section>
    </div>
  );
}
