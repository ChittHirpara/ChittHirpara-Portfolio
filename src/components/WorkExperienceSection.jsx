import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin)

const HAND_VIDEO_URL =
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260508_215831_c6a8989c-d716-4d8d-8745-e972a2eec711.mp4'

const EXPERIENCES = [
    {
        id: 'wescaleo',
        index: '01',
        infoSide: 'left',
        company: 'WeScaleo',
        role: 'Full Stack Developer',
        employmentType: 'Part-time',
        period: 'Oct 2026 – Present',
        duration: '3 mos',
        isPresent: true,
        location: 'Ahmedabad, Gujarat, India · Remote',
        eyebrow: '01 / 03 · CURRENT ROLE',
        summary:
            'Working on full-stack application development, building modern web experiences and backend services across active remote product builds.',
        skills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'Full-Stack Architecture'],
        accentColor: '#34d399',
        glowColor: 'rgba(16, 185, 129, 0.22)',
    },
    {
        id: 'noerax',
        index: '02',
        infoSide: 'right',
        company: 'NoeraX',
        role: 'Lead Software Engineer',
        employmentType: 'Part-time',
        period: 'Jul 2026 – Present',
        duration: '6 mos',
        isPresent: true,
        location: 'Ahmedabad, Gujarat, India · Remote',
        eyebrow: '02 / 03 · PRESENT LEADERSHIP',
        summary:
            'Leading development teams and owning technology leadership across full-stack platforms, system design, and engineering delivery.',
        skills: ['Leading Development Teams', 'Technology Leadership', 'Next.js', 'System Design'],
        accentColor: '#818cf8',
        glowColor: 'rgba(99, 102, 241, 0.24)',
    },
    {
        id: 'revoot',
        index: '03',
        infoSide: 'left',
        company: 'RevOOT',
        role: 'Software Development Engineer',
        employmentType: 'Part-time',
        period: 'Jul 2026',
        duration: '1 mo',
        isPresent: false,
        location: 'Mumbai, Maharashtra, India · Remote',
        eyebrow: '03 / 03 · PREVIOUS INTERNSHIP',
        summary:
            'Full Stack Developer Intern working on a production web application using Next.js, Node.js, Express, Supabase, and Razorpay integrations.',
        skills: ['Next.js', 'Node.js & Express', 'Supabase', 'Razorpay'],
        accentColor: '#38bdf8',
        glowColor: 'rgba(56, 189, 248, 0.22)',
    },
]

const smoothstep = (edge0, edge1, x) => {
    const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)))
    return t * t * (3 - 2 * t)
}

function getHandXPercent(p) {
    // 0.00 -> 0.24: Right (+21%) for WeScaleo on Left
    // 0.24 -> 0.44: Smooth glide to Left (-21%)
    // 0.44 -> 0.60: Left (-21%) for NoeraX on Right
    // 0.60 -> 0.80: Smooth glide back to Right (+21%)
    // 0.80 -> 1.00: Right (+21%) for RevOOT on Left
    if (p <= 0.24) return 21
    if (p <= 0.44) return 21 - 42 * smoothstep(0.24, 0.44, p)
    if (p <= 0.6) return -21
    if (p <= 0.8) return -21 + 42 * smoothstep(0.6, 0.8, p)
    return 21
}

