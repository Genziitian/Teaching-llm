export const DASHBOARD_PREVIEW_COOKIE = 'dashboard-v2-preview';

const featurePaths: Record<string, string> = {
  announcements: '/announcements',
  community: '/community',
  courses: '/courses',
  feedback: '/feedback',
  jobs: '/jobs',
  profile: '/profile',
  resources: '/free-resources',
  settings: '/settings',
  store: '/courses/explore',
  support: '/support',
  transactions: '/my-transactions',
  admin: '/admin',
  manage: '/manage',
  'data-analysis': '/data-analysis',
};

export function getDashboardPreviewDestination(pathname: string): string | undefined {
  const [, , feature, ...rest] = pathname.split('/');
  const destination = Object.hasOwn(featurePaths, feature) ? featurePaths[feature] : undefined;
  return destination && [destination, ...rest].join('/');
}
