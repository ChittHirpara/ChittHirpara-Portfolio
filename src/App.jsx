import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Lenis from '@studio-freight/lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import PageTransition from './components/PageTransition'
import Preloader from './components/Preloader'
import ErrorBoundary from './components/ErrorBoundary'
import './index.css'

// ─── Lazy-loaded pages (code split per route) ──────────────────────
const Home      = lazy(() => import('./pages/Home'))
const About     = lazy(() => import('./pages/About'))
const Work      = lazy(() => import('./pages/Work'))
const Links     = lazy(() => import('./pages/Links'))
const Guestbook = lazy(() => import('./pages/Guestbook'))
const Labs      = lazy(() => import('./pages/Labs'))
const Uses      = lazy(() => import('./pages/Uses'))
const BookCall  = lazy(() => import('./pages/BookCall'))
const Arena     = lazy(() => import('./pages/Arena'))
const Resume    = lazy(() => import('./pages/Resume'))
const NotFound  = lazy(() => import('./pages/NotFound'))

// Minimal inline fallback — no spinner, just bg color matches portfolio
const PageFallback = () => (
  <div className="fixed inset-0 bg-black" aria-hidden="true" />
)

const AppErrorFallback = (
  <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center px-6 text-center">
    <p className="text-[11px] font-mono uppercase tracking-[0.3em] text-[#ff7a2f] mb-3">
      Unexpected Error
    </p>
    <h1 className="text-2xl sm:text-3xl font-bold mb-3">Something went wrong</h1>
    <p className="text-sm text-gray-400 max-w-md mb-6">
      A section failed to render. Reload the page or return to the home route.
    </p>
    <div className="flex flex-wrap items-center justify-center gap-3">
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="px-5 py-2.5 rounded-full bg-white text-black text-xs font-semibold uppercase tracking-wider hover:bg-gray-200 transition-colors cursor-pointer"
      >
        Reload Page
      </button>
      <a
        href="/"
        className="px-5 py-2.5 rounded-full border border-white/20 text-white text-xs font-semibold uppercase tracking-wider hover:border-white/40 transition-colors"
      >
        Go Home
      </a>
    </div>
  </div>
)

function AnimatedRoutes() {
  const location = useLocation()

  return (
    <Suspense fallback={<PageFallback />}>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<PageTransition><Home /></PageTransition>} />
          <Route path="/about" element={<PageTransition><About /></PageTransition>} />
          <Route path="/experience" element={<PageTransition><Work /></PageTransition>} />
          <Route path="/work" element={<Navigate to="/experience" replace />} />
          <Route path="/links" element={<PageTransition><Links /></PageTransition>} />
          <Route path="/guestbook" element={<PageTransition><Guestbook /></PageTransition>} />
          <Route path="/labs" element={<PageTransition><Labs /></PageTransition>} />
          <Route path="/uses" element={<PageTransition><Uses /></PageTransition>} />
          <Route path="/book" element={<PageTransition><BookCall /></PageTransition>} />
          <Route path="/arena" element={<PageTransition><Arena /></PageTransition>} />
          <Route path="/resume" element={<PageTransition><Resume /></PageTransition>} />
          <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
        </Routes>
      </AnimatePresence>
    </Suspense>
  )
}

const INTRO_STORAGE_KEY = 'chitt_portfolio_intro_seen'

function shouldShowPreloader() {
  try {
    if (typeof window === 'undefined') return false
    if (window.location.pathname !== '/') return false
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    return window.sessionStorage.getItem(INTRO_STORAGE_KEY) !== '1'
  } catch {
    return false
  }
}

function App() {
  const [loading, setLoading] = useState(shouldShowPreloader)
  const handlePreloaderComplete = useCallback(() => {
    try {
      window.sessionStorage.setItem(INTRO_STORAGE_KEY, '1')
    } catch {
      // Ignore storage errors in restricted browser contexts
    }
    setLoading(false)
  }, [])

  // Lock body scroll only while preloader is visible
  useEffect(() => {
    document.body.style.overflow = loading ? 'hidden' : 'auto'
    return () => {
      document.body.style.overflow = 'auto'
    }
  }, [loading])

  // Global Smooth Scroll (Lenis) Context Setup
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    })

    lenis.on('scroll', ScrollTrigger.update)

    const updateLenis = (time) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(updateLenis)
    gsap.ticker.lagSmoothing(0)
    window.scrollTo(0, 0)

    return () => {
      gsap.ticker.remove(updateLenis)
      lenis.off('scroll', ScrollTrigger.update)
      lenis.destroy()
    }
  }, [])

  return (
    <BrowserRouter>
      <AnimatePresence mode="wait">
        {loading ? (
          <Preloader key="preloader" onComplete={handlePreloaderComplete} />
        ) : (
          <motion.div 
            key="routes"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <ErrorBoundary fallback={AppErrorFallback}>
              <AnimatedRoutes />
            </ErrorBoundary>
          </motion.div>
        )}
      </AnimatePresence>
    </BrowserRouter>
  )
}

export default App
