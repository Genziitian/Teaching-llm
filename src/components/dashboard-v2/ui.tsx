import type { ReactNode } from 'react';
import u from './ui.module.css';
import type { Tone } from './data';

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

export const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export function PageHead({
  eyebrow,
  title,
  sub,
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  sub?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className={u.head}>
      <div>
        {eyebrow && <p className={u.eyebrow}>{eyebrow}</p>}
        <h1>{title}</h1>
        {sub && <p className={u.sub}>{sub}</p>}
      </div>
      {children && <div className={u.headActions}>{children}</div>}
    </div>
  );
}

export function Seg<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly T[];
  value: T;
  onChange: (v: NoInfer<T>) => void;
  label: string;
}) {
  return (
    <div className={u.seg} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o} type="button" role="radio" aria-checked={value === o} className={cx(value === o && u.segOn)} onClick={() => onChange(o)}>
          {o}
        </button>
      ))}
    </div>
  );
}

export function Avatar({ name, tone = 'cobalt', size = 36 }: { name: string; tone?: Tone | 'well'; size?: number }) {
  return (
    <span className={cx(u.avatar, u[`av_${tone}`])} style={{ width: size, height: size, fontSize: size * 0.4 }} aria-hidden>
      {name[0]}
    </span>
  );
}

export function Status({ tone, children }: { tone: 'cobalt' | 'lime' | 'plain' | 'ink' | 'red'; children: ReactNode }) {
  return <em className={cx(u.status, u[`st_${tone}`])}>{children}</em>;
}

export function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className={cx(u.switch, on && u.switchOn)} onClick={() => onChange(!on)}>
      <i />
    </button>
  );
}

/** Dot / ring / grid art strip, used on course and store cards. */
export function Art({ tone, kind = 0, children }: { tone: Tone; kind?: number; children?: ReactNode }) {
  return <div className={cx(u.art, u[`art_${tone}`], u[`artK${kind % 3}`])}>{children}</div>;
}
