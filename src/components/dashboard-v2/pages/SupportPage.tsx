'use client';

import { useState } from 'react';
import { ArrowUp, MessageCircle, Phone, Plus, Ticket } from 'lucide-react';
import d from '../dashboard-v2.module.css';
import u from '../ui.module.css';
import GenZie from '../GenZie';
import { COURSES, FAQS, TICKETS, USER } from '../data';
import { PageHead, Status, cx } from '../ui';

const QUICK = ['Recording not loading', 'Payment issue', 'Add me to the WhatsApp group', 'Change my email'];
const TYPES = ['Technical', 'Payment', 'Course access', 'Academic doubt', 'Other'];

export default function SupportPage() {
  const [ask, setAsk] = useState('');
  const [form, setForm] = useState(false);
  const [sent, setSent] = useState(false);

  return (
    <div className={u.wrap}>
      <PageHead title="Support" sub="Ask GenZie first. If it cannot help, raise a ticket or request a call; the team replies within a few hours.">
        <button type="button" className={u.btnDark} onClick={() => { setForm(true); setSent(false); }}>
          <Plus size={15} /> New ticket
        </button>
      </PageHead>

      <section className={cx(d.genzieBar, u.supportHero)}>
        <GenZie size={112} mood={ask ? 'alert' : 'happy'} />
        <div className={d.genzieBody}>
          <div>
            <h2>Hi {USER.first}, how can GenZie help?</h2>
            <p className={u.heroSub}>Answers in English or Hinglish. Pick a common question or type your own.</p>
          </div>
          <div className={d.prompts}>
            {QUICK.map((q) => (
              <button key={q} type="button" onClick={() => setAsk(q)}>
                {q}
              </button>
            ))}
          </div>
          <form className={d.ask} onSubmit={(e) => e.preventDefault()}>
            <input value={ask} onChange={(e) => setAsk(e.target.value)} placeholder="Describe your problem..." aria-label="Ask GenZie" />
            <button type="submit" aria-label="Send">
              <ArrowUp size={16} strokeWidth={2.5} />
            </button>
          </form>
        </div>
      </section>

      <div className={u.optGrid}>
        <button type="button" className={cx(d.card, u.opt)} onClick={() => { setForm(true); setSent(false); }}>
          <span className={cx(u.tile, u.tileBlue)}>
            <Ticket size={18} />
          </span>
          <strong>Raise a ticket</strong>
          <small>Best for payment and access issues</small>
        </button>
        <a href="#" className={cx(d.card, u.opt)}>
          <span className={cx(u.tile, u.tileLime)}>
            <Phone size={18} />
          </span>
          <strong>Request a call</strong>
          <small>10 AM to 7 PM, Monday to Saturday</small>
        </a>
        <a href="https://chat.whatsapp.com/Gi4D9yAd99p7q1XeVh0J1e" target="_blank" rel="noopener noreferrer" className={cx(d.card, u.opt)}>
          <span className={cx(u.tile, u.tileInk)}>
            <MessageCircle size={18} />
          </span>
          <strong>WhatsApp community</strong>
          <small>Quick answers from students and mentors</small>
        </a>
      </div>

      {form && (
        <section className={cx(d.card, u.formCard)}>
          {sent ? (
            <div className={u.success}>
              <GenZie size={72} mood="happy" />
              <div>
                <h2>Ticket #1043 created</h2>
                <p className={u.muted}>We will reply here and by email. Most tickets are answered within 4 hours.</p>
              </div>
              <button type="button" className={d.ghostBtn} onClick={() => setForm(false)}>
                Close
              </button>
            </div>
          ) : (
            <form className={u.form} onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
              <h2>New ticket</h2>
              <div className={u.formRow}>
                <label>
                  Type
                  <select defaultValue="Technical">
                    {TYPES.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Course
                  <select defaultValue="">
                    <option value="">Not about a course</option>
                    {COURSES.map((c) => (
                      <option key={c.id}>{c.name}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label>
                Subject
                <input required defaultValue={ask} placeholder="One line about the problem" />
              </label>
              <label>
                Details
                <textarea required rows={4} placeholder="What happened, and what you expected. Add the week and lecture if it is about a course." />
              </label>
              <div className={u.btnRow}>
                <button type="submit" className={u.btnBlue}>
                  Submit ticket
                </button>
                <button type="button" className={u.btnSoft} onClick={() => setForm(false)}>
                  Cancel
                </button>
              </div>
            </form>
          )}
        </section>
      )}

      <div className={u.split}>
        <section className={d.card}>
          <div className={d.cardHead}>
            <h2>Your tickets</h2>
          </div>
          <ul className={d.rows}>
            {TICKETS.map((t) => (
              <li key={t.no}>
                <span className={d.rowIcon}>#{String(t.no).slice(-2)}</span>
                <div>
                  <strong>{t.title}</strong>
                  <small>
                    #{t.no} · {t.type} · updated {t.updated}
                  </small>
                </div>
                <Status tone={t.tone}>{t.status}</Status>
              </li>
            ))}
          </ul>
        </section>
        <section className={d.card}>
          <div className={d.cardHead}>
            <h2>Common questions</h2>
          </div>
          <div className={u.faq}>
            {FAQS.map((f, i) => (
              <details key={f.q} open={i === 0}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
