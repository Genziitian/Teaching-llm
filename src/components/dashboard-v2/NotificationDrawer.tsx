'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, Bell, CheckCheck, ChevronDown, LifeBuoy, Megaphone, Radio, ShoppingBag, Sparkles, Users, X, type LucideIcon } from 'lucide-react';
import { useUserData } from '@/components/UserDataProvider';
import s from './notification-drawer.module.css';

type Notification = {
  id: string;
  title: string;
  content: string;
  type: string;
  isRead: boolean;
  announcementId: string | null;
  createdAt: string;
};

const FILTERS = ['All', 'Announcements', 'Live', 'Community', 'Support', 'Purchases'] as const;
const PAGE_SIZE = 30;

function section(notification: Notification) {
  const title = notification.title.toLowerCase();
  if (notification.announcementId || title.includes('announcement')) return 'Announcements';
  if (notification.type.toLowerCase() === 'community') return 'Community';
  if (/support|ticket|chat|agent/.test(title)) return 'Support';
  if (/purchase|payment|order/.test(title)) return 'Purchases';
  if (/live|session|class/.test(title)) return 'Live';
  return 'Updates';
}

// Each section gets its own icon and tile colour so the list scans quickly.
const SECTION_ICON: Record<string, { icon: LucideIcon; tone: string }> = {
  Announcements: { icon: Megaphone, tone: 'ink' },
  Community: { icon: Users, tone: 'lime' },
  Support: { icon: LifeBuoy, tone: 'well' },
  Purchases: { icon: ShoppingBag, tone: 'well' },
  Live: { icon: Radio, tone: 'cobalt' },
  Updates: { icon: Sparkles, tone: 'soft' },
};

function notificationPath(notification: Notification, role?: string) {
  if (notification.announcementId) return `/announcements?id=${encodeURIComponent(notification.announcementId)}`;
  switch (section(notification)) {
    case 'Announcements': return '/announcements';
    case 'Community': return '/community';
    case 'Support': return '/support';
    case 'Purchases': return role === 'MANAGER' ? '/transactions' : '/my-transactions';
    case 'Live': return '/live';
    default: return notification.title.toLowerCase().includes('lecture') ? '/courses' : undefined;
  }
}

export default function NotificationDrawer({ role, onClose }: { role?: string; onClose: () => void }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const { notifications, mutateNotifications } = useUserData();
  const newest = notifications as Notification[];
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const [older, setOlder] = useState<Notification[]>([]);
  const [read, setRead] = useState<string[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const currentIds = new Set(newest.map(notification => notification.id));
  const all = [...newest, ...older.filter(notification => !currentIds.has(notification.id))];
  const shown = all.filter(notification => filter === 'All' || section(notification) === filter);
  const isUnread = (notification: Notification) => !notification.isRead && !read.includes(notification.id);
  const unreadCount = all.filter(isUnread).length;

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  async function loadOlder() {
    const cursor = all.at(-1)?.id;
    if (pending || !cursor) return;
    setPending(true);
    setError('');
    try {
      const response = await fetch(`/api/notifications?after=${encodeURIComponent(cursor)}`);
      if (!response.ok) throw new Error();
      const page: Notification[] = await response.json();
      setOlder(values => [...values, ...page]);
      setHasMore(page.length === PAGE_SIZE);
    } catch {
      setError('Could not load older notifications.');
    } finally {
      setPending(false);
    }
  }

  async function markAllRead() {
    if (pending) return;
    setPending(true);
    setError('');
    try {
      const response = await fetch('/api/notifications/read-all', { method: 'POST' });
      if (!response.ok) throw new Error();
      setRead(all.map(notification => notification.id));
      setOlder(values => values.map(notification => ({ ...notification, isRead: true })));
      mutateNotifications();
    } catch {
      setError('Could not mark notifications as read.');
    } finally {
      setPending(false);
    }
  }

  async function openNotification(notification: Notification) {
    if (isUnread(notification)) {
      try {
        const response = await fetch(`/api/notifications/${encodeURIComponent(notification.id)}`, { method: 'PUT' });
        if (!response.ok) throw new Error();
        setRead(values => [...values, notification.id]);
        mutateNotifications();
      } catch {
        setError('Could not mark this notification as read.');
        return;
      }
    }
    const path = notificationPath(notification, role);
    if (path) {
      onClose();
      router.push(path);
    }
  }

  return (
    <dialog
      ref={dialog}
      className={s.drawer}
      aria-labelledby="v2-notification-title"
      onCancel={onClose}
      onClick={event => {
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.target === event.currentTarget && event.clientX < rect.left) onClose();
      }}
    >
      <div className={s.body}>
        <header className={s.header}>
          <div className={s.heading}>
            <h2 id="v2-notification-title">Notifications</h2>
            {unreadCount > 0 ? <span className={s.count}>{unreadCount} new</span> : <p>You’re all caught up</p>}
          </div>
          <button type="button" className={s.close} aria-label="Close notifications" onClick={onClose}><X size={19} /></button>
        </header>
        <div className={s.filters} role="group" aria-label="Filter notifications">
          {FILTERS.map(item => (
            <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>
          ))}
        </div>
        <div className={s.scroll}>
          {error && <p className={s.error} role="alert">{error}</p>}
          {shown.length ? (
            <ul className={s.list}>
              {shown.map(notification => (
                <li key={notification.id}>
                  <button type="button" className={s.item} data-unread={isUnread(notification)} onClick={() => openNotification(notification)}>
                    {(() => {
                      const meta = SECTION_ICON[section(notification)] ?? SECTION_ICON.Updates;
                      return <span className={s.icon} data-tone={meta.tone}><meta.icon size={16} aria-hidden="true" /></span>;
                    })()}
                    <span className={s.text}>
                      <strong>{notification.title}</strong>
                      <span>{notification.content}</span>
                      <small>{section(notification)} · {new Date(notification.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</small>
                    </span>
                    {isUnread(notification) && <span className={s.unread} aria-label="Unread" />}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className={s.empty}>
              <span className={s.emptyIcon}><Bell size={23} aria-hidden="true" /></span>
              <p>{filter === 'All' ? 'No notifications yet' : `No ${filter.toLowerCase()} notifications`}</p>
            </div>
          )}
          {newest.length === PAGE_SIZE && hasMore && (
            <button type="button" className={s.more} disabled={pending} onClick={loadOlder}>
              Load older <ChevronDown size={15} />
            </button>
          )}
        </div>
        <footer className={s.footer}>
          {unreadCount > 0 && (
            <button type="button" className={s.markRead} disabled={pending} onClick={markAllRead}><CheckCheck size={16} /> Mark all read</button>
          )}
          <Link href="/settings" onClick={onClose}>Settings <ArrowUpRight size={14} /></Link>
          {(role === 'MANAGER' || role === 'MODERATOR') && (
            <Link href="/manage/notifications" onClick={onClose}>Manage notifications <ArrowUpRight size={14} /></Link>
          )}
        </footer>
      </div>
    </dialog>
  );
}
