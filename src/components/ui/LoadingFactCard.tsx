'use client';

import React from 'react';
import { LoadingFact } from '@/lib/facts/loading-facts-data';

export interface LoadingFactCardProps {
  fact: LoadingFact | null;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Loading fact tile in the redesign's "sunk" style: mono label, hairline border, no shadows.
 * Rare / Ultra rare facts keep a visible badge (coupon facts depend on it).
 */
export default function LoadingFactCard({ fact, className = '', style = {} }: LoadingFactCardProps) {
  if (!fact) return null;

  const isRare = fact.rarity === 'RARE';
  const isUltraRare = fact.rarity === 'ULTRA_RARE';
  const isCoupon = fact.isCoupon;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`genz-loading-fact-card${isUltraRare ? ' is-ultra' : isRare ? ' is-rare' : ''} ${className}`}
      style={style}
    >
      <svg className="genz-loading-fact-card__mascot" viewBox="0 0 120 120" aria-hidden="true">
        <g fill="#2546f5">
          <circle cx="40" cy="62" r="25" />
          <circle cx="62" cy="44" r="29" />
          <circle cx="84" cy="62" r="23" />
          <circle cx="60" cy="74" r="28" />
        </g>
        <ellipse cx="48" cy="62" rx="10" ry="12" fill="#fff" />
        <ellipse cx="72" cy="62" rx="10" ry="12" fill="#fff" />
        <circle className="genz-loading-fact-card__pupil" cx="51" cy="59" r="5" fill="#141414" />
        <circle className="genz-loading-fact-card__pupil" cx="75" cy="59" r="5" fill="#141414" />
        <path d="M70 82 q5 5 10 0" stroke="#141414" strokeWidth="3" fill="none" strokeLinecap="round" />
      </svg>
      <div className="genz-loading-fact-card__copy">
        <div className="genz-loading-fact-card__head">
          <span className="genz-loading-fact-card__label">Did you know?</span>
          {isUltraRare && <span className="genz-loading-fact-card__badge genz-loading-fact-card__badge--ultra">{isCoupon ? 'Ultra rare 💎' : 'Ultra rare 🔥'}</span>}
          {isRare && <span className="genz-loading-fact-card__badge">Rare ✨</span>}
        </div>
        <p className="genz-loading-fact-card__text">{fact.text}</p>
        <span className="genz-loading-fact-card__dots" aria-hidden="true"><i /><i /><i /></span>
      </div>

      <style>{`
        .genz-loading-fact-card {
          width: 100%; max-width: 560px; margin: 0 auto; box-sizing: border-box; text-align: left;
          display: flex; align-items: center; gap: 16px;
          padding: 18px 20px; border-radius: 22px;
          background: #fff; border: 2px solid #141414; box-shadow: 0 4px 0 #141414;
          color: #141414;
          font-family: 'Geist', system-ui, -apple-system, sans-serif;
          animation: loadingFactFadeIn .3s cubic-bezier(.16, 1, .3, 1);
        }
        .genz-loading-fact-card.is-rare { background: #f6fde0; }
        .genz-loading-fact-card.is-ultra { border-color: #ff6b4a; box-shadow: 0 4px 0 #ff6b4a; }
        .genz-loading-fact-card__mascot { flex: none; width: 64px; height: 64px; animation: loadingFactFloat 2.4s ease-in-out infinite; }
        .genz-loading-fact-card__pupil { animation: loadingFactLook 3.2s ease-in-out infinite; }
        .genz-loading-fact-card__copy { min-width: 0; flex: 1; }
        .genz-loading-fact-card__head { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; flex-wrap: wrap; }
        .genz-loading-fact-card__label {
          font-family: 'Fraunces', Georgia, serif; font-size: 17px; font-weight: 700; letter-spacing: -.01em; color: #141414;
        }
        .genz-loading-fact-card__badge {
          font-size: 11.5px; font-weight: 600; padding: 2px 9px; border-radius: 999px;
          background: #c6f432; color: #141414;
        }
        .genz-loading-fact-card__badge--ultra { background: #ff6b4a; color: #fff; }
        .genz-loading-fact-card__text { margin: 0; font-size: 14.5px; line-height: 1.55; color: #3d3d39; word-break: break-word; white-space: pre-line; }
        .genz-loading-fact-card__dots { display: inline-flex; gap: 5px; margin-top: 10px; }
        .genz-loading-fact-card__dots i { width: 7px; height: 7px; border-radius: 50%; background: #2546f5; animation: loadingFactDot 1.2s ease-in-out infinite; }
        .genz-loading-fact-card__dots i:nth-child(2) { background: #c6f432; animation-delay: .15s; }
        .genz-loading-fact-card__dots i:nth-child(3) { background: #141414; animation-delay: .3s; }
        @keyframes loadingFactFadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes loadingFactFloat { 50% { transform: translateY(-4px) rotate(-3deg); } }
        @keyframes loadingFactLook { 0%, 40% { transform: none; } 50%, 90% { transform: translate(-3px, 2px); } }
        @keyframes loadingFactDot { 0%, 100% { opacity: .3; transform: translateY(0); } 50% { opacity: 1; transform: translateY(-3px); } }
        @media (prefers-reduced-motion: reduce) { .genz-loading-fact-card__mascot, .genz-loading-fact-card__pupil, .genz-loading-fact-card__dots i { animation: none; } }
        @media (max-width: 480px) { .genz-loading-fact-card { max-width: 100%; gap: 12px; padding: 14px; } .genz-loading-fact-card__mascot { width: 48px; height: 48px; } .genz-loading-fact-card__text { font-size: 13.5px; } }
      `}</style>
    </div>
  );
}

export { LoadingFactCard };
