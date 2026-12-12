import type { Metadata } from 'next';
import HomeV3 from '@/landing/home-v3/HomeV3';

export const metadata: Metadata = {
  title: 'Gen-Z IITian | Clear every term of your IIT degree',
  description:
    'Daily live classes, topic-wise PYQs, premium notes, doubt rooms and 1:1 tutors for IIT Madras BS students at the Qualifier, Foundation and Diploma levels.',
};

// Main home page. The previous home is still at src/landing/pages/Home.tsx.
export default function Page() {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Geist:wght@400;500;600&family=Geist+Mono:wght@500;600&display=swap"
      />
      <HomeV3 />
    </>
  );
}
