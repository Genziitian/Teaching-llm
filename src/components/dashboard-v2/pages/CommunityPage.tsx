'use client';

import { useState } from 'react';
import { ArrowUp, Hash, Paperclip, Pin, Search } from 'lucide-react';
import d from '../dashboard-v2.module.css';
import u from '../ui.module.css';
import { CHANNELS, COURSES, MESSAGES, USER } from '../data';
import { Avatar, cx } from '../ui';

export default function CommunityPage() {
  const [channel, setChannel] = useState('ma1002');
  const [msgs, setMsgs] = useState(MESSAGES.map((m) => ({ ...m })));
  const [text, setText] = useState('');
  const ch = CHANNELS.find((c) => c.id === channel)!;
  const course = COURSES.find((c) => c.id === channel);
  const pinned = msgs.find((m) => m.pinned);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setMsgs((m) => [...m, { who: USER.name, at: 'now', text: text.trim(), me: true }]);
    setText('');
  };

  return (
    <div className={cx(u.wrap, u.wrapWide)}>
      <div className={u.chat}>
        <aside className={cx(d.card, u.channels)}>
          <h2>Community</h2>
          <label className={u.searchField}>
            <Search size={15} />
            <input placeholder="Search messages" />
          </label>
          <p className={u.popLabel}>Channels</p>
          <ul>
            {CHANNELS.map((c) => (
              <li key={c.id}>
                <button type="button" className={cx(u.channel, c.id === channel && u.channelOn)} onClick={() => setChannel(c.id)}>
                  <Hash size={15} />
                  <span>{c.name}</span>
                  {c.unread > 0 && c.id !== channel && <em>{c.unread}</em>}
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <section className={cx(d.card, u.thread)}>
          <header className={u.threadHead}>
            <div>
              <h2>
                <Hash size={17} /> {ch.name}
              </h2>
              <small className={u.muted}>{ch.members.toLocaleString('en-IN')} members</small>
            </div>
          </header>
          {pinned && channel === 'ma1002' && (
            <div className={u.pinned}>
              <Pin size={14} />
              <span>
                <strong>{pinned.who}:</strong> {pinned.text}
              </span>
            </div>
          )}
          <div className={u.msgs}>
            {channel === 'ma1002' ? (
              msgs.map((m, i) => (
                <div key={i} className={cx(u.msg, m.me && u.msgMe)}>
                  {!m.me && <Avatar name={m.who} tone={m.role ? 'cobalt' : 'well'} size={32} />}
                  <div className={u.bubbleWrap}>
                    {!m.me && (
                      <p className={u.msgMeta}>
                        <strong>{m.who}</strong>
                        {m.role && <span className={u.roleTag}>{m.role}</span>}
                        <small>{m.at}</small>
                      </p>
                    )}
                    <p className={u.bubble}>{m.text}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className={u.emptyText}>No new messages in #{ch.name} today. Start the conversation.</p>
            )}
          </div>
          <form className={u.composer} onSubmit={send}>
            <button type="button" className={u.iconSoft} aria-label="Attach file">
              <Paperclip size={16} />
            </button>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder={`Message #${ch.name}`} aria-label="Message" />
            <button type="submit" className={u.sendBtn} aria-label="Send">
              <ArrowUp size={16} strokeWidth={2.5} />
            </button>
          </form>
        </section>

        <aside className={cx(d.card, u.chatInfo)}>
          <h2>About</h2>
          <p className={u.muted}>
            {course ? `Doubts and discussion for ${course.name}. Instructors reply in the evenings.` : 'Everything that is not about one course.'}
          </p>
          <p className={u.popLabel}>Instructors and mentors</p>
          <ul className={u.people}>
            {(course ? [course.teacher, course.mentor === course.teacher ? 'Neha Shah' : course.mentor] : ['Aditya Rao', 'Neha Shah']).map((p) => (
              <li key={p}>
                <Avatar name={p} size={30} />
                {p}
              </li>
            ))}
          </ul>
          <p className={u.popLabel}>Rules</p>
          <ul className={u.rules}>
            <li>Ask one doubt per message, with the week and question number.</li>
            <li>No sharing of graded assignment answers.</li>
            <li>Be kind. Everyone is learning.</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
