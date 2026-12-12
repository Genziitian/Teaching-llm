import { Check, Minus } from 'lucide-react';
import s from '../home-v2.module.css';
import { COMPARISON } from '../content';

function Mark({ on, us = false }: { on: boolean; us?: boolean }) {
  if (!on) return <span className={s.no} aria-label="Not included"><Minus size={14} strokeWidth={2} /></span>;
  return (
    <span className={us ? s.yesUs : s.yes} aria-label="Included">
      <Check size={12} strokeWidth={3} />
    </span>
  );
}

export default function Compare() {
  return (
    <section className={`${s.section} ${s.sectionWell}`} id="compare">
      <div className={`${s.wrap} ${s.compare}`}>
        <div className={s.head}>
          <span className={s.label}>Compare</span>
          <h2 className={s.h2}>Why students switch to us.</h2>
          <p className={s.lede}>
            Nine things a term actually needs, and where you get them. Gen-Z IITian is the only column
            without a gap.
          </p>
        </div>

        <div className={s.tableCard}>
          <table className={s.table}>
            <thead>
              <tr>
                <th scope="col"><span className={s.srOnly}>Feature</span></th>
                <th scope="col" className={s.tUs}>Gen-Z IITian</th>
                <th scope="col">YouTube</th>
                <th scope="col">Other courses</th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON.map((r) => (
                <tr key={r.feature}>
                  <th scope="row">{r.feature}</th>
                  <td className={s.tUs}><Mark on us /></td>
                  <td><Mark on={r.yt} /></td>
                  <td><Mark on={r.others} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
