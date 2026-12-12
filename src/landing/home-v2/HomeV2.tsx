import s from './home-v2.module.css';
import Hero from './sections/Hero';
import Features from './sections/Features';
import Method from './sections/Method';
import Cohorts from './sections/Cohorts';
import Compare from './sections/Compare';
import Stories from './sections/Stories';
import Mentorship from './sections/Mentorship';
import Faq from './sections/Faq';
import Footer from './sections/Footer';

// Redesigned storefront home. Self-contained: its own nav (inside Hero), footer and CSS module.
export default function HomeV2() {
  return (
    <div className={s.page}>
      <main>
        <Hero />
        <Features />
        <Method />
        <Cohorts />
        <Compare />
        <Stories />
        <Mentorship />
        <Faq />
      </main>
      <Footer />
    </div>
  );
}
