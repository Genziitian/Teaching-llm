'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Megaphone } from 'lucide-react';
import d from '../dashboard-v2.module.css';
import u from '../ui.module.css';
import { ANNOUNCEMENTS } from '../data';
import { PageHead, Seg, cx } from '../ui';

const FILTERS = ['All', 'Important'] as const;

export default function AnnouncementsPage() {
  const [f, setF] = useState<(typeof FILTERS)[number]>('All');
  const list = ANNOUNCEMENTS.filter((a) => f === 'All' || ('important' in a && a.important));

  return (
    <div className={cx(u.wrap, u.wrapNarrow)}>
      <PageHead title="Announcements" sub="Schedule changes, new notes and news from your courses.">
        <Seg label="Filter" options={FILTERS} value={f} onChange={setF} />
      </PageHead>
      <ol className={u.annList}>
        {list.map((a) => {
          const important = 'important' in a && a.important;
          return (
            <li key={a.title} className={cx(d.card, u.ann, important && u.annHot)}>
              <span className={u.annIcon}>
                <Megaphone size={17} />
              </span>
              <div>
                <p className={u.annMeta}>
                  <span className={important ? d.tag_lime : d.tagPlain}>{important ? 'Important' : a.course}</span>
                  <time>{a.date}</time>
                </p>
                <h2>{a.title}</h2>
                <p className={u.annBody}>{a.body}</p>
                {'cta' in a && a.cta && (
                  <Link href={a.href!} className={u.textLink}>
                    {a.cta} <ArrowRight size={14} />
                  </Link>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
