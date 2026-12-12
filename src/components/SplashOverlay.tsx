'use client'

import { useState, useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { useLocalCachedAsset } from '@/hooks/useLocalCachedAsset'
import { useLoadingFact } from '@/hooks/useLoadingFact'
import LoadingFactCard from '@/components/ui/LoadingFactCard'

export default function SplashOverlay() {
  const [mounted, setMounted] = useState(false)
  const [showLoader, setShowLoader] = useState(true)
  const [promoVisible, setPromoVisible] = useState(false)
  const [progress, setProgress] = useState(0)
  const [isNative, setIsNative] = useState(false)
  const [imageLoaded, setImageLoaded] = useState(false)
  const [promo, setPromo] = useState({
    image: '/splash-screen.png',
    durationMs: 2500,
  })
  const pathname = usePathname()

  const hasHiddenRef = useRef(false)
  const claimedPagesRef = useRef(new Set<string>())
  const logoSrc = useLocalCachedAsset('/mobile-login-logo.png')
  const fact = useLoadingFact(showLoader)

  // Avoid hydration mismatch by waiting until client mount
  useEffect(() => {
    setMounted(true)
    const w = window as any
    setIsNative(!!(w?.Capacitor?.isNativePlatform?.() || w?.Capacitor?.isNative))
  }, [])

  // Safely check image loading completion (including cache hits)
  useEffect(() => {
    if (!mounted) return
    const img = new Image()
    img.src = logoSrc
    if (img.complete) {
      setImageLoaded(true)
    } else {
      img.onload = () => setImageLoaded(true)
      img.onerror = () => setImageLoaded(true) // Proceed if load fails to prevent freeze
    }
  }, [mounted, logoSrc])

  // Failsafe timer: Force loading state to true after 5 seconds to prevent app lockups
  useEffect(() => {
    if (!mounted) return
    const timer = setTimeout(() => {
      console.warn('[SplashOverlay] Failsafe timer reached. Forcing imageLoaded state.')
      setImageLoaded(true)
    }, 5000)

    return () => clearTimeout(timer)
  }, [mounted])

  // Synchronized Handoff: Dismiss native splash screen once React first frame is painted
  useEffect(() => {
    if (!mounted || !imageLoaded) return
    if (!isNative) return

    if (hasHiddenRef.current) return
    hasHiddenRef.current = true

    // Double requestAnimationFrame ensures that the React DOM elements (logo + loader)
    // are fully layouted and painted to the Chromium view buffer before dismissing the native dialog.
    requestAnimationFrame(() => {
      requestAnimationFrame(async () => {
        try {
          const { SplashScreen } = await import('@capacitor/splash-screen')
          await SplashScreen.hide({ fadeOutDuration: 400 })
          console.log('[SplashOverlay] Native splash screen dismissed successfully.')
        } catch (err) {
          console.warn('[SplashOverlay] Failed to dismiss native splash screen:', err)
        }
      })
    })
  }, [mounted, imageLoaded, isNative])

  // Keep the same branded loading screen visible for the full splash duration.
  useEffect(() => {
    if (!mounted) return

    const startTime = Date.now()
    const duration = 1500

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime
      const percent = Math.min((elapsed / duration) * 100, 100)
      setProgress(percent)

      if (percent >= 100) {
        clearInterval(interval)
        setShowLoader(false)
      }
    }, 30)

    return () => clearInterval(interval)
  }, [mounted])

  useEffect(() => {
    if (!mounted || showLoader || !pathname || claimedPagesRef.current.has(pathname)) return
    claimedPagesRef.current.add(pathname)
    const controller = new AbortController()
    fetch('/api/promo-splash/claim', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ page: pathname }),
      signal: controller.signal,
    })
      .then(response => response.ok ? response.json() : null)
      .then(result => {
        if (!result?.eligible || !result.image) return
        const durationMs = Math.min(10000, Math.max(1000, Number(result.durationMs) || 2500))
        setPromo({ image: result.image, durationMs })
        setPromoVisible(true)
      })
      .catch(() => {})
    return () => controller.abort()
  }, [mounted, pathname, showLoader])

  useEffect(() => {
    if (!promoVisible) return
    const timer = window.setTimeout(() => setPromoVisible(false), promo.durationMs)
    return () => window.clearTimeout(timer)
  }, [promoVisible, promo.durationMs])

  if (!mounted || (!showLoader && !promoVisible)) return null

  return (
    <div className="gz-splash" role="presentation">
      {showLoader ? (
        <div className="gz-splash__card">
          <div className="gz-splash__brand">
            <span className="gz-splash__word">Gen-Z IITian</span>
            <span className="gz-splash__tag">Clear every term, one week at a time</span>
          </div>

          {/* Progress */}
          <div className="gz-splash__bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
            <div className="gz-splash__fill" style={{ width: `${progress}%` }} />
          </div>
          <div className="gz-splash__status">
            <span>Getting things ready</span>
            <span>{Math.round(progress)}%</span>
          </div>

          {fact && (
            <div className="gz-splash__fact">
              <LoadingFactCard fact={fact} />
            </div>
          )}
        </div>
      ) : (
        <img
          src={promo.image}
          alt="GenZ IITian promotion"
          style={{ width: '100%', height: '100%', objectFit: 'contain', backgroundColor: 'var(--gz-splash-bg)' }}
        />
      )}

      <style>{`
        .gz-splash {
          --gz-splash-bg: #efefec; --gz-splash-ink: #141414; --gz-splash-muted: #66655f;
          position: fixed; inset: 0; z-index: 999999; background: var(--gz-splash-bg);
          display: flex; align-items: center; justify-content: center; padding: 16px; user-select: none;
          font-family: 'Geist', system-ui, -apple-system, 'Segoe UI', sans-serif; color: var(--gz-splash-ink);
        }
        .gz-splash__card {
          width: 100%; max-width: 560px; display: flex; flex-direction: column; align-items: center;
          animation: splashFadeIn .3s ease-out;
        }
        .gz-splash__brand { display: flex; flex-direction: column; align-items: center; gap: 6px; margin-bottom: 26px; text-align: center; }
        .gz-splash__word { font-family: 'Fraunces', Georgia, serif; font-size: clamp(34px, 7vw, 46px); font-weight: 700; letter-spacing: -.025em; line-height: 1; }
        .gz-splash__tag { font-size: 14px; color: var(--gz-splash-muted); }
        .gz-splash__bar { width: 100%; height: 14px; padding: 2px; box-sizing: border-box; border-radius: 999px; background: #fff; border: 2px solid var(--gz-splash-ink); overflow: hidden; }
        .gz-splash__fill { height: 100%; background: #c6f432; border-radius: 999px; transition: width .1s linear; }
        .gz-splash__status {
          width: 100%; display: flex; justify-content: space-between; margin-top: 10px;
          font-family: 'Geist Mono', ui-monospace, monospace; font-size: 12px; letter-spacing: .04em;
          color: var(--gz-splash-muted);
        }
        .gz-splash__fact { width: 100%; margin-top: 26px; }
        @keyframes splashFadeIn { from { opacity: 0; transform: scale(.98); } to { opacity: 1; transform: scale(1); } }
        @media (prefers-reduced-motion: reduce) { .gz-splash__card { animation: none; } .gz-splash__fill { transition: none; } }
      `}</style>
    </div>
  )
}
