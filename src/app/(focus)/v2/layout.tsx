import type { Metadata } from 'next';
import Shell from '@/components/dashboard-v2/Shell';

// The focus layout guards entry to the dashboard preview.
export const metadata: Metadata = { title: 'Dashboard | Gen-Z IITian' };

export default function V2Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Geist:wght@300..700&family=Geist+Mono:wght@400;500&display=swap"
      />
      <Shell>{children}</Shell>
    </>
  );
}
