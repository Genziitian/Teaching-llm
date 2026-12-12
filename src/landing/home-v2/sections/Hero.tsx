import { ArrowRight, Play } from 'lucide-react';
import s from '../home-v2.module.css';
import Dither from '../Dither';
import Nav from './Nav';
import AppWindow from './AppWindow';
import { REVIEWS, STATS } from '../content';

export default function Hero() {
  const quote = REVIEWS[0];

  return (
    <section className={s.hero}>
      <div className={s.heroBand}>
        <Nav />
        <div className={`${s.wrap} ${s.heroSplit}`}>
          <h1 className={s.heroTitle}>
            Clear every term of your IIT degree. One week at a time.
          </h1>
          <div className={s.heroAside}>
            <p>
              Live lectures, PYQ drills and mentors who have cleared the same courses. For IIT Madras BS
              students at the Qualifier, Foundation and Diploma levels.
            </p>
            <div className={s.heroCtas}>
              <a href="/explore/courses" className={`${s.btn} ${s.btnWhite}`}>
                Enrol for Sept term <ArrowRight size={15} strokeWidth={2.25} />
              </a>
              <a
                href="https://youtube.com/@Gen-ZIITian/"
                target="_blank"
                rel="noopener noreferrer"
                className={`${s.btn} ${s.btnOnBlue}`}
              >
                <Play size={13} strokeWidth={2.5} /> Free lectures
              </a>
            </div>
          </div>
        </div>
        <Dither className={s.heroDither} rows={16} seed={11} direction="up" />
      </div>

      <div className={`${s.wrap} ${s.heroWindow}`}>
        <AppWindow />
      </div>

      <div className={`${s.wrap} ${s.proof}`}>
        <figure className={s.proofQuote}>
          <blockquote>&ldquo;{quote.text}&rdquo;</blockquote>
          <figcaption>
            <span className={s.avatar}>{quote.name[0]}</span>
            {quote.name}, <span>{quote.role}</span>
          </figcaption>
        </figure>
        <dl className={s.proofStats}>
          {STATS.map((st) => (
            <div key={st.label}>
              <dd>{st.value}</dd>
              <dt>{st.label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
