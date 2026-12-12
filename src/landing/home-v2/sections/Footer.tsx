import { ChevronRight } from 'lucide-react';
import s from '../home-v2.module.css';
import Logo from '../Logo';

const COLUMNS = [
  {
    title: 'Learn',
    links: [
      { label: 'All courses', href: '/explore/courses' },
      { label: 'Syllabus', href: '/syllabus' },
      { label: 'Resources', href: '/resources' },
      { label: '1:1 Mentorship', href: '/one-to-one' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '/about' },
      { label: 'Careers', href: '/careers' },
      { label: 'Blog', href: '/blog' },
      { label: 'Contact', href: '/contact' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Terms', href: '/terms' },
      { label: 'Privacy', href: '/privacy' },
      { label: 'Refunds', href: '/refund' },
    ],
  },
];

const SOCIAL = [
  { label: 'YouTube', href: 'https://youtube.com/@Gen-ZIITian/' },
  { label: 'WhatsApp', href: 'https://chat.whatsapp.com/Gi4D9yAd99p7q1XeVh0J1e' },
  { label: 'Instagram', href: 'https://www.instagram.com/genz_iitian/' },
];

export default function Footer() {
  return (
    <footer className={s.footer}>
      <div className={s.wrap}>
        <div className={s.foot}>
          <div className={s.footTop}>
            <h2>The Sept term starts soon. Start it prepared.</h2>
            <div className={s.footCtas}>
              <a href="/explore/courses" className={`${s.btn} ${s.btnWhite}`}>
                Enrol now <ChevronRight size={14} strokeWidth={2.5} />
              </a>
              <a href="/newsletter" className={`${s.btn} ${s.btnGlass}`}>Get term updates</a>
            </div>
          </div>

          <div className={s.footMid}>
            <div className={s.footBrand}>
              <Logo inverse />
              <p>Independent learning platform for IIT Madras BS degree students.</p>
            </div>
            {COLUMNS.map((col) => (
              <div key={col.title} className={s.footCol}>
                <h4>{col.title}</h4>
                <ul>
                  {col.links.map((l) => (
                    <li key={l.label}><a href={l.href}>{l.label}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className={s.footBase}>
            <span>&copy; {new Date().getFullYear()} Gen-Z IITian. Not affiliated with IIT Madras.</span>
            <span className={s.footSocial}>
              {SOCIAL.map((l) => (
                <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a>
              ))}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
