import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import LaunchpadPage from '@/landing/launchpad/LaunchpadPage';
import { LAUNCHPAD, LP_ORDER, type LpKey } from '@/landing/launchpad/content';

export function generateStaticParams() {
  return LP_ORDER.map((program) => ({ program }));
}

export function generateMetadata({ params }: { params: { program: string } }): Metadata {
  const page = LAUNCHPAD[params.program as LpKey];
  if (!page) return {};
  return { title: page.metaTitle, description: page.metaDescription };
}

export default function Page({ params }: { params: { program: string } }) {
  if (!(params.program in LAUNCHPAD)) notFound();
  return <LaunchpadPage program={params.program as LpKey} />;
}
