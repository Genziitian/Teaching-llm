import { ChevronRight } from 'lucide-react';
import s from '../home-v2.module.css';
import Dither from '../Dither';

const POINTS = [
  { k: '01', title: 'Term planning', body: 'Choose subjects and a course load that fits around college or work.' },
  { k: '02', title: 'Stuck on a topic', body: 'Work through a concept or a graded assignment, live, together.' },
  { k: '03', title: 'Career calls', body: 'Resume, LinkedIn and internship reviews before placements.' },
];

export default function Mentorship() {
  return (
    <section className={s.sectionTight} id="mentorship">
      <div className={s.wrap}>
        <div className={s.panel}>
          <Dither className={s.panelDither} rows={9} cell={4} seed={23} direction="up" />
          <div className={s.panelGrid}>
            <div>
              <span className={`${s.label} ${s.labelDark}`}>1:1 Mentorship</span>
              <h2 className={`${s.h2} ${s.h2Dark}`}>Some questions need a person, not a playlist.</h2>
              <p className={s.panelLede}>
                Thirty focused minutes with a mentor who has already cleared your level. You leave with a
                plan you can act on.
              </p>
              <a href="/one-to-one" className={`${s.btn} ${s.btnWhite}`}>
                Book a session <ChevronRight size={14} strokeWidth={2.5} />
              </a>
            </div>
            <ul className={s.panelPoints}>
              {POINTS.map((p) => (
                <li key={p.k}>
                  <span className={s.mono}>{p.k}</span>
                  <div>
                    <strong>{p.title}</strong>
                    <p>{p.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
