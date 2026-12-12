'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Bell, ChevronsUpDown, LogOut, Menu, PanelLeftClose, PanelLeftOpen, Search, X } from 'lucide-react';
import useSWR from 'swr';
import { useUserData } from '@/components/UserDataProvider';
import { SupportCallListener } from '@/components/support/SupportCall';
import GenieWidget from '@/components/genie/GenieWidget';
import { PLAY_STORE_URL } from '@/lib/app-links';
import { DEFAULT_HIDDEN_MENUS } from '@/lib/menu-visibility-config';
import d from './dashboard-v2.module.css';
import u from './ui.module.css';
import GenZie from './GenZie';
import { ACCOUNT, BASE, MORE, PRIMARY, STAFF, isActive, type NavItem } from './nav';
import { USER } from './data';
import NotificationDrawer from './NotificationDrawer';
import { DashboardPreviewContext } from './PreviewContext';
import { PageHead } from './ui';

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ');
type Panel = null | 'notif' | 'me' | 'search' | 'sheet';

type LinkExtra = { 'aria-current'?: 'page'; title?: string };

function NavLink({
  item,
  className,
  children,
  onClick,
  ...extra
}: { item: NavItem; className?: string; children: React.ReactNode; onClick?: () => void } & LinkExtra) {
  if (item.external) {
    return (
      <a href={item.href} className={className} target="_blank" rel="noopener noreferrer" onClick={onClick} {...extra}>
        {children}
      </a>
    );
  }
  return (
    <Link href={item.href} className={className} onClick={onClick} {...extra}>
      {children}
    </Link>
  );
}

const GROUPS: { label?: string; items: NavItem[] }[] = [
  { items: PRIMARY },
  { label: 'Explore', items: MORE.slice(0, 6) },
  { label: 'Help', items: MORE.slice(6) },
  { label: 'Staff', items: STAFF },
];

const FEATURE_HEADINGS: Record<string, { title: string; description: string }> = {
  '/courses': { title: 'My courses', description: 'Your enrolled courses, lectures and study materials.' },
  '/admin': { title: 'User admin', description: 'Find accounts and manage enrolments, access and permissions.' },
  '/manage': { title: 'Manage content', description: 'Manage courses, sessions, announcements and materials.' },
  '/manage/coupons': { title: 'Coupons', description: 'Create discounts and track how they’re used.' },
  '/manage/notifications': { title: 'Manage notifications', description: 'Send announcements and review push campaigns.' },
  '/data-analysis': { title: 'Data analysis', description: 'Track enrolment, engagement and activity across the platform.' },
  '/free-resources': { title: 'Free resources', description: 'Free courses, notes, summaries and formula sheets.' },
  '/announcements': { title: 'Announcements', description: 'News and updates from your courses and the team.' },
  '/jobs': { title: 'Jobs', description: 'Paid roles for IIT Madras BS students. Apply in a couple of minutes.' },
  '/lesson-studio': { title: 'Lesson Studio', description: 'Join your instructor’s classroom with the room code they share.' },
  '/support': { title: 'Support', description: 'Ask GenZie first. If it can’t help, raise a ticket or request a call.' },
  '/feedback': { title: 'Feedback', description: 'Tell us how your courses and the website are working for you.' },
  '/my-transactions': { title: 'My transactions', description: 'Every order, refund and invoice on your account.' },
  '/settings': { title: 'Settings', description: 'Notifications, language and app preferences.' },
  '/profile': { title: 'Profile', description: 'Your details, as shown to mentors and classmates.' },
  '/transactions': { title: 'Transactions', description: 'Student payments and revenue.' },
  '/manage/employees': { title: 'Employees', description: 'Staff records and roles.' },
  '/manage/one-on-one': { title: '1:1 bookings', description: 'Mentorship bookings and availability.' },
  '/manage/storefront-tools': { title: 'Storefront tools', description: 'Website, resources and storefront settings.' },
};

// V2 is light-only for now. Older pages read the app's saved theme (Dark, Black or
// System), which would put dark-mode text on the light shell, so keep the page light
// while the shell is mounted and put the saved theme back when leaving it.
function useLightTheme() {
  useEffect(() => {
    const root = document.documentElement;
    const saved = root.getAttribute('data-theme');
    const force = () => {
      if (root.getAttribute('data-theme') !== 'light') root.setAttribute('data-theme', 'light');
    };
    force();
    const observer = new MutationObserver(force);
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => {
      observer.disconnect();
      if (saved) root.setAttribute('data-theme', saved);
    };
  }, []);
}

