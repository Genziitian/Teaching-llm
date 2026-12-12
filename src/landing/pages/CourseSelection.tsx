'use client';
import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { useParams, useNavigate, Link } from '@/landing/shims/router';
import { motion, AnimatePresence } from 'motion/react';
import { rememberCheckout } from '@/landing/lib/abandonedCart';
import { apiService } from '@/landing/lib/api';
import { validateReferralCode, getReferralProfile } from '@/landing/lib/referral';
import { useAuth } from '@/landing/context/AuthContext';
import { Check, Loader2, ShieldCheck, AlertCircle, UserCheck, CreditCard, ArrowRight, Copy, CheckCheck, Star } from 'lucide-react';
import { resolveBundleDiscountConfig } from '@/landing/utils/bundleDiscount';

const RAZORPAY_SCRIPT_URL = "https://checkout.razorpay.com/v1/checkout.js";
const MIN_PROMO_ORDER_AMOUNT = 300;

interface SubCourse {
  courseId: string;
  courseName: string;
  price: number;
}

import StickyEnrollBanner from '@/landing/components/StickyEnrollBanner';

// Batch descriptions shown on the Qualifier checkout (prices come from the
// manager's pricing options; these are the per-plan feature lists).
const QUALIFIER_PLAN_FEATURES: Record<string, { highlight?: string; subjects: string; items: string[]; footnote?: string }> = {
  recorded: {
    subjects: 'CT, Stats 1, Maths 1, Eng 1',
    items: [
      'Week 1–4 Detailed Recording Lectures',
      'Recorded PYQs Session',
      'Weekly Doubt Session',
      'Graded Assignment Recordings',
      'Best Handwritten Notes',
      'Important Questions & Blueprint',
    ],
  },
  live: {
    subjects: 'CT, Stats 1, Maths 1, Eng 1',
    items: [
      'Week 1–4 Detailed Recording + Live Lectures',
      'Live PYQs Session',
      'Live Revision Session',
      'Weekly Doubt Session',
      'Graded Assignment Recordings',
      'Resume & LinkedIn Workshops',
      'Access to Exam Platform',
    ],
  },
  champion: {
    highlight: 'Full Refund if Not Qualified!',
    subjects: 'CT, Stats 1, Maths 1, Eng 1',
    items: [
      'All 4 Subjects + Live & Mentorship Sessions',
      'Recordings + Activities',
      'PYQs + Graded Assignments',
      'Dedicated Personal Mentorship',
      'Career Guidance & Support',
      'Lifetime Reattempt Support',
      'Access to Exam Platform',
    ],
    footnote: '*Terms & Conditions apply',
  },
};

// Map a manager-defined pricing option to its Qualifier feature set by name/type.
function getQualifierPlan(opt: any) {
  const n = (opt?.name || '').toLowerCase();
  const t = (opt?.type || '').toLowerCase();
  if (n.includes('champion')) return QUALIFIER_PLAN_FEATURES.champion;
  if (n.includes('live') || n.includes('advanced') || t === 'live') return QUALIFIER_PLAN_FEATURES.live;
  if (n.includes('record') || n.includes('basic') || t === 'recorded') return QUALIFIER_PLAN_FEATURES.recorded;
  return null;
}

