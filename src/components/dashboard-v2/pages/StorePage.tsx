'use client';

import { useState } from 'react';
import { Check, ShoppingBag, Tag } from 'lucide-react';
import d from '../dashboard-v2.module.css';
import u from '../ui.module.css';
import { STORE } from '../data';
import { Art, PageHead, Seg, cx, inr } from '../ui';

const LEVELS = ['All', 'Qualifier', 'Foundation', 'Diploma'] as const;
const TONES = ['cobalt', 'lime', 'ink'] as const;

export default function StorePage() {
  const [level, setLevel] = useState<(typeof LEVELS)[number]>('All');
  const [cart, setCart] = useState<string[]>([]);
  const items = STORE.filter((s) => level === 'All' || s.level === level);
  const total = STORE.filter((s) => cart.includes(s.id)).reduce((n, s) => n + s.price, 0);

  return (
    <div className={u.wrap}>
      <PageHead eyebrow="Sept 2026 term" title="Store" sub="Live batches and single subjects for the next term. Prices include all recordings and notes.">
        <Seg label="Level" options={LEVELS} value={level} onChange={setLevel} />
        <a href="/cart" className={u.btnDark}>
          <ShoppingBag size={15} /> Cart{cart.length ? ` · ${cart.length}` : ''}
        </a>
      </PageHead>

      <div className={u.storeGrid}>
        {items.map((s, i) => {
          const inCart = cart.includes(s.id);
          const owned = 'owned' in s && s.owned;
          const featured = 'featured' in s && s.featured;
          return (
            <article key={s.id} className={cx(d.card, u.storeCard, featured && u.storeFeatured)}>
              <Art tone={featured ? 'cobalt' : TONES[i % 3]} kind={i}>
                <span className={u.artLevel}>{s.level}</span>
                <span className={cx(u.artFlag, featured && u.artFlagLime)}>{s.tag}</span>
              </Art>
              <div className={u.courseBody}>
                <h2>{s.title}</h2>
                <p className={u.muted}>{s.subjects}</p>
                <div className={u.priceRow}>
                  <b>{inr(s.price)}</b>
                  {'was' in s && s.was && <del>{inr(s.was)}</del>}
                </div>
                <div className={d.tags}>
                  <span className={d.tagPlain}>{s.starts}</span>
                  <span className={d.tagPlain}>{s.format}</span>
                </div>
                <ul className={u.checks}>
                  {s.includes.map((x) => (
                    <li key={x}>
                      <Check size={14} strokeWidth={2.5} /> {x}
                    </li>
                  ))}
                </ul>
                {owned ? (
                  <span className={cx(u.btnSoft, u.btnBlock)}>Enrolled</span>
                ) : (
                  <button
                    type="button"
                    className={cx(inCart ? u.btnLime : featured ? u.btnBlue : u.btnDark, u.btnBlock)}
                    onClick={() => setCart((c) => (inCart ? c.filter((x) => x !== s.id) : [...c, s.id]))}
                  >
                    {inCart ? 'Added · remove' : 'Add to cart'}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <div className={cx(d.card, u.bundleBar)}>
        <Tag size={18} />
        <p>
          <strong>Bundle discount:</strong> add two or more subjects and the discount is applied at checkout.
        </p>
        {cart.length > 0 && (
          <a href="/checkout" className={u.btnBlue}>
            Checkout · {inr(total)}
          </a>
        )}
      </div>
    </div>
  );
}
