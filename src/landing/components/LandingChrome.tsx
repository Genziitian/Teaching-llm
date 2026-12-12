'use client';

import React, { useEffect } from 'react';
import { useLocation, useSearchParams } from '@/landing/shims/router';
import { saveReferralCookie } from '@/landing/lib/referral';
import ErrorBoundary from '@/landing/components/ErrorBoundary';
import LoginModal from '@/landing/components/LoginModal';
import WelcomeModal from '@/landing/components/WelcomeModal';
import PromoStrip from '@/landing/home-v3/PromoStrip';
import { SiteHeader, SiteFooterBar } from '@/landing/home-v3/SiteChrome';
import CartReminderModal from '@/landing/components/CartReminderModal';

// Captures ?ref=CODE from the URL and saves it to localStorage with 24h expiry
function ReferralCapture() {
  const [searchParams] = useSearchParams();
  useEffect(() => {
    const refCode = searchParams.get('ref');
    if (refCode) saveReferralCookie(refCode);
  }, [searchParams]);
  return null;
}

// Scrolls to top on every route change so new pages always start from the header
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function LandingChrome({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const path = location.pathname;
  const isCheckoutPage = path.startsWith('/checkout/');
  const isManagerPage = path.startsWith('/manager');
  const isCareerApplyPage = path.startsWith('/careers/apply');
  // Redesigned home ships its own nav and footer
  const isHome = path === '/' || path === '/home-v2' || path === '/home-v3';

  // Global SEO settings (optional; served by the /api/site routes)
  useEffect(() => {
    fetch('/api/site/settings')
      .then((res) => (res.ok ? res.json() : null))
      .then((config) => {
        if (!config) return;
        if (config.site_title) document.title = config.site_title;
        if (config.site_description) {
          let meta = document.querySelector('meta[name="description"]');
          if (!meta) {
            meta = document.createElement('meta');
            meta.setAttribute('name', 'description');
            document.head.appendChild(meta);
          }
          meta.setAttribute('content', config.site_description);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <>
      <LoginModal />
      <WelcomeModal />
      <ReferralCapture />
      <ErrorBoundary>
        <div className="min-h-screen bg-white text-[#0b1120] font-sans selection:bg-blue-100 flex flex-col">
          <ScrollToTop />
          {!isCheckoutPage && <CartReminderModal />}
          {isManagerPage ? null : isHome ? (
            <PromoStrip />
          ) : (
            <>
              {!isCheckoutPage && <PromoStrip />}
              <SiteHeader />
            </>
          )}
          <main className={`flex-grow ${isHome || isManagerPage ? '' : 'site-v3'}`}>{children}</main>
          {/* Checkout and job applications stay focused: no footer. */}
          {!isCheckoutPage && !isManagerPage && !isCareerApplyPage && !isHome && <SiteFooterBar />}
        </div>
      </ErrorBoundary>
    </>
  );
}