export default function WorkExperienceSection() {
    const sectionRef = useRef(null)
    const handWrapRef = useRef(null)
    const videoRef = useRef(null)
    const progressBarRef = useRef(null)
    const scrollTriggerRef = useRef(null)
    const activeIndexRef = useRef(0)

    const [activeIndex, setActiveIndex] = useState(0)

    // Play/pause looping video smoothly based on viewport visibility
    useEffect(() => {
        const video = videoRef.current
        const section = sectionRef.current
        if (!video || !section) return

        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        if (reduced) {
            video.pause()
            return
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    video.play().catch(() => { })
                } else {
                    video.pause()
                }
            },
            { threshold: 0.05 }
        )
        observer.observe(section)
        return () => observer.disconnect()
    }, [])

    // GSAP ScrollTrigger pinning + scroll-driven hand horizontal choreography
    useEffect(() => {
        const section = sectionRef.current
        if (!section) return

        let ctx
        const initTimer = window.setTimeout(() => {
            ctx = gsap.context(() => {
                const updatePosition = (p) => {
                    const isDesktop = window.innerWidth >= 1024
                    if (handWrapRef.current) {
                        gsap.set(handWrapRef.current, {
                            xPercent: isDesktop ? getHandXPercent(p) : 0,
                        })
                    }
                    if (progressBarRef.current) {
                        progressBarRef.current.style.transform = `scaleX(${Math.max(0.04, p)})`
                    }

                    const nextIdx = p < 0.34 ? 0 : p < 0.7 ? 1 : 2
                    if (nextIdx !== activeIndexRef.current) {
                        activeIndexRef.current = nextIdx
                        setActiveIndex(nextIdx)
                    }
                }

                updatePosition(0)

                scrollTriggerRef.current = ScrollTrigger.create({
                    trigger: section,
                    pin: true,
                    anticipatePin: 1,
                    refreshPriority: 1,
                    start: 'top top',
                    end: () => `+=${window.innerHeight * 2.1}`,
                    onUpdate: (self) => updatePosition(self.progress),
                    onRefresh: (self) => updatePosition(self.progress),
                })
            }, section)
        }, 120)

        return () => {
            window.clearTimeout(initTimer)
            if (ctx) ctx.revert()
            scrollTriggerRef.current = null
        }
    }, [])

    const scrollToRole = useCallback((idx) => {
        const st = scrollTriggerRef.current
        const stops = [0.06, 0.52, 0.92]
        const targetProgress = stops[idx] ?? 0
        if (st) {
            const targetY = st.start + (st.end - st.start) * targetProgress
            gsap.to(window, {
                scrollTo: { y: targetY, autoKill: false },
                duration: 0.75,
                ease: 'power2.inOut',
            })
        } else {
            activeIndexRef.current = idx
            setActiveIndex(idx)
        }
    }, [])

    const active = EXPERIENCES[activeIndex]
    const isInfoRight = active.infoSide === 'right'

    return (
        <section
            ref={sectionRef}
            id="experience"
            aria-label="Engineering experience showcase"
            className="relative h-screen min-h-[640px] w-full bg-black overflow-hidden select-none flex flex-col justify-between"
        >
            {/* Dynamic Atmospheric Glow matching active company */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-all duration-700"
                style={{
                    background: `radial-gradient(circle at ${
                        isInfoRight ? '28% 55%' : '72% 55%'
                    }, ${active.glowColor} 0%, rgba(0,0,0,0) 52%)`,
                }}
            />

            {/* Unboxed Sculptural Bionic Hand — smoothly driven across screen on scroll */}
            <div
                ref={handWrapRef}
                className="pointer-events-none absolute inset-0 flex items-center justify-center z-10 will-change-transform"
            >
                <div className="relative w-[min(92vw,760px)] h-[72vh] sm:h-[82vh] flex items-center justify-center">
                    <video
                        ref={videoRef}
                        src={HAND_VIDEO_URL}
                        autoPlay
                        muted
                        loop
                        playsInline
                        preload="auto"
                        aria-hidden="true"
                        className="w-full h-full object-contain mix-blend-screen"
                        style={{
                            // Invert light studio canvas (#f8f8f7 -> ~#070708) + contrast crushes background to pure #000 (invisible via mix-blend-screen)
                            // while turning the matte black robotic hand into a crisp white/silver sculptural hand floating cleanly in black space.
                            filter: 'invert(0.96) contrast(1.16) brightness(0.96)',
                            WebkitMaskImage:
                                'radial-gradient(ellipse 46% 80% at 50% 60%, #000 50%, rgba(0,0,0,0.4) 76%, transparent 95%)',
                            maskImage:
                                'radial-gradient(ellipse 46% 80% at 50% 60%, #000 50%, rgba(0,0,0,0.4) 76%, transparent 95%)',
                        }}
                    />
                </div>
            </div>

            {/* Mobile readability gradient over lower portion */}
            <div
                aria-hidden="true"
                className="lg:hidden pointer-events-none absolute inset-x-0 bottom-0 h-[60%] bg-gradient-to-t from-black via-black/85 to-transparent z-10"
            />

            {/* Top Subtle Header Rail */}
            <div className="relative z-20 w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 pt-20 sm:pt-24 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <span className="text-[10px] font-bold tracking-[0.35em] text-gray-500 uppercase">
                        Experience
                    </span>
                    <span className="h-px w-8 bg-white/15 hidden sm:block" />
                    <span className="text-[11px] font-mono text-gray-400 hidden sm:inline">
                        {active.index} / 0{EXPERIENCES.length}
                    </span>
                </div>

                <span className="text-[10px] font-mono tracking-[0.22em] text-gray-500 uppercase">
                    Scroll to explore ↓
                </span>
            </div>

            {/* Main Unboxed Editorial Content — alternates LEFT / RIGHT opposite the hand */}
            <div className="relative z-20 flex-1 w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 flex items-end lg:items-center pb-16 sm:pb-20 lg:pb-0">
                <div
                    className={`w-full flex ${
                        isInfoRight ? 'lg:justify-end' : 'lg:justify-start'
                    }`}
                >
                    <div className="w-full max-w-xl">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={active.id}
                                initial={{ opacity: 0, x: isInfoRight ? 36 : -36 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: isInfoRight ? -24 : 24 }}
                                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                            >
                                {/* Eyebrow + Status */}
                                <div className="flex items-center gap-2.5 mb-3">
                                    <span
                                        className={`w-2 h-2 rounded-full ${
                                            active.isPresent ? 'animate-pulse' : ''
                                        }`}
                                        style={{ backgroundColor: active.accentColor }}
                                    />
                                    <span
                                        className="text-[11px] font-mono font-semibold tracking-[0.22em] uppercase"
                                        style={{ color: active.accentColor }}
                                    >
                                        {active.eyebrow}
                                    </span>
                                </div>

                                {/* Large Portfolio Company Title */}
                                <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight leading-[1.04] mb-3">
                                    {active.company}
                                </h2>

                                {/* Role & Dates */}
                                <p className="text-base sm:text-lg font-medium text-gray-200 mb-1">
                                    {active.role}{' '}
                                    <span className="text-gray-500 font-normal">· {active.employmentType}</span>
                                </p>
                                <p className="text-xs sm:text-sm text-gray-400 font-mono tracking-wide mb-5">
                                    {active.period} · {active.duration} &nbsp;|&nbsp; {active.location}
                                </p>

                                {/* Summary */}
                                <p className="text-sm sm:text-base text-gray-400 leading-relaxed mb-6 max-w-lg">
                                    {active.summary}
                                </p>

                                {/* Clean Tech & Leadership Tags */}
                                <div className="flex flex-wrap gap-2">
                                    {active.skills.map((skill) => (
                                        <span
                                            key={skill}
                                            className="px-3.5 py-1.5 rounded-full text-xs font-medium text-gray-200 bg-white/[0.05] border border-white/12 backdrop-blur-sm"
                                        >
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>
            </div>

            {/* Bottom Scroll Progress Timeline */}
            <div className="relative z-20 w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 pb-6 sm:pb-8">
                <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-4">
                    <div className="flex items-center gap-4 sm:gap-8 overflow-x-auto no-scrollbar">
                        {EXPERIENCES.map((item, idx) => {
                            const isCurrent = idx === activeIndex
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => scrollToRole(idx)}
                                    className={`inline-flex items-center gap-2 text-xs transition-colors cursor-pointer shrink-0 ${
                                        isCurrent ? 'text-white font-semibold' : 'text-gray-500 hover:text-gray-300'
                                    }`}
                                >
                                    <span className="font-mono text-[10px] opacity-60">{item.index}</span>
                                    <span>{item.company}</span>
                                    {item.isPresent && (
                                        <span
                                            className="w-1.5 h-1.5 rounded-full"
                                            style={{ backgroundColor: item.accentColor }}
                                        />
                                    )}
                                </button>
                            )
                        })}
                    </div>

                    {/* Slim Scroll Progress Bar */}
                    <div className="hidden sm:block w-36 h-[2px] bg-white/10 rounded-full overflow-hidden">
                        <div
                            ref={progressBarRef}
                            className="h-full w-full origin-left rounded-full transition-colors duration-300"
                            style={{
                                backgroundColor: active.accentColor,
                                transform: 'scaleX(0.04)',
                            }}
                        />
                    </div>
                </div>
            </div>
        </section>
    )
}
