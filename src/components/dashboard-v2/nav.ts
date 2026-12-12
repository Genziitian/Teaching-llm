import {
  BookOpen,
  Briefcase,
  ChartPie,
  CalendarDays,
  CreditCard,
  FlaskConical,
  Gift,
  Info,
  LayoutGrid,
  LifeBuoy,
  Megaphone,
  MessageSquareHeart,
  PhoneCall,
  Presentation,
  Radio,
  Settings,
  ShoppingBag,
  Shield,
  Tag,
  User,
  Users,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

export const BASE = '/v2';

export type NavItem = {
  href: string;
  label: string;
  desc: string;
  icon: LucideIcon;
  external?: boolean;
  roles?: string[];
  menuPath?: string;
};

export const PRIMARY: NavItem[] = [
  { href: `${BASE}`, label: 'Home', desc: 'Your week at a glance', icon: LayoutGrid },
  { href: '/courses', label: 'Courses', desc: 'Lectures, notes and PYQs', icon: BookOpen },
  { href: `${BASE}/live`, label: 'Live', desc: 'Live classes and recordings', icon: Radio, menuPath: '/live' },
  { href: `${BASE}/calendar`, label: 'Calendar', desc: 'Classes, quizzes and deadlines', icon: CalendarDays, menuPath: '/calendar' },
  { href: '/community', label: 'Community', desc: 'Discussion, course groups and personal chats', icon: Users },
];

export const MORE: NavItem[] = [
  { href: '/courses/explore', label: 'Store', desc: 'Courses for the next term', icon: ShoppingBag },
  { href: '/free-resources', label: 'Free resources', desc: 'Notes, PYQs and free courses', icon: Gift },
  { href: 'https://quiz.genziitian.in/', label: 'Quiz Lab', desc: 'Practice quizzes, opens in a new tab', icon: FlaskConical, external: true },
  { href: '/announcements', label: 'Announcements', desc: 'News from your courses', icon: Megaphone },
  { href: '/jobs', label: 'Jobs', desc: 'Internships and roles for BS students', icon: Briefcase },
  { href: '/lesson-studio', label: 'Lesson Studio', desc: 'Open the lesson workspace', icon: Presentation },
  { href: '/support', label: 'Support', desc: 'Tickets, calls and GenZie', icon: LifeBuoy, roles: ['STUDENT', 'MANAGER'] },
  { href: '/feedback', label: 'Feedback', desc: 'Course feedback and reviews', icon: MessageSquareHeart },
  { href: '/company/about-us', label: 'About us', desc: 'The team behind Gen-Z IITian', icon: Info },
];

export const ACCOUNT: NavItem[] = [
  { href: '/profile', label: 'Profile', desc: 'Your details and badges', icon: User },
  { href: '/my-transactions', label: 'My transactions', desc: 'Orders and invoices', icon: CreditCard },
  { href: '/settings', label: 'Settings', desc: 'Notifications, language, theme', icon: Settings },
];

export const STAFF: NavItem[] = [
  { href: '/manage', label: 'Manage content', desc: 'Courses, sessions and platform tools', icon: Wrench, roles: ['MANAGER', 'MODERATOR'] },
  { href: '/admin', label: 'User admin', desc: 'Accounts, enrolments and permissions', icon: Shield, roles: ['MANAGER'] },
  { href: '/data-analysis', label: 'Data analysis', desc: 'Platform metrics and student activity', icon: ChartPie, roles: ['MANAGER'] },
  { href: '/support/calls', label: 'Call center', desc: 'Incoming, scheduled and past support calls', icon: PhoneCall, roles: ['MANAGER'] },
  { href: '/transactions', label: 'Transactions', desc: 'Student payments and revenue', icon: CreditCard, roles: ['MANAGER'] },
  { href: '/manage/coupons', label: 'Coupons', desc: 'Create and manage discounts', icon: Tag, roles: ['MANAGER'] },
  { href: '/manage/employees', label: 'Employees', desc: 'Manage staff records', icon: Users, roles: ['MANAGER'] },
  { href: '/manage/one-on-one', label: '1:1 bookings', desc: 'Manage mentorship bookings', icon: CalendarDays, roles: ['MANAGER'] },
  { href: '/manage/storefront-tools', label: 'Storefront tools', desc: 'Website, resources and storefront settings', icon: Wrench, roles: ['MANAGER'] },
];

export function isActive(path: string, href: string) {
  if (href === BASE) return path === BASE || path === `${BASE}/` || path === '/dashboard';
  if (href === `${BASE}/live` || href === `${BASE}/calendar`) {
    const feature = href.slice(BASE.length);
    return path === href || path === feature;
  }
  if (href === '/courses' && path.startsWith('/courses/explore')) return false;
  return path === href || path.startsWith(`${href}/`);
}
