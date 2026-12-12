import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import s from './home-v3.module.css';

export default function FounderBanner({ founder = false }: { founder?: boolean }) {
  return (
    <section className={`${s.banner} ${founder ? s.founder : s.guide}`}>
      <div className={s.portrait}>
        {founder ? (
          <svg viewBox="330 185 1670 1315" role="img" aria-label="Sriram, founder of Gen-Z IITian">
            {/* Keep the source photo intact. The silhouette follows IMG_5007 at its original dimensions. */}
            <defs>
              <clipPath id="founder-silhouette">
                <path d="M373 1500 Q390 1390 439 1272 L503 1139 Q560 1002 674 966 L810 925 Q863 887 886 886 L892 851 Q878 811 869 741 Q817 742 825 657 Q830 640 845 651 L834 566 Q793 453 845 386 Q871 341 950 300 Q1021 216 1137 246 Q1280 241 1336 350 Q1380 426 1319 482 L1298 586 L1282 717 Q1279 783 1241 842 Q1291 847 1324 891 L1388 914 Q1481 881 1522 927 L1618 1004 Q1682 1057 1717 1149 L1791 1321 Q1804 1352 1840 1377 Q1905 1420 1920 1500Z" />
              </clipPath>
            </defs>
            <image href="/landing-assets/sriram-founder.jpg" width="2000" height="1500" clipPath="url(#founder-silhouette)" />
          </svg>
        ) : (
          <Image src="/landing-assets/sriram-guide.png" alt="" width={850} height={638} sizes="(max-width: 760px) 270px, 30vw" />
        )}
      </div>
      <div className={s.message}>
        <div className={s.bannerText}>
          {founder && <strong>Founder, Gen-Z IITian</strong>}
          <h2>{founder ? 'Hi, I’m Sriram.' : 'Not sure where to start?'}</h2>
          <p>{founder
            ? 'I started Gen-Z IITian so that when you get stuck studying at home, you have someone to ask.'
            : 'Tell us your level and subjects. We’ll help you pick a course.'}</p>
        </div>
        <a className={`${s.pill} ${s.pillLime}`} href={founder ? '/about' : '/contact'}>
          {founder ? 'Meet the team' : 'Ask the team'} <ArrowRight size={18} />
        </a>
      </div>
    </section>
  );
}