export default function CourseSelection() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const { user, profile, loading: authLoading, openLoginModal } = useAuth();
  const navigate = useNavigate();

  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("Processing Enrollment...");
  const [profileSaved, setProfileSaved] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileError, setProfileError] = useState('');
  const profileRef = useRef<HTMLDivElement>(null);
  const savedProfileData = useRef({ name: '', gender: '', phone: '' });

  // Discount Logic
  const [discountCodeInput, setDiscountCodeInput] = useState('');
  const [appliedDiscountCode, setAppliedDiscountCode] = useState<string | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [appliedReferralCode, setAppliedReferralCode] = useState<string | null>(null);
  const [referralDiscount, setReferralDiscount] = useState(0);
  const [discountError, setDiscountError] = useState('');
  const [isApplyingDiscount, setIsApplyingDiscount] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [walletBalance, setWalletBalance] = useState(0);
  const [coinsApplied, setCoinsApplied] = useState(0);
  const [coinsToApply, setCoinsToApply] = useState(0);
  const [coinsError, setCoinsError] = useState('');
  const [selectedPricingTier, setSelectedPricingTier] = useState<number | null>(null);
  const [overriddenPrice, setOverriddenPrice] = useState<number | null>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const enrollCtaRef = useRef<HTMLButtonElement>(null);

  // 🔄 Auto-recovery for mobile users:
  // If the page reloads after a mobile redirect payment, check if any order was successfully PAID
  // in the last 10 minutes and redirect to success page automatically.
  useEffect(() => {
    if (!user || isProcessing || !course || selectedCourses.length === 0) return;

    const checkRecentPayment = async () => {
      try {
        const order = await apiService.getRecentPaidOrder();

        if (order) {
          const recentCourseIds = Array.isArray(order.course_ids) ? order.course_ids : [];
          
          // Calculate the course IDs currently being checked out
          const currentCourseIds = course.isBundle && Array.isArray(course.bundleCourses)
            ? course.bundleCourses
                .filter((bc: any) => selectedCourses.includes(bc.courseId))
                .flatMap((bc: any) => [bc.courseId, bc.courseId2, bc.courseId3].filter(Boolean))
            : selectedCourses;

          // Only auto-recover and redirect if the paid order actually matches the current selection
          const hasOverlap = currentCourseIds.some(id => recentCourseIds.includes(id));
          if (hasOverlap) {
            const courseTitle = course.isBundle 
              ? course.bundleCourses.filter((bc: any) => selectedCourses.includes(bc.courseId)).map((bc: any) => bc.courseName).join(', ')
              : course.name;

            navigate("/payment-success", { state: { courseTitle } });
          }
        }
      } catch (err) {
        console.error("Auto-recovery check failed:", err);
      }
    };

    // Small delay to give the webhook/server time to process the status update
    const timer = setTimeout(checkRecentPayment, 1500);
    return () => clearTimeout(timer);
  }, [user, navigate, course, selectedCourses, isProcessing]);


  const [copied, setCopied] = useState(false);
  const courseLookupId = searchParams.get('courseId') || id;

  // Fetch wallet balance
  useEffect(() => {
    if (user) {
      fetchWalletBalance();
    }
  }, [user]);

  const fetchWalletBalance = async () => {
    if (!user) return;
    try {
      const refProfile = await getReferralProfile(user.id, user.email || '');
      if (refProfile) {
        setWalletBalance(refProfile.wallet_balance || 0);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Profile Form State
  const [profileData, setProfileData] = useState({
    name: '',
    gender: '',
    phone: ''
  });

  useEffect(() => {
    if (!profile) return;
    savedProfileData.current = { name: profile.name || '', gender: profile.gender || '', phone: profile.phone || '' };
    setProfileData(savedProfileData.current);
    setProfileSaved(Boolean(profile.name && profile.gender && profile.phone));
  }, [profile]);

  function signInForCheckout(code = discountCodeInput) {
    try {
      sessionStorage.setItem(`checkout-selection:${courseLookupId}`, JSON.stringify({
        selectedCourses,
        selectedPricingTier,
        code,
      }));
    } catch {
      // Sign-in still works if the browser blocks storage.
    }
    openLoginModal();
  }

  async function fetchCourse(signal: AbortSignal) {
    setLoading(true);
    try {
      const response = await fetch('/api/site/courses', { signal, cache: 'no-store' });
      if (!response.ok) throw new Error('Could not load the course');
      const { courses } = await response.json();
      if (signal.aborted) return;
      const data = courses.find((item: { id: string }) => item.id === courseLookupId);
      if (!data) {
        navigate('/explore/courses', { replace: true });
        return;
      }
      setCourse(data);

      const packageIds: string[] = (data.bundleCourses ?? []).map((item: SubCourse) => item.courseId);
      const pricing = data.pricing_options ?? [];
      let restored: { selectedCourses?: string[]; selectedPricingTier?: number; code?: string } = {};
      try {
        const key = `checkout-selection:${courseLookupId}`;
        const saved = sessionStorage.getItem(key);
        if (saved && user) {
          restored = JSON.parse(saved);
          sessionStorage.removeItem(key);
        }
      } catch {
        // The course can be selected again if its saved selection is unavailable.
      }

      const restoredCourses = Array.isArray(restored.selectedCourses) ? restored.selectedCourses : [];
      setSelectedCourses(!data.isBundle ? [data.id] : data.isFixedBundle
        ? packageIds
        : packageIds.filter(courseId => restoredCourses.includes(courseId)));
      const tier = restored.selectedPricingTier;
      setSelectedPricingTier(typeof tier === 'number' && pricing[tier] ? tier : null);
      if (typeof restored.code === 'string') setDiscountCodeInput(restored.code);
    } catch (err) {
      if (!signal.aborted) {
        console.error(err);
        navigate('/explore/courses', { replace: true });
      }
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }

  const handleProfileSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!user || isProcessing) return;
    setProfileError('');
    if (!profileData.name.trim() || !profileData.gender || !profileData.phone) {
      setProfileError('Enter your name, phone number, and gender.');
      return;
    }

    if (profileData.phone.length !== 10) {
      setProfileError("Enter a 10-digit phone number.");
      return;
    }
    if (profileData.name.length > 20) {
      setProfileError("Enter a name with 20 characters or less.");
      return;
    }

    setIsProcessing(true);
    setLoadingMessage("Saving Profile...");
    try {
      await apiService.saveProfile({
        name: profileData.name.trim(),
        gender: profileData.gender,
        phone: profileData.phone
      });
      savedProfileData.current = { ...profileData, name: profileData.name.trim() };
      setProfileData(savedProfileData.current);
      setProfileSaved(true);
      setEditingProfile(false);
      summaryRef.current?.scrollIntoView({ block: 'nearest' });
    } catch (err: any) {
      setProfileError(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    const request = new AbortController();
    void fetchCourse(request.signal);
    return () => request.abort();
  }, [courseLookupId, authLoading]);

  useEffect(() => {
    loadScript(RAZORPAY_SCRIPT_URL);
  }, []);

  const toggleCourse = (courseId: string) => {
    setSelectedCourses(prev => {
      const next = prev.includes(courseId) 
        ? prev.filter(i => i !== courseId) 
        : [...prev, courseId];
      
      // Auto-revoke bundle discount if criteria broken
      if (course?.isBundle && appliedDiscountCode === course?.bundleDiscountCode) {
         const { mode, minCourses } = resolveBundleDiscountConfig(course);
         const requiredCountRaw = mode === 'any'
           ? minCourses
           : Number(course?.bundleCourses?.length || 0);
         const requiredCount = Math.max(1, Math.min(requiredCountRaw, Number(course?.bundleCourses?.length || requiredCountRaw || 1)));
         const isStillEligible = next.length >= requiredCount;
         if (!isStillEligible) {
            setAppliedDiscountCode(null);
            setDiscountAmount(0);
         }
      }
      return next;
    });
  };

  const { mode: bundleDiscountMode, minCourses: bundleDiscountMinCoursesResolved } = resolveBundleDiscountConfig(course);
  const bundleDiscountRequiredCountRaw = bundleDiscountMode === 'any'
    ? bundleDiscountMinCoursesResolved
    : Number(course?.bundleCourses?.length || 0);
  const bundleDiscountRequiredCount = Math.max(
    1,
    Math.min(bundleDiscountRequiredCountRaw, Number(course?.bundleCourses?.length || bundleDiscountRequiredCountRaw || 1))
  );
  const isBundleDiscountEligible = !!(course?.isBundle && selectedCourses.length >= bundleDiscountRequiredCount);

  const bundleTotalRaw = course?.isBundle 
    ? course.bundleCourses?.reduce((sum: number, bc: any) => sum + bc.price, 0) || 0
    : 0;

  const bundleSelectedRaw = course?.isBundle
    ? course.bundleCourses
        ?.filter((bc: SubCourse) => selectedCourses.includes(bc.courseId))
        .reduce((sum: number, bc: SubCourse) => sum + bc.price, 0) || 0
    : 0;

  const bundleDiscountVal = Number(course?.bundleDiscountAmount || course?.bundleDiscountPrice || 0);
  const bundleDiscountPreviewSavings = bundleDiscountVal;

  const bundleSelectionProgress = course?.isBundle && bundleDiscountRequiredCount > 0
    ? Math.min((selectedCourses.length / bundleDiscountRequiredCount) * 100, 100)
    : 0;

  const hasBundleDiscount = course?.isBundle && (
    bundleDiscountVal > 0 || 
    !!course.bundleDiscountCode
  );

  // Arriving from the cart reminder (?offer=GENZ5): apply the code once the order total qualifies
  const offerFromLink = (searchParams.get('offer') || '').toUpperCase() === 'GENZ5';
  const offerAppliedRef = useRef(false);
  useEffect(() => {
    if (!offerFromLink || offerAppliedRef.current || !user || !course) return;
    if (appliedDiscountCode || calculateTotal() <= MIN_PROMO_ORDER_AMOUNT) return;
    offerAppliedRef.current = true;
    void applyDiscount('GENZ5');
  }, [offerFromLink, user, course, selectedCourses, selectedPricingTier, appliedDiscountCode]);

  const isTierSelectionRequired = () => (
    course?.isFixedBundle && Array.isArray(course.pricing_options) && course.pricing_options.length > 0
  );

  const getSelectedPricingOption = () => {
    if (!isTierSelectionRequired()) {
      return null;
    }

    if (selectedPricingTier === null) {
      return null;
    }

    return course.pricing_options[selectedPricingTier] || null;
  };

  const calculateTotal = () => {
    if (!course) return 0;
    if (!course.isBundle) return course.discountPrice || course.price;
    
    // Multi-pricing logic for fixed bundles
    const selectedTier = getSelectedPricingOption();
    if (selectedTier) {
      return Number(selectedTier.price || 0);
    }

    // Manual-Only Logic: Always return the raw sum of selected items.
    // Price only drops if a user enters and applies a coupon code.
    return course.bundleCourses
      .filter((bc: SubCourse) => selectedCourses.includes(bc.courseId))
      .reduce((sum: number, bc: SubCourse) => sum + bc.price, 0);
  };

  const getSavings = () => {
     // Manual-Only Logic: Savings are purely from applied discount modifiers
     return (discountAmount || 0) + (referralDiscount || 0);
  };

  const getOfferShortfall = (amount: number) => Math.max(Math.ceil((MIN_PROMO_ORDER_AMOUNT + 1) - amount), 0);
  const getOfferEligibilityMessage = (amount: number) => (
    `Add ₹${getOfferShortfall(amount)} more to use discount, referral code, or coins (order must be above ₹${MIN_PROMO_ORDER_AMOUNT}).`
  );

  const applyDiscount = async (input = discountCodeInput) => {
    if (!input.trim()) return;
    if (!user) {
      signInForCheckout(input);
      return;
    }
    setIsApplyingDiscount(true);
    setDiscountError('');
    try {
      const total = calculateTotal();
      if (total <= MIN_PROMO_ORDER_AMOUNT) {
        throw new Error(getOfferEligibilityMessage(total));
      }

      const codeToApply = input.trim().toUpperCase();

      // 0. Handle Special Course Bundle Code first (stored on the course record)
      if (course?.isBundle && course.bundleDiscountCode && codeToApply === course.bundleDiscountCode.toUpperCase()) {
          if (!isBundleDiscountEligible) {
            throw new Error(
              bundleDiscountMode === 'all'
                ? 'Please select ALL bundle courses to use this code.'
                : `Please select at least ${bundleDiscountRequiredCount} courses to use this code.`
            );
          }
          
          // Re-calculate raw sum (without any automatic bundle price)
          const rawTotal = course.bundleCourses
            .filter((bc: SubCourse) => selectedCourses.includes(bc.courseId))
            .reduce((sum: number, bc: SubCourse) => sum + bc.price, 0);
            
          const bundleDiscountVal = Number(course.bundleDiscountAmount || course.bundleDiscountPrice || 0);
          const calculatedDiscount = Math.min(bundleDiscountVal, rawTotal);
          
          setDiscountAmount(calculatedDiscount);
          setAppliedDiscountCode(codeToApply);
          
          // SINGLE DISCOUNT ENFORCEMENT: Clear referral if a manual coupon/bundle code is applied
          setReferralDiscount(0);
          setAppliedReferralCode(null);

          setDiscountCodeInput('');

          return;
      }

      // 1. Check if it exists in the global coupons table
      const couponResult = await apiService.validateCoupon({
        code: codeToApply,
        total,
        courseIds: selectedCourses,
        bundleId: course?.isBundle ? course.id : null,
      });

      if (couponResult.found) {
          setDiscountAmount(couponResult.discount || 0);
          setAppliedDiscountCode(couponResult.code || codeToApply);

          // SINGLE DISCOUNT ENFORCEMENT: Clear referral if a manual coupon is applied
          setReferralDiscount(0);
          setAppliedReferralCode(null);

          setDiscountCodeInput('');

          return;
      }

      // Try as Referral Code
      const result = await validateReferralCode(codeToApply);
      if (result.valid) {
          if (result.own) {
              throw new Error('You cannot use your own referral code.');
          }

          const refDisc = Math.floor(total * 0.05); // 5% off
          setReferralDiscount(refDisc);
          setAppliedReferralCode(codeToApply);

          // SINGLE DISCOUNT ENFORCEMENT: Clear manual coupon/bundle discount if referral is applied
          setDiscountAmount(0);
          setAppliedDiscountCode(null);

          setDiscountCodeInput('');

          return;
      }

      throw new Error('Invalid discount or referral code.');
    } catch (err: any) {
      setDiscountError(err.message);
      setDiscountAmount(0);
      setAppliedDiscountCode(null);
      setReferralDiscount(0);
      setAppliedReferralCode(null);
    } finally {
      setIsApplyingDiscount(false);
    }
  };

  const removeDiscount = () => {
    setAppliedDiscountCode(null);
    setDiscountAmount(0);
    setAppliedReferralCode(null);
    setReferralDiscount(0);
    setDiscountError('');
  };

  // ---- COINS ----
  const MAX_COINS_PER_ORDER = 50;
  const handleApplyCoins = () => {
    setCoinsError('');
    const total = calculateTotal();
    if (total <= MIN_PROMO_ORDER_AMOUNT) {
      setCoinsApplied(0);
      setCoinsError(getOfferEligibilityMessage(total));
      return;
    }

    const afterDiscounts = Math.max(total - discountAmount - referralDiscount, 0);
    const maxCoins = Math.min(MAX_COINS_PER_ORDER, walletBalance, afterDiscounts - 1); // max 50, actual balance, keep cart ≥ ₹1
    const applied = Math.max(maxCoins, 0);
    setCoinsToApply(applied);
    setCoinsApplied(applied);
  };

  const removeCoins = () => {
    setCoinsApplied(0);
    setCoinsToApply(0);
    setCoinsError('');
  };

  // Keep bundle discount when selection still meets minimum (N or more); recalculate savings.
  // Only clear non-bundle codes when the course selection actually changes — not when
  // the code is first applied (appliedDiscountCode is in deps, which used to wipe it instantly).
  const selectionKey = selectedCourses.slice().sort().join('|');
  const prevSelectionKeyRef = useRef(selectionKey);

  useEffect(() => {
    const selectionChanged = prevSelectionKeyRef.current !== selectionKey;
    prevSelectionKeyRef.current = selectionKey;

    if (!appliedDiscountCode || !course) return;

    const isBundleCode =
      course.isBundle &&
      course.bundleDiscountCode &&
      appliedDiscountCode.toUpperCase() === String(course.bundleDiscountCode).toUpperCase();

    if (isBundleCode) {
      const { mode, minCourses } = resolveBundleDiscountConfig(course);
      const requiredCountRaw = mode === 'any'
        ? minCourses
        : Number(course.bundleCourses?.length || 0);
      const requiredCount = Math.max(
        1,
        Math.min(requiredCountRaw, Number(course.bundleCourses?.length || requiredCountRaw || 1))
      );
      const stillEligible = selectedCourses.length >= requiredCount;

      if (!stillEligible) {
        setAppliedDiscountCode(null);
        setDiscountAmount(0);
        return;
      }

      const rawTotal = course.bundleCourses
        .filter((bc: SubCourse) => selectedCourses.includes(bc.courseId))
        .reduce((sum: number, bc: SubCourse) => sum + bc.price, 0);
      const bundleDiscountVal = Number(course.bundleDiscountAmount || course.bundleDiscountPrice || 0);
      setDiscountAmount(Math.min(bundleDiscountVal, rawTotal));
      return;
    }

    if (selectionChanged) {
      setAppliedDiscountCode(null);
      setDiscountAmount(0);
    }
  }, [selectedCourses, course, appliedDiscountCode, selectionKey]);

  useEffect(() => {
    const total = calculateTotal();
    if (total > MIN_PROMO_ORDER_AMOUNT) return;

    const message = getOfferEligibilityMessage(total);
    if (appliedDiscountCode || appliedReferralCode) {
      setAppliedDiscountCode(null);
      setDiscountAmount(0);
      setAppliedReferralCode(null);
      setReferralDiscount(0);
      setDiscountError(message);
    }

    if (coinsApplied > 0 || coinsToApply > 0) {
      setCoinsApplied(0);
      setCoinsToApply(0);
      setCoinsError(message);
    }
  }, [selectedCourses, course, selectedPricingTier]);

  const loadScript = (src: string) => {
    return new Promise((resolve) => {
      if ((window as any).Razorpay) {
        resolve(true);
        return;
      }

      const existingScript = document.querySelector(`script[src="${src}"]`) as HTMLScriptElement | null;
      if (existingScript) {
        existingScript.addEventListener('load', () => resolve(true), { once: true });
        existingScript.addEventListener('error', () => resolve(false), { once: true });
        return;
      }

      const script = document.createElement("script");
      script.src = src;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    if (!user) {
      signInForCheckout();
      return;
    }
    if (!profileSaved || editingProfile) {
      profileRef.current?.scrollIntoView({ block: 'start' });
      profileRef.current?.querySelector('input')?.focus({ preventScroll: true });
      return;
    }
    if (selectedCourses.length === 0) {
      alert("Please select at least one course!");
      return;
    }

    const selectedTier = getSelectedPricingOption();
    if (isTierSelectionRequired() && (!selectedTier || !Number.isFinite(Number(selectedTier.price)) || Number(selectedTier.price) <= 0)) {
      alert("Please select a valid pricing plan before enrolling.");
      return;
    }

    setPaymentError('');
    setIsProcessing(true);
    setLoadingMessage("Preparing Checkout...");
    let total = calculateTotal();

    // CRITICAL: For fixed bundles with pricing options, FORCE use of the selected pricing tier
    // This prevents fallback to individual course prices (which are 0)
    if (selectedTier) {
      total = Number(selectedTier.price);
    }

    const finalCourseIds = course?.isBundle && Array.isArray(course.bundleCourses)
      ? course.bundleCourses
          .filter((bc: any) => selectedCourses.includes(bc.courseId))
          .flatMap((bc: any) => [bc.courseId, bc.courseId2, bc.courseId3].filter(Boolean))
      : selectedCourses;

    const checkoutClassType = selectedTier?.type || course?.class_type || undefined;

    try {
      const orderData = await apiService.createOrder({
        amount: Math.max(total - discountAmount - referralDiscount - coinsApplied, 1),
        email: user?.email || '',
        courseIds: finalCourseIds,
        bundleId: course?.isBundle ? course.id : undefined,
        discountCode: appliedDiscountCode || undefined,
        referralCode: appliedReferralCode || undefined,
        coinsToApply: coinsApplied,
        selectedClassType: checkoutClassType,
        selectedPricingTierIndex: selectedPricingTier ?? undefined,
        selectedPricingTierName: selectedTier?.name || undefined,
        selectedPricingTierPrice: selectedTier ? Number(selectedTier.price) : undefined
      });
      if (!orderData.id) throw new Error("Order creation failed");
      rememberCheckout(orderData.id, courseLookupId || String(course?.id || ''), String(course?.name || ''));

      const scriptLoaded = await loadScript(RAZORPAY_SCRIPT_URL);
      if (!scriptLoaded || !(window as any).Razorpay) {
        throw new Error("Razorpay checkout could not load. Disable ad blockers and try again.");
      }

      const options = {
        key: process.env.NEXT_PUBLIC_STOREFRONT_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: "INR",
        name: "GenZ IITIAN",
        description: course.isBundle 
          ? course.bundleCourses.filter((bc: any) => selectedCourses.includes(bc.courseId)).map((bc: any) => bc.courseName).join(', ').substring(0, 255)
          : course.name,
        notes: {
          courses: course.isBundle 
            ? course.bundleCourses.filter((bc: any) => selectedCourses.includes(bc.courseId)).map((bc: any) => bc.courseName).join(', ')
            : course.name,
          user_email: user?.email
        },
        order_id: orderData.id,
        handler: async (response: any) => {
          setIsProcessing(true);
          setLoadingMessage("Processing your payment, please wait...");
          try {
            await apiService.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              email: user?.email,
              courseIds: finalCourseIds,
              discountCode: appliedDiscountCode || undefined,
              referralCode: appliedReferralCode || undefined,
              coinsToApply: coinsApplied,
              selectedClassType: checkoutClassType
            });

            const courseTitle = course.isBundle 
              ? course.bundleCourses.filter((bc: any) => selectedCourses.includes(bc.courseId)).map((bc: any) => bc.courseName).join(', ')
              : course.name;

            navigate("/payment-success", { 
              state: { 
                courseTitle,
                orderDetails: {
                  order_id: orderData.id,
                  total_amount: orderData._serverTotal || Math.max(total - discountAmount - referralDiscount - coinsApplied, 1),
                  created_at: new Date().toISOString(),
                  status: 'PAID',
                  course_ids: finalCourseIds
                }
              } 
            });
          } catch (err: any) {
            console.error("Payment verification error:", err);
            setPaymentError(err?.message || "Payment verification failed. Please try again.");
          } finally {
            setIsProcessing(false);
          }
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
          }
        },
        prefill: {
          name: savedProfileData.current.name,
          email: user?.email,
        },
        theme: { color: "#0b1120" },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on?.('payment.failed', (response: any) => {
        setIsProcessing(false);
        // --- LOG FRONTEND FAILURE ---
        apiService.logPaymentFailure({
          email: user?.email || '',
          order_id: orderData.id,
          failure_source: 'FRONTEND_RAZORPAY',
          courseIds: selectedCourses
        });
        setPaymentError(response?.error?.description || "Payment failed. Please try again.");
      });
      rzp.open();
    } catch (err: any) {
      console.error(err);
      setPaymentError(err?.message || "Unable to start Razorpay checkout.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading || authLoading || !course) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white p-6">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="relative h-10 w-10">
            <div className="absolute inset-0 rounded-full border-[3px] border-gray-200" />
            <div className="absolute inset-0 rounded-full border-[3px] border-[#0b1120] border-t-transparent animate-spin" />
          </div>
          <div>
            <p className="text-base font-semibold text-[#0b1120]">Preparing your checkout</p>
            <p className="mt-1 text-sm text-gray-500">This will only take a moment</p>
          </div>
        </div>
      </div>
    );
  }

  const isQualifier = course?.courseCategory === 'QUALIFIER';
  const hasPricingPlans = !!(course?.isFixedBundle && course?.pricing_options && course.pricing_options.length > 0);
  const listTotal = calculateTotal();
  const grandTotal = Math.max(
    listTotal - (discountAmount || 0) - (referralDiscount || 0) - (coinsApplied || 0),
    1
  );
  const needsCoursePick = selectedCourses.length === 0;
  const needsPlanPick = isTierSelectionRequired() && !getSelectedPricingOption();
  const paymentLabel = !user ? 'Sign in to continue'
    : !profileSaved || editingProfile ? 'Complete your details'
    : needsCoursePick ? 'Select courses'
    : needsPlanPick ? 'Select a plan'
    : `Pay ₹${grandTotal.toLocaleString('en-IN')}`;


  return (
    <div className="site-checkout px-4 sm:px-6">
      <AnimatePresence>
        {isProcessing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-[#0b1120]/80 backdrop-blur-md flex items-center justify-center p-6 text-center"
          >
            <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white border-[4px] border-[#0b1120] rounded-2xl p-5 md:p-6 flex flex-col items-center gap-4 shadow-[8px_8px_0px_#3b82f6] max-w-sm w-full mx-6"
          >
            <div className="relative w-10 h-10">
              <div className="absolute inset-0 border-[4px] border-blue-100 rounded-full"></div>
              <div className="absolute inset-0 border-[4px] border-blue-600 rounded-full border-t-transparent animate-spin"></div>
            </div>
            <div className="text-center">
              <h3 className="text-base font-black text-[#0b1120] mb-1 uppercase tracking-tight">Processing Payment</h3>
              <p className="text-gray-500 font-bold text-[10px] uppercase tracking-widest">Please don't close this window</p>
            </div>
          </motion.div>
          </motion.div>
        )}

      </AnimatePresence>

      <div className="max-w-6xl mx-auto">
        <div className="site-checkout-heading">
          <Link to="/explore/courses">← All courses</Link>
          <h1>Checkout</h1>
          <p>{course.name}</p>
        </div>

        <div className="space-y-6">
              {course.isBundle && hasBundleDiscount && (
                  <div className={`p-3 md:p-5 rounded-3xl border-[4px] transition-all duration-500 shadow-[8px_8px_0px_#0b1120] ${isBundleDiscountEligible ? 'bg-green-50 border-[#10b981]' : 'bg-blue-50 border-[#0b1120]'}`}>
                      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                          <div className="flex items-center gap-5">
                              <div className={`w-14 h-14 rounded-2xl border-2 border-[#0b1120] flex items-center justify-center shadow-[4px_4px_0px_#0b1120] ${isBundleDiscountEligible ? 'bg-[#10b981]' : 'bg-white'}`}>
                                  <Star className={`w-7 h-7 ${isBundleDiscountEligible ? 'text-white' : 'text-blue-500'}`} fill={isBundleDiscountEligible ? 'white' : 'transparent'} strokeWidth={3} />
                              </div>
                              <div>
                                  <div className="font-black text-xl md:text-2xl text-[#0b1120] uppercase tracking-tight leading-tight">
                                      {isBundleDiscountEligible 
                                          ? "🎉 Bundle Discount Unlocked!" 
                                          : (bundleDiscountMode === 'all'
                                              ? `Select All ${course.bundleCourses.length} Courses to Save ₹${bundleDiscountVal}`
                                              : `Select at least ${bundleDiscountRequiredCount} Courses to Save ₹${bundleDiscountVal}`
                                            )
                                      }
                                  </div>
                                  <div className="text-[10px] md:text-xs text-gray-500 font-bold uppercase tracking-[0.05em] mt-2 flex flex-wrap items-center gap-2 leading-relaxed">
                                      {isBundleDiscountEligible ? (
                                        <>
                                          Use code 
                                          <span className="bg-yellow-300 text-[#0b1120] px-2 py-0.5 rounded-lg border-[2px] border-[#0b1120] font-black shadow-[2px_2px_0px_#0b1120] inline-block -rotate-1 transform">
                                            {course.bundleDiscountCode}
                                          </span>
                                          to get ₹{bundleDiscountPreviewSavings} off or tap to Apply
                                        </>
                                      ) : (
                                        bundleDiscountMode === 'all'
                                          ? 'Select all courses to unlock the bundle discount.'
                                          : `Select at least ${bundleDiscountRequiredCount} courses to unlock this code.`
                                      )}
                                  </div>
                              </div>
                          </div>

                          {isBundleDiscountEligible ? (
                              <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
                                  <button 
                                      onClick={() => {
                                        navigator.clipboard.writeText(course.bundleDiscountCode);
                                        setCopied(true);
                                        setTimeout(() => setCopied(false), 2000);
                                      }}
                                      className="group relative w-full md:w-auto flex flex-col items-center gap-1.5"
                                  >
                                      <div className="w-full md:w-auto px-5 py-3 bg-white border-[3px] border-[#0b1120] rounded-xl flex items-center justify-center gap-3 font-black text-base md:text-lg text-[#0b1120] uppercase tracking-wider shadow-[4px_4px_0px_#0b1120] hover:translate-y-0.5 hover:shadow-none transition-all active:bg-gray-100">
                                          {course.bundleDiscountCode}
                                          {copied ? <CheckCheck className="w-5 h-5 text-green-500" /> : <Copy className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors" />}
                                      </div>
                                      <span className={`text-[8px] font-black uppercase tracking-widest transition-all ${copied ? 'text-green-600' : 'text-gray-400 opacity-60'}`}>
                                          {copied ? 'Copied!' : 'Tap to Copy'}
                                      </span>
                                  </button>

                                  {!appliedDiscountCode && (
                                      <button 
                                          onClick={() => {
                                              setDiscountCodeInput(course.bundleDiscountCode);
                                              void applyDiscount(course.bundleDiscountCode);
                                          }}
                                          className="w-full md:w-auto px-8 py-4 bg-[#0b1120] text-white rounded-2xl font-black text-xs md:text-sm uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-blue-600 transition-all shadow-[6px_6px_0px_#3b82f6] hover:translate-y-1 hover:shadow-none active:translate-y-1 active:shadow-none"
                                      >
                                          Apply Now
                                      </button>
                                  )}
                              </div>
                          ) : (
                              <div className="w-full md:w-64 bg-white border-[3px] border-[#0b1120] rounded-full h-5 overflow-hidden shadow-[4px_4px_0px_#0b1120]">
                                  <motion.div 
                                      initial={{ width: 0 }}
                                  animate={{ width: `${bundleSelectionProgress}%` }}
                                      className="h-full bg-blue-500 transition-all duration-700"
                                  />
                              </div>
                          )}
                      </div>
                  </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-7 space-y-6 scroll-mt-24">
              {hasPricingPlans && (
                <div id="checkout-plans" className="site-checkout-panel space-y-4 scroll-mt-24">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-[#0b1120] rounded-xl flex items-center justify-center">
                      <CreditCard className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold tracking-[-0.02em] text-[#0b1120]">Select your plan</h3>
                      <p className="text-sm text-gray-500 mt-0.5">Compare what’s included and choose the plan that fits.</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-3 items-stretch">
                    {course.pricing_options.map((opt: any, idx: number) => {
                      const selected = selectedPricingTier === idx;
                      const plan = isQualifier ? getQualifierPlan(opt) : null;
                      return (
                        <button
                          key={idx}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setSelectedPricingTier(idx)}
                          className={`relative p-4 rounded-2xl border transition-all duration-300 text-left flex flex-col gap-3 hover:-translate-y-1 active:scale-[0.99] cursor-pointer ${
                            selected
                              ? 'site-selected-plan bg-[#0b1120] border-[#0b1120] text-white'
                              : 'bg-white border-black/10 hover:border-black/20 hover:shadow-[0_12px_30px_rgba(0,0,0,0.08)] text-[#0b1120]'
                          }`}
                        >
                          {opt.tag && (
                            <div className={`px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider w-fit border ${
                              selected ? 'bg-white/20 border-white text-white' : 'bg-blue-50 border-blue-100 text-blue-600'
                            }`}>
                              {opt.tag}
                            </div>
                          )}

                          <div className="flex items-baseline justify-between gap-2 pr-7">
                            <div className="text-lg md:text-xl font-semibold leading-tight tracking-tight">{opt.name}</div>
                            <div className={`text-xl md:text-2xl font-bold shrink-0 ${selected ? 'text-white' : 'text-[#0b1120]'}`}>₹{opt.price}</div>
                          </div>

                          {plan ? (
                            <div className="space-y-2.5">
                              {plan.highlight && (
                                <div className={`text-xs font-black uppercase tracking-tight ${selected ? 'text-green-200' : 'text-[#10b981]'}`}>{plan.highlight}</div>
                              )}
                              <div className={`h-px w-full ${selected ? 'bg-white/25' : 'bg-gray-100'}`} />
                              <div className={`text-[11px] font-black uppercase tracking-tight ${selected ? 'text-white/80' : 'text-gray-500'}`}>
                                Subjects: <span className={selected ? 'text-white' : 'text-[#0b1120]'}>{plan.subjects}</span>
                              </div>
                              <ul className="space-y-1.5">
                                {plan.items.map((f) => (
                                  <li key={f} className="flex items-start gap-2">
                                    <Check className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${selected ? 'text-white' : 'text-[#10b981]'}`} strokeWidth={3} />
                                    <span className={`text-[11.5px] font-bold leading-snug ${selected ? 'text-white/95' : 'text-gray-700'}`}>{f}</span>
                                  </li>
                                ))}
                              </ul>
                              {plan.footnote && (
                                <div className={`text-[10px] font-bold italic ${selected ? 'text-white/70' : 'text-gray-400'}`}>{plan.footnote}</div>
                              )}
                            </div>
                          ) : (
                            opt.description && (
                              <p className={`text-xs font-bold leading-relaxed ${selected ? 'text-white/90' : 'text-gray-500'}`}>{opt.description}</p>
                            )
                          )}

                          {selected && (
                            <div className="absolute top-4 right-4 bg-white rounded-full p-1">
                              <Check className="w-4 h-4 text-blue-600" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {!isQualifier && selectedPricingTier !== null && course.pricing_options[selectedPricingTier]?.description && (
                    <div className="mt-4 p-4 bg-blue-50 border border-blue-100 rounded-2xl">
                      <p className="text-sm font-bold text-gray-700 leading-relaxed">
                        {course.pricing_options[selectedPricingTier].description}
                      </p>
                    </div>
                  )}

                  {selectedPricingTier !== null && course.pricing_options?.[selectedPricingTier]?.banner_text && (
                    <div className="mt-5 p-4 md:p-5 bg-amber-50 border border-amber-200 rounded-2xl flex items-center gap-3.5">
                      <div className="shrink-0 w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
                        <Star className="w-5 h-5 text-amber-500 fill-amber-500" strokeWidth={2.5} />
                      </div>
                      <div>
                        <p className="text-xs md:text-sm font-black text-[#0b1120] uppercase tracking-tight leading-relaxed">
                          {course.pricing_options[selectedPricingTier].banner_text}
                        </p>
                      </div>
                    </div>
                  )}

                  {selectedPricingTier === null && (
                    <div className="text-center py-2 text-sm text-gray-400">
                      Choose a plan to see your total.
                    </div>
                  )}
                </div>
              )}

                  <div className="site-checkout-panel">
                      <h2 className="text-lg font-semibold tracking-tight text-[#0b1120] mb-4">{!course.isBundle || course.isFixedBundle ? 'Included in your enrollment' : 'Choose your courses'}</h2>
                    
                    {!course.isBundle || course.isFixedBundle ? (
                        <div className="p-3.5 bg-slate-50 border border-black/5 rounded-2xl flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                                <div className="w-9 h-9 bg-[#0b1120] rounded-full flex items-center justify-center text-white">
                                    <Check className="w-4 h-4" />
                                </div>
                                <span className="font-semibold text-base text-[#0b1120]">{course.name}</span>
                            </div>
                            <span className="font-bold text-lg text-emerald-600">
                              {isTierSelectionRequired() && !getSelectedPricingOption()
                                ? '—'
                                : `₹${calculateTotal()}`}
                            </span>
                        </div>
                    ) : (
                        <div className="space-y-2.5">
                            {course.bundleCourses.map((bc: SubCourse) => (
                                <button
                                    key={bc.courseId}
                                    aria-pressed={selectedCourses.includes(bc.courseId)}
                                    onClick={() => toggleCourse(bc.courseId)}
                                    className={`w-full p-3 text-left border rounded-2xl flex items-center justify-between transition-all ${selectedCourses.includes(bc.courseId) ? 'bg-slate-50 border-[#0b1120]' : 'bg-white border-black/10 hover:border-black/20'}`}
                                >
                                    <div className="flex items-center gap-2.5">
                                        <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${selectedCourses.includes(bc.courseId) ? 'bg-[#0b1120] border-[#0b1120] text-white' : 'bg-white border-gray-300'}`}>
                                            {selectedCourses.includes(bc.courseId) && <Check className="w-3.5 h-3.5" />}
                                        </div>
                                        <div>
                                            <div className="font-black text-sm text-[#0b1120]">{bc.courseName}</div>
                                        </div>
                                    </div>
                                    <span className="font-black text-base text-[#0b1120]">₹{bc.price}</span>
                                </button>
                            ))}


                        </div>
                    )}
                </div>
                {user && (
                  <div ref={profileRef} className="site-checkout-panel scroll-mt-28">
                    {profileSaved && !editingProfile ? (
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <h2 className="text-lg font-semibold">Your details</h2>
                          <p className="text-sm text-gray-600 break-words">{profileData.name} · {profileData.phone}</p>
                        </div>
                        <button type="button" className="site-text-action" onClick={() => setEditingProfile(true)}>Edit</button>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-2.5 md:gap-3 mb-4 md:mb-6">
                          <div className="w-9 h-9 md:w-10 md:h-10 bg-blue-100 rounded-lg flex items-center justify-center border-2 border-[#0b1120]">
                              <UserCheck className="w-4 h-4 md:w-5 md:h-5 text-blue-600" />
                          </div>
                          <div>
                              <h2 className="text-lg font-semibold">Your details</h2>
                              <p className="font-bold text-gray-500 text-[11px] md:text-xs">Used for your course registration.</p>
                          </div>
                        </div>

                        <form onSubmit={handleProfileSubmit} className="space-y-4 md:space-y-6">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-6">
                            <div>
                              <label className="block text-[10px] md:text-[12px] font-black text-[#0b1120] uppercase mb-1 md:mb-1.5" htmlFor="checkout-name">Full name</label>
                              <input
                                id="checkout-name"
                                required
                                maxLength={20}
                                value={profileData.name}
                                onChange={e => {
                                  setProfileData({...profileData, name: e.target.value});
                                }}
                                placeholder="Enter your name"
                                className="site-field w-full"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] md:text-[12px] font-black text-[#0b1120] uppercase mb-1 md:mb-1.5" htmlFor="checkout-phone">WhatsApp number</label>
                              <input
                                required
                                id="checkout-phone"
                                type="tel"
                                inputMode="tel"
                                maxLength={10}
                                value={profileData.phone}
                                onChange={e => {
                                  const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                                  setProfileData({...profileData, phone: val});
                                }}
                                placeholder="e.g. 9876543210"
                                className="site-field w-full"
                              />
                            </div>
                          </div>

                          <div role="group" aria-label="Gender">
                            <p className="block text-[10px] md:text-[12px] font-black text-[#0b1120] uppercase mb-1 md:mb-1.5">Gender</p>
                            <div className="grid grid-cols-2 gap-2 md:gap-3">
                              {['MALE', 'FEMALE'].map(g => (
                                <button
                                  key={g}
                                  type="button"
                                  aria-pressed={profileData.gender === g}
                                  onClick={() => setProfileData({...profileData, gender: g})}
                                  className={`py-2 md:py-2.5 rounded-xl border-[2.5px] md:border-[3px] font-black text-sm md:text-base transition-all ${profileData.gender === g ? 'bg-[#0b1120] text-white border-[#0b1120] shadow-[2px_2px_0px_#3b82f6] md:shadow-[3px_3px_0px_#3b82f6]' : 'bg-white text-[#0b1120] border-gray-100 hover:border-[#0b1120]'}`}
                                >
                                  {g}
                                </button>
                              ))}
                            </div>
                          </div>

                          <p className="flex items-start gap-1.5 text-[11px] md:text-xs text-gray-500 leading-snug">
                              <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-px" />
                              <span>Course access will be granted to <span className="font-semibold text-[#0b1120] break-all">{user?.email}</span>. Please ensure this is correct.</span>
                          </p>

                          {profileError && <p role="alert" className="text-sm text-red-700">{profileError}</p>}
                          <button
                            type="submit"
                            disabled={isProcessing}
                            className="site-action w-full py-2.5 md:py-3.5 bg-[#0b1120] text-white rounded-xl font-black text-sm md:text-lg border-2 border-[#0b1120] shadow-[4px_4px_0px_#3b82f6] md:shadow-[5px_5px_0px_#3b82f6] hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-2 md:gap-3 disabled:opacity-50"
                          >
                            {isProcessing ? <Loader2 className="animate-spin w-4 h-4 md:w-5 md:h-5" /> : <>Save details</>}
                          </button>
                        </form>
                        {profileSaved && (
                          <button type="button" className="site-text-action mt-3" onClick={() => {
                            setProfileData(savedProfileData.current);
                            setEditingProfile(false);
                            setProfileError('');
                          }}>Cancel edit</button>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>

              <div ref={summaryRef} className="lg:col-span-5 scroll-mt-24">
                <div className="site-checkout-panel lg:sticky lg:top-24">
                    <h2 className="text-lg font-semibold mb-3">Order summary</h2>
                    {hasPricingPlans && !needsPlanPick && <p className="text-sm text-gray-600 mb-3">{getSelectedPricingOption()?.name} plan</p>}
                    
                    <div className="space-y-3 mb-6">
                        {course.isBundle && (
                            <div className="space-y-3">
                                {/* Summary List */}
                                <div className="space-y-1.5 pt-2">
                                    {course.bundleCourses.filter((bc: SubCourse) => selectedCourses.includes(bc.courseId)).map((bc: SubCourse) => (
                                        <div key={bc.courseId} className="flex justify-between font-medium text-[#0b1120] text-sm">
                                            <span>{bc.courseName}</span>
                                            {!course.isFixedBundle && <span>₹{bc.price}</span>}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Discount Applier */}
                        <div className="py-2 border-t border-b border-gray-100 my-4">
                          {!appliedDiscountCode && !appliedReferralCode ? (
                            <div className="space-y-2">
                              <div className="flex gap-2">
                                <input 
                                  type="text" 
                                  aria-label="Discount or referral code"
                                  placeholder="Discount or referral code"
                                  value={discountCodeInput}
                                  onChange={(e) => setDiscountCodeInput(e.target.value.toUpperCase())}
                                  className="min-w-0 flex-1 px-3 py-2 bg-gray-50 border-[2px] border-gray-200 rounded-lg font-black text-sm outline-none focus:border-[#10b981] uppercase placeholder:normal-case"
                                />
                                <button 
                                  onClick={() => void applyDiscount()}
                                  disabled={isApplyingDiscount || needsCoursePick || needsPlanPick || !discountCodeInput.trim()}
                                  className="site-action-secondary px-4 py-2 bg-[#0b1120] text-white rounded-lg font-black text-xs hover:bg-gray-800 transition-colors disabled:opacity-50"
                                >
                                  {isApplyingDiscount ? 'Applying…' : 'Apply'}
                                </button>
                              </div>
                        {discountError && <p className="text-red-500 font-bold text-[10px] uppercase">{discountError}</p>}
                      </div>
                    ) : (
                            <div className="p-3 bg-green-50 border-2 border-green-200 rounded-lg flex items-center justify-between">
                              <div>
                                <div className="text-[10px] font-black text-green-600 uppercase">Discount Applied!</div>
                                <div className="text-sm font-black text-[#0b1120] font-mono tracking-widest">{appliedDiscountCode || appliedReferralCode}</div>
                              </div>
                              <button onClick={removeDiscount} className="text-[10px] font-black text-red-500 hover:underline uppercase">Remove</button>
                            </div>
                          )}
                        </div>

                        {paymentError && (
                          <div role="alert" className="p-3 bg-red-50 border-2 border-red-200 rounded-lg my-4">
                            <p className="text-red-600 font-bold text-[10px] uppercase leading-relaxed">{paymentError}</p>
                          </div>
                        )}

                        {/* ---- WALLET / COINS ---- */}
                        {user && walletBalance > 0 && (
                          <div className="py-2 border-b border-gray-100 mb-4">
                            {coinsApplied === 0 ? (
                              <div className="flex items-center justify-between gap-3">
                                <span className="text-xs md:text-sm font-black text-[#0b1120]">
                                  Wallet - ₹{walletBalance}
                                </span>
                                <button
                                  type="button"
                                  onClick={handleApplyCoins}
                                  className="shrink-0 px-3 py-1.5 bg-amber-500 text-white rounded-lg font-black text-[11px] md:text-xs hover:bg-amber-600 transition-colors"
                                >
                                  Use balance
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center justify-between gap-3">
                                <span className="text-xs md:text-sm font-black text-[#0b1120]">
                                  Wallet - ₹{coinsApplied} used
                                </span>
                                <button type="button" onClick={removeCoins} className="text-[10px] font-black text-red-500 hover:underline uppercase">Remove</button>
                              </div>
                            )}
                            {coinsError && <p className="text-red-500 font-bold text-[10px] uppercase mt-1.5">{coinsError}</p>}
                          </div>
                        )}

                        {(appliedDiscountCode || appliedReferralCode) && (
                          <div className="flex justify-between font-black text-[#0b1120] text-sm mb-2">
                            <span className="uppercase tracking-tight text-gray-400 text-[11px]">Applied Discount</span>
                            <span className="text-green-600">-₹{discountAmount + referralDiscount}</span>
                          </div>
                        )}
                        
                        {coinsApplied > 0 && (
                          <div className="flex justify-between font-black text-[#0b1120] text-sm mb-2">
                            <span className="uppercase tracking-tight text-gray-400 text-[11px]">Coins Used</span>
                            <span className="text-amber-500">-₹{coinsApplied}</span>
                          </div>
                        )}

                        <div className="flex justify-between items-end">
                            <div>
                                <div className="text-[11px] font-black uppercase text-gray-400 mb-0.5 tracking-widest">Grand Total</div>
                                <div className="flex items-end gap-2">
                                    <div className="text-2xl font-bold text-[#0b1120]" aria-live="polite">
                                      {needsCoursePick || needsPlanPick ? '—' : `₹${grandTotal.toLocaleString('en-IN')}`}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <button
                      type="button"
                      ref={enrollCtaRef}
                      onClick={() => void handlePayment()}
                      disabled={isProcessing || needsCoursePick || needsPlanPick}
                      className="site-action w-full py-3.5 flex items-center justify-center gap-2"
                    >
                      {isProcessing ? <Loader2 className="animate-spin w-5 h-5" /> : <>{paymentLabel} <ArrowRight className="w-4 h-4" /></>}
                    </button>
                    <p className="site-checkout-secure">
                      <ShieldCheck size={16} aria-hidden="true" /> Secure payment by Razorpay
                    </p>
                    <p className="text-center text-xs text-gray-600 mt-2">
                      <Link to="/terms" className="underline">Terms</Link>
                      {' · '}
                      <Link to="/refund" className="underline">Refund policy</Link>
                    </p>
                </div>
              </div>
            </div>
        </div>
      </div>

      {!needsCoursePick && !needsPlanPick && (
        <StickyEnrollBanner
          courseName={course.name}
          price={grandTotal}
          originalPrice={listTotal > grandTotal ? listTotal : null}
          watchRef={enrollCtaRef}
          watchKey={`${selectedCourses.join(',')}:${selectedPricingTier ?? 'none'}`}
          onClick={() => summaryRef.current?.scrollIntoView({ block: 'start' })}
          label="Review order"
          busy={isProcessing}
        />
      )}
    </div>
  );
}
