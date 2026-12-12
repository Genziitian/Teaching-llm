import { Plus } from 'lucide-react';
import s from '../home-v2.module.css';
import { FAQ } from '../content';

export default function Faq() {
  return (
    <section className={s.section} id="faq">
      <div className={`${s.wrap} ${s.faqGrid}`}>
        <div className={s.head}>
          <span className={s.label}>FAQ</span>
          <h2 className={s.h2}>Before you enrol.</h2>
          <p className={s.lede}>
            Something else? Ask in our{' '}
            <a href="https://chat.whatsapp.com/Gi4D9yAd99p7q1XeVh0J1e" target="_blank" rel="noopener noreferrer">WhatsApp community</a>.
          </p>
        </div>

        <div className={s.faq}>
          {FAQ.map((f, i) => (
            <details key={f.q} open={i === 0}>
              <summary>
                {f.q}
                <Plus size={16} strokeWidth={2} className={s.faqIcon} />
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
