import type { Metadata } from 'next';
import HomeV2 from '@/landing/home-v2/HomeV2';

export const metadata: Metadata = {
  title: 'Gen-Z IITian | Clear every term of your IIT degree',
  description:
    'Live lectures, PYQ drills and mentors for IIT Madras BS students at the Qualifier, Foundation and Diploma levels.',
};

// Preview route for the redesigned home page. Swap into src/app/(landing)/page.tsx once approved.
export default function Page() {
  return <HomeV2 />;
}