function useAccount() {
  const { userData } = useUserData();
  const user = userData?.user;
  const role = user?.role;
  const name: string = user?.name || 'Account';
  const detail = role === 'STUDENT'
    ? user?.iitmLevel || 'Student'
    : role ? role[0] + role.slice(1).toLowerCase() : '';
  return { name, role, detail, initial: name[0].toUpperCase() };
}

function useNarrow() {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1200px)');
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return narrow;
}

function Brand({ short }: { short?: boolean }) {
  return (
    <Link href={BASE} className={d.brand} aria-label="Gen-Z IITian home">
      <GenZie size={34} />
      {!short && 'Gen-Z IITian'}
    </Link>
  );
}

export default function Shell({ children, featurePage = false }: { children: React.ReactNode; featurePage?: boolean }) {
  const path = usePathname() ?? BASE;
  const account = useAccount();
  useLightTheme();
  const { notifications, unreadCounts } = useUserData();
  const unread = notifications.filter(notification => !notification.isRead).length;
  const { data: menuData } = useSWR<{ hidden: string[] }>('/api/menu-visibility', async (url: string) => {
    const response = await fetch(url);
    return response.ok ? response.json() : { hidden: DEFAULT_HIDDEN_MENUS };
  }, { revalidateOnFocus: false });
  const hiddenMenus = menuData?.hidden ?? DEFAULT_HIDDEN_MENUS;
  const canSee = (item: NavItem) =>
    (!item.roles || item.roles.includes(account.role ?? 'STUDENT')) &&
    (account.role === 'MANAGER' || !hiddenMenus.includes(item.menuPath ?? item.href));
  const groups = GROUPS.map(group => ({ ...group, items: group.items.filter(canSee) }))
    .filter(group => group.items.length > 0);
  const navigation = [...groups.flatMap(group => group.items), ...ACCOUNT];
  const active = navigation.filter(item => !item.external && isActive(path, item.href))
    .sort((a, b) => b.href.length - a.href.length)[0];
  const badges: Record<string, boolean> = {
    '/community': Boolean(unreadCounts?.community),
    '/announcements': Boolean(unreadCounts?.announcements),
    '/support': Boolean(unreadCounts?.support),
  };
  const [panel, setPanel] = useState<Panel>(null);
  const [collapsed, setCollapsed] = useState(false);
  const narrow = useNarrow();
  const rail = collapsed || narrow;
  const toggle = (p: Panel) => setPanel((cur) => (cur === p ? null : p));
  const close = () => setPanel(null);

  useEffect(close, [path]);
  useEffect(() => {
    setCollapsed(localStorage.getItem('v2-rail') === '1');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPanel('search');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const collapse = (v: boolean) => {
    setCollapsed(v);
    localStorage.setItem('v2-rail', v ? '1' : '0');
  };

  const mobilePrimary = [PRIMARY[0], PRIMARY[1], PRIMARY[2], PRIMARY[4]].filter(canSee);
  const mobileMore = [PRIMARY[3], ...MORE, ...STAFF].filter(canSee);
  const secondary = Boolean(active && !mobilePrimary.includes(active));
  const role = account.role;
  const supportsCalls = role === 'MANAGER' || role === 'STUDENT';
  const heading = featurePage ? FEATURE_HEADINGS[path] : undefined;
  const isHome = path === BASE || path === `${BASE}/`;

  return (
    <div className={cx(d.page, u.layout)} data-dashboard-v2="">
      <aside className={cx(u.side, rail && u.rail)} aria-label="Sidebar">
        <div className={u.sideHead}>
          <Brand short={rail} />
          {!narrow && (
            <button
              type="button"
              className={u.sideToggle}
              aria-label={rail ? 'Expand sidebar' : 'Collapse sidebar'}
              title={rail ? 'Expand sidebar' : 'Collapse sidebar'}
              onClick={() => collapse(!collapsed)}
            >
              {rail ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
            </button>
          )}
        </div>

        <nav className={u.sideNav} aria-label="Main">
          {groups.map((g, gi) => (
            <div key={gi} className={u.sideGroup}>
              {g.label && <p className={u.sideLabel}>{g.label}</p>}
              {g.items.map((item) => {
                const on = active?.href === item.href;
                return (
                  <NavLink
                    key={item.href}
                    item={item}
                    className={cx(u.sideLink, on && u.sideOn)}
                    aria-current={on ? 'page' : undefined}
                    title={rail ? item.label : undefined}
                  >
                    <item.icon size={18} strokeWidth={2} />
                    <span className={u.sideText}>{item.label}</span>
                    {item.external && <ArrowUpRight size={13} className={cx(u.sideExt, u.sideText)} />}
                    {badges[item.href] && <span className={u.navUnread} aria-label="New activity" />}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        {supportsCalls && !isHome && <Link href="/support" className={u.sideGenie} title={rail ? 'Ask GenZie' : undefined}>
          <GenZie size={rail ? 40 : 48} mood="happy" />
          <span className={u.sideText}>
            <strong>Ask GenZie</strong>
            <small>Stuck? Get an answer in seconds</small>
          </span>
        </Link>}

        <div className={u.anchor}>
          <button type="button" className={u.sideUser} aria-label="Account" aria-expanded={panel === 'me'} onClick={() => toggle('me')}>
            <span className={u.meAvatar}>{account.initial}</span>
            <span className={u.sideText}>
              <strong>{account.name}</strong>
              <small>{account.detail}</small>
            </span>
            <ChevronsUpDown size={15} className={u.sideText} />
          </button>
          {panel === 'me' && <AccountPanel path={path} onClose={close} side />}
        </div>
      </aside>

      <div className={u.main}>
        <header className={u.topRow}>
          <span className={cx(u.mobOnly, u.mobileBrand)}>
            <Brand />
          </span>
          <button type="button" className={cx(u.searchFake, u.deskOnly)} onClick={() => toggle('search')}>
            <Search size={16} />
            <span>Search courses and pages</span>
            <kbd>⌘K</kbd>
          </button>
          <div className={u.topTools}>
            <span className={cx(u.termChip, u.deskOnly)}>
              {USER.term}
            </span>
            <a
              className={u.playStore}
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Download app on Google Play (opens in a new tab)"
              title="Download app on Google Play"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#34A853" d="M3.5 20.5 14.2 12 3.5 3.5v17z" />
                <path fill="#FBBC04" d="M3.5 20.5 14.2 12l3.2 2.6-13.9 5.9z" />
                <path fill="#EA4335" d="M3.5 3.5 17.4 9.4 14.2 12 3.5 3.5z" />
                <path fill="#4285F4" d="M17.4 9.4 20.5 11c.7.4.7 1.6 0 2l-3.1 1.6L14.2 12l3.2-2.6z" />
              </svg>
            </a>
            <button type="button" className={cx(d.iconBtn, u.mobOnly)} aria-label="Search" onClick={() => toggle('search')}>
              <Search size={17} />
            </button>
            <div className={u.anchor}>
              <button
                type="button"
                className={cx(d.iconBtn, unread > 0 && d.bell)}
                aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
                aria-haspopup="dialog"
                aria-expanded={panel === 'notif'}
                onClick={() => toggle('notif')}
              >
                <Bell size={17} />
              </button>
            </div>
            <div className={cx(u.anchor, u.mobOnly)}>
              <button type="button" className={d.me} aria-label="Account menu" onClick={() => toggle('me')}>
                {account.initial}
              </button>
              {panel === 'me' && <AccountPanel path={path} onClose={close} />}
            </div>
          </div>
        </header>

        <div className={cx(u.content, featurePage && u.featurePage)}>
          {heading && <PageHead title={heading.title} sub={heading.description} />}
          <DashboardPreviewContext.Provider value={true}>{children}</DashboardPreviewContext.Provider>
        </div>
      </div>

      {panel && panel !== 'search' && panel !== 'notif' && <button type="button" aria-label="Close menu" className={u.scrim} onClick={close} />}

      {!featurePage && supportsCalls && !isHome && (
        <Link href="/support" className={u.fab} aria-label="Ask GenZie">
          <GenZie size={52} />
          <span>Ask GenZie</span>
        </Link>
      )}

      <nav className={u.mobNav} aria-label="Main, mobile">
        {mobilePrimary.map((item) => {
          const on = active?.href === item.href && panel !== 'sheet';
          return (
            <Link key={item.href} href={item.href} className={cx(u.mobTab, on && u.mobOn)} aria-current={on ? 'page' : undefined}>
              <item.icon size={19} />
              <span>{item.label}</span>
            </Link>
          );
        })}
        <button type="button" className={cx(u.mobTab, (secondary || panel === 'sheet') && u.mobOn)} onClick={() => toggle('sheet')}>
          <Menu size={19} />
          <span>More</span>
        </button>
      </nav>

      {panel === 'sheet' && <MobileSheet path={path} items={mobileMore} onClose={close} />}
      {panel === 'search' && <SearchPanel items={navigation} onClose={close} />}
      {panel === 'notif' && <NotificationDrawer role={role} onClose={close} />}
      {isHome && role === 'STUDENT' && <GenieWidget userRole={role} userName={account.name} hideLauncher />}
      {!featurePage && supportsCalls && <SupportCallListener role={role} />}
    </div>
  );
}

/* ---------- account ---------- */

async function signOut() {
  await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
  window.location.href = '/login';
}

function AccountPanel({ path, onClose, side }: { path: string; onClose: () => void; side?: boolean }) {
  const account = useAccount();
  return (
    <div className={cx(u.pop, u.popMe, side && u.popSide)} role="menu">
      <div className={u.meCard}>
        <span className={u.meAvatar}>{account.initial}</span>
        <div>
          <strong>{account.name}</strong>
          <small>
            {account.detail}
          </small>
        </div>
      </div>
      {ACCOUNT.map((item) => (
        <NavLink key={item.href} item={item} className={cx(u.meLink, isActive(path, item.href) && u.moreOn)} onClick={onClose}>
          <item.icon size={16} />
          {item.label}
          {item.external && <ArrowUpRight size={13} className={u.push} />}
        </NavLink>
      ))}
      <button type="button" className={cx(u.meLink, u.danger)} onClick={signOut}>
        <LogOut size={16} />
        Sign out
      </button>
    </div>
  );
}

/* ---------- mobile sheet ---------- */

function MobileSheet({ path, items, onClose }: { path: string; items: NavItem[]; onClose: () => void }) {
  const account = useAccount();
  return (
    <div className={u.sheet} role="dialog" aria-label="More">
      <div className={u.sheetHead}>
        <div className={u.meCard}>
          <span className={u.meAvatar}>{account.initial}</span>
          <div>
            <strong>{account.name}</strong>
            <small>
              {account.detail}
            </small>
          </div>
        </div>
        <button type="button" className={d.iconBtn} aria-label="Close" onClick={onClose}>
          <X size={17} />
        </button>
      </div>
      <p className={u.popLabel}>Explore</p>
      <div className={u.sheetGrid}>
        {items.map((item) => (
          <NavLink key={item.href} item={item} className={cx(u.sheetItem, isActive(path, item.href) && u.moreOn)} onClick={onClose}>
            <span className={u.moreIcon}>
              <item.icon size={18} />
            </span>
            {item.label}
          </NavLink>
        ))}
      </div>
      <p className={u.popLabel}>Account</p>
      <div className={u.sheetList}>
        {ACCOUNT.map((item) => (
          <NavLink key={item.href} item={item} className={u.meLink} onClick={onClose}>
            <item.icon size={16} />
            {item.label}
          </NavLink>
        ))}
        <button type="button" className={cx(u.meLink, u.danger)} onClick={signOut}>
          <LogOut size={16} />
          Sign out
        </button>
      </div>
    </div>
  );
}

/* ---------- search (Ctrl K) ---------- */

function SearchPanel({ items, onClose }: { items: NavItem[]; onClose: () => void }) {
  const [q, setQ] = useState('');
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus(), []);

  const { data } = useSWR<{ id: string; name: string; subject?: string }[]>('/api/courses', async (url: string) => {
    const response = await fetch(url);
    if (!response.ok) return [];
    const result = await response.json();
    return Array.isArray(result) ? result : result.courses ?? [];
  });
  const results = useMemo(() => {
    const pages = items.map((item) => ({ href: item.href, title: item.label, sub: item.desc, group: 'Pages', external: item.external }));
    const courses = (data ?? []).map((course) => ({
      href: `/courses/${course.id}`, title: course.name, sub: course.subject ?? '', group: 'Courses', external: false,
    }));
    const term = q.trim().toLowerCase();
    const all = [...pages, ...courses];
    return (term ? all.filter((result) => `${result.title} ${result.sub}`.toLowerCase().includes(term)) : all.slice(0, 9)).slice(0, 12);
  }, [data, items, q]);

  return (
    <div className={u.modalWrap} onClick={onClose}>
      <div className={u.search} role="dialog" aria-label="Search" onClick={(e) => e.stopPropagation()}>
        <div className={u.searchBar}>
          <Search size={18} />
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search courses and pages" aria-label="Search courses and pages" />
          <kbd>Esc</kbd>
        </div>
        <ul className={u.searchList}>
          {results.map((r, i) => (
            <li key={r.href + r.title}>
              {(i === 0 || results[i - 1].group !== r.group) && <p className={u.popLabel}>{r.group}</p>}
              <a href={r.href} target={r.external ? '_blank' : undefined} rel={r.external ? 'noopener noreferrer' : undefined} onClick={onClose}>
                <strong>{r.title}</strong>
                <small>{r.sub}</small>
              </a>
            </li>
          ))}
          {!results.length && <li className={u.notifEmpty}>No matches for “{q}”.</li>}
        </ul>
      </div>
    </div>
  );
}
