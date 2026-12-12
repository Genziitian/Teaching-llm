import s from '../home-v2.module.css';
import { METHOD } from '../content';

export default function Method() {
  return (
    <section className={`${s.section} ${s.sectionWell}`} id="method">
      <div className={s.wrap}>
        <div className={s.headRow}>
          <div className={s.head}>
            <span className={s.label}>How a term works</span>
            <h2 className={s.h2}>Twelve weeks, planned before week one.</h2>
          </div>
          <p className={s.lede}>
            Every course follows the official IIT Madras calendar, so what you study with us lines up with
            the next assignment, quiz or end-term.
          </p>
        </div>

        <ol className={s.timeline}>
          {METHOD.map((m, i) => (
            <li key={m.title}>
              <div className={s.timelineMark}>
                <span>{String(i + 1).padStart(2, '0')}</span>
                <i />
              </div>
              <span className={s.mono}>{m.when}</span>
              <h3>{m.title}</h3>
              <p>{m.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
