import s from '../home-v2.module.css';
import { REVIEWS } from '../content';

export default function Stories() {
  // the first review already sits under the hero
  const list = REVIEWS.slice(1);

  return (
    <section className={s.section} id="stories">
      <div className={s.wrap}>
        <div className={s.headRow}>
          <div className={s.head}>
            <span className={s.label}>Students</span>
            <h2 className={s.h2}>From people who sat the same exams.</h2>
          </div>
          <a href="https://chat.whatsapp.com/Gi4D9yAd99p7q1XeVh0J1e" target="_blank" rel="noopener noreferrer" className={`${s.btn} ${s.btnLine} ${s.btnSm}`}>
            Ask them on WhatsApp
          </a>
        </div>

        <div className={s.stories}>
          {list.map((r) => (
            <figure key={r.name} className={s.story}>
              <blockquote>{r.text}</blockquote>
              <figcaption>
                <span className={s.avatar}>{r.name[0]}</span>
                <span>
                  <strong>{r.name}</strong>
                  <span>{r.role}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
