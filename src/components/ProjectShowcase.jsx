import { useRef, useEffect, useState, useCallback } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin)

const projects = [
    {
        id: 1,
        name: 'ThreatLens',
        title: 'ThreatLens',
        wordTop: 'THREAT',
        wordBottom: 'LENS',
        description:
            'An advanced cybersecurity research and simulation platform designed to teach secure coding and vulnerability analysis safely. Built for students, educators, and hackathon judges to review vulnerabilities without ethical concerns or exploitation risks.',
        features: [
            'Secure educational environment for vulnerability analysis',
            'Interactive threat detection graphs and topology mapping',
            'Misuse-prevention architecture with ethical safeguards',
        ],
        tech: ['React', 'Cybersecurity', 'Next.js', 'Tailwind CSS', 'Node.js'],
        links: {
            live: 'https://threatlens-topaz.vercel.app/',
            code: 'https://github.com/ChittHirpara/ThreatLens',
        },
        gradient: 'from-blue-400 via-indigo-400 to-rose-400',
        btnGradient: 'from-blue-600 via-indigo-500 to-rose-500',
        glowPrimary: 'rgba(59, 130, 246, 0.26)',
        glowSecondary: 'rgba(244, 63, 94, 0.16)',
        dotColor: '#60a5fa',
        accentText: '#DBEAFE',
        desktop: '/projects/threatlens.webp',
        phones: ['/projects/threatlens.webp'],
        domain: 'threatlens-topaz.vercel.app',
    },
    {
        id: 2,
        name: 'AgriCert',
        title: 'AgriCert',
        wordTop: 'AGRI',
        wordBottom: 'CERT',
        description:
            'A breakthrough blockchain-powered platform revolutionizing agricultural quality certification. By creating a "Trusted Triad", AgriCert eliminates paper-based fraud and delays, connecting Exporters, QA Agencies, and Customs in a unified, secure digital pipeline.',
        features: [
            'Cryptographic proof of purity for agricultural exports',
            'Streamlined workflows for QA agencies and customs',
            'Immutable batch verification and supply chain tracking',
        ],
        tech: ['Blockchain', 'React', 'Node.js', 'Cryptography', 'Tailwind CSS'],
        links: {
            live: 'https://agricert-khaki.vercel.app/',
            code: 'https://github.com/ChittHirpara/agricert-platform',
        },
        gradient: 'from-emerald-300 via-teal-300 to-green-400',
        btnGradient: 'from-emerald-600 via-teal-500 to-green-500',
        glowPrimary: 'rgba(16, 185, 129, 0.26)',
        glowSecondary: 'rgba(52, 211, 153, 0.15)',
        dotColor: '#34d399',
        accentText: '#D1FAE5',
        desktop: '/projects/agricert.webp',
        phones: ['/projects/agricert.webp'],
        domain: 'agricert-khaki.vercel.app',
    },
    {
        id: 3,
        name: 'FleetFlow',
        title: 'FleetFlow',
        wordTop: 'FLEET',
        wordBottom: 'FLOW',
        description:
            'A Next-Gen full-stack fleet management system featuring intense operational tracking. It includes a bespoke 5-tier Role-Based Access Control, robust trip lifecycle management, and a live tracking UI for uncompromised logistics control.',
        features: [
            'AI-driven suspicious fuel defense (alerts >15% consumption anomalies)',
            'Real-Time WebSockets for live trips, GPS, and SOS alerts',
            '5-Tier RBAC with custom portals for Managers, Drivers, Dispatchers, etc.',
        ],
        tech: ['React', 'Node.js', 'WebSockets', 'AI/ML', 'Tailwind CSS', 'PostgreSQL'],
        links: {
            live: 'https://fleet-flow-smoky-eta.vercel.app/',
            code: 'https://github.com/ChittHirpara/FleetFlow',
        },
        gradient: 'from-pink-400 via-orange-400 to-amber-400',
        btnGradient: 'from-orange-500 via-pink-500 to-rose-500',
        glowPrimary: 'rgba(249, 115, 22, 0.26)',
        glowSecondary: 'rgba(236, 72, 153, 0.16)',
        dotColor: '#fb923c',
        accentText: '#FFF4EA',
        desktop: '/projects/fleetflow.webp',
        phones: ['/projects/fleetflow.webp'],
        domain: 'fleet-flow-smoky-eta.vercel.app',
    },
    {
        id: 4,
        name: 'Zelnex',
        title: 'Zelnex Pharmaceuticals',
        wordTop: 'ZELNEX',
        wordBottom: 'PHARMA',
        description:
            "A sleek, modern pharmaceutical company website built with a premium design. Showcases Zelnex's product line, research capabilities, and corporate identity through a high-performance, responsive Next.js web experience.",
        features: [
            'Premium pharmaceutical brand identity with modern UI/UX',
            'Fully responsive layout optimised for all device sizes',
            'High-performance Next.js architecture with fast page loads',
        ],
        tech: ['Next.js', 'React', 'Tailwind CSS', 'Framer Motion', 'TypeScript'],
        links: {
            live: 'https://zelnex.vercel.app/',
            code: 'https://github.com/ChittHirpara/zelnex',
        },
        gradient: 'from-cyan-300 via-teal-300 to-sky-400',
        btnGradient: 'from-cyan-500 via-teal-500 to-sky-500',
        glowPrimary: 'rgba(6, 182, 212, 0.25)',
        glowSecondary: 'rgba(45, 212, 191, 0.15)',
        dotColor: '#22d3ee',
        accentText: '#CFFAFE',
        desktop: '/projects/zelnex.webp',
        phones: ['/projects/zelnex.webp'],
        domain: 'zelnex.vercel.app',
    },
    {
        id: 5,
        name: 'NetPulse SRE',
        title: 'NetPulse SRE Benchmark',
        wordTop: 'NET',
        wordBottom: 'PULSE',
        description:
            'A production-grade SRE incident response simulation environment and benchmark built for autonomous AI agents in the Meta x PyTorch Hackathon. Models cascading microservice failures, SLA stability, and real-time NOC observability.',
        features: [
            'Deterministic multi-service incident simulator with 3 challenge tiers',
            'Multi-dimensional reward engine evaluating SLA stability & resource cost',
            'Real-time NOC War Room observability dashboard for autonomous agent evaluation',
        ],
        tech: ['PyTorch', 'Python', 'React', 'Meta AI', 'OpenEnv', 'Docker', 'FastAPI'],
        links: {
            live: 'https://huggingface.co/spaces/chitt-hirpara/sql-repair-env',
            code: 'https://github.com/ChittHirpara/meta-pytorch-hackathon',
        },
        gradient: 'from-pink-400 via-purple-400 to-indigo-400',
        btnGradient: 'from-indigo-500 via-purple-500 to-pink-500',
        glowPrimary: 'rgba(168, 85, 247, 0.26)',
        glowSecondary: 'rgba(236, 72, 153, 0.16)',
        dotColor: '#c084fc',
        accentText: '#F3ECFF',
        desktop: '/projects/netpulse.webp',
        phones: ['/projects/netpulse.webp'],
        domain: 'huggingface.co/spaces/chitt-hirpara',
    },
]

// ─── Berrywell WAAPI Curve Math ────────────────────────────────────
function decay(k, T) {
    const expEnd = Math.exp(-k * T)
    const denom = 1 - expEnd
    return (t) => (Math.exp(-k * t) - expEnd) / denom
}

function buildSampledKeyframes(durationMs, frameFn) {
    const step = 16
    const frames = []
    for (let ms = 0; ms <= durationMs; ms += step) {
        const tSec = ms / 1000
        frames.push({
            offset: ms / durationMs,
            ...frameFn(tSec),
        })
    }
    const last = frames[frames.length - 1]
    if (!last || last.offset < 1) {
        frames.push({ offset: 1, ...frameFn(durationMs / 1000) })
    }
    return frames
}

function runFade(el, delay, duration, yPx) {
    if (!el) return null
    return el.animate(
        [
            { opacity: 0, transform: `translate3d(0, ${yPx}px, 0)` },
            { opacity: 1, transform: 'translate3d(0, 0, 0)' },
        ],
        {
            delay,
            duration,
            easing: 'cubic-bezier(0.2, 0.75, 0.25, 1)',
            fill: 'both',
        }
    )
}

// Pure obsidian-black base with centered atmospheric aura — blends seamlessly with portfolio
function getAuraStyle(project) {
    return {
        backgroundColor: 'transparent',
        backgroundImage: `
            radial-gradient(ellipse 52% 58% at 66% 50%, ${project.glowPrimary} 0%, transparent 72%),
            radial-gradient(ellipse 40% 48% at 28% 58%, ${project.glowSecondary} 0%, transparent 70%)
        `,
    }
}

export default function ProjectShowcase() {
    const sectionRef = useRef(null)
    const stageRef = useRef(null)
    const bgARef = useRef(null)
    const bgBRef = useRef(null)
    const bloomRef = useRef(null)
    const w1Ref = useRef(null)
    const w2Ref = useRef(null)
    const infoRef = useRef(null)
    const smallRefs = useRef([])
    const bigRefs = useRef([])
    const scrollTriggerRef = useRef(null)

    const [activeIndex, setActiveIndex] = useState(0)
    const [infoIndex, setInfoIndex] = useState(0)
    const [visibleMask, setVisibleMask] = useState(() => projects.map((_, i) => i === 0))
    const [entered, setEntered] = useState(() =>
        typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )

    const stateRef = useRef({
        current: 0,
        bgIdx: 0,
        nextBgIdx: 0,
        animations: [],
        timers: [],
        isTransitioning: false,
        prefersReduced: false,
        hasEntered: false,
    })

    useEffect(() => {
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
        stateRef.current.prefersReduced = mq.matches
        if (mq.matches) {
            stateRef.current.hasEntered = true
        }
        const onChange = (e) => {
            stateRef.current.prefersReduced = e.matches
            if (e.matches) {
                stateRef.current.hasEntered = true
                setEntered(true)
            }
        }
        mq.addEventListener('change', onChange)
        return () => mq.removeEventListener('change', onChange)
    }, [])

    const clearTimersAndAnims = useCallback((commit = false) => {
        const s = stateRef.current
        s.timers.forEach((id) => clearTimeout(id))
        s.timers = []
        s.animations.forEach((anim) => {
            if (!anim) return
            try {
                if (commit) anim.finish()
                anim.cancel()
            } catch {
                // Animation may already be finished
            }
        })
        s.animations = []
    }, [])

    // Initial Berrywell Entrance — runs strictly ONE time when section first enters viewport
    const triggerEntrance = useCallback(() => {
        const s = stateRef.current
        if (s.hasEntered) return
        s.hasEntered = true
        setEntered(true)
        if (s.prefersReduced) return

        const anims = []

        if (bloomRef.current) {
            anims.push(
                bloomRef.current.animate(
                    [
                        { opacity: 0.9, transform: 'translate(-50%, -50%) scale(1.06)' },
                        { opacity: 0, transform: 'translate(-50%, -50%) scale(0.86)' },
                    ],
                    {
                        delay: 0,
                        duration: 280,
                        easing: 'cubic-bezier(0.3, 0.6, 0.3, 1)',
                        fill: 'both',
                    }
                )
            )
        }

        const wordDecay = decay(5.5, 1.0)
        if (w1Ref.current) {
            const rect = w1Ref.current.getBoundingClientRect()
            const startX = -(rect.right + 24)
            const frames = buildSampledKeyframes(1000, (t) => ({
                opacity: Math.min(1, t * 4),
                transform: `translate3d(${(startX * wordDecay(t)).toFixed(2)}px, 0, 0)`,
            }))
            anims.push(
                w1Ref.current.animate(frames, {
                    delay: 80,
                    duration: 1000,
                    easing: 'linear',
                    fill: 'both',
                })
            )
        }

        if (w2Ref.current) {
            const rect = w2Ref.current.getBoundingClientRect()
            const startX = window.innerWidth - rect.left + 24
            const frames = buildSampledKeyframes(1000, (t) => ({
                opacity: Math.min(1, t * 4),
                transform: `translate3d(${(startX * wordDecay(t)).toFixed(2)}px, 0, 0)`,
            }))
            anims.push(
                w2Ref.current.animate(frames, {
                    delay: 140,
                    duration: 1000,
                    easing: 'linear',
                    fill: 'both',
                })
            )
        }

        const stageH = stageRef.current?.getBoundingClientRect().height || 540
        const riseY0 = Math.max(stageH * 0.85, 400)
        const slow = decay(4.6, 0.9)

        const smallEl = smallRefs.current[0]
        if (smallEl) {
            const L = 100
            const frames = buildSampledKeyframes(900, (t) => {
                const sVal = slow(t)
                const y = (riseY0 - L) * Math.exp(-14 * t) + L * sVal
                const x = 44 * sVal
                const rot = -8 + 6 * sVal
                return {
                    opacity: Math.min(1, t * 5),
                    transform: `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg)`,
                }
            })
            anims.push(
                smallEl.animate(frames, {
                    delay: 180,
                    duration: 900,
                    easing: 'linear',
                    fill: 'both',
                })
            )
        }

        const bigEl = bigRefs.current[0]
        if (bigEl) {
            const L = 46
            const frames = buildSampledKeyframes(900, (t) => {
                const sVal = slow(t)
                const y = (riseY0 - L) * Math.exp(-14 * t) + L * sVal
                const x = -22 * sVal
                const rot = -5.5 - 6.5 * sVal
                return {
                    opacity: Math.min(1, t * 5),
                    transform: `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg)`,
                }
            })
            anims.push(
                bigEl.animate(frames, {
                    delay: 220,
                    duration: 900,
                    easing: 'linear',
                    fill: 'both',
                })
            )
        }

        if (infoRef.current) {
            anims.push(runFade(infoRef.current, 240, 480, 16))
        }

        s.animations = anims
        const doneId = setTimeout(() => {
            anims.forEach((a) => {
                try {
                    a?.cancel()
                } catch {
                    // ignore
                }
            })
        }, 1250)
        s.timers.push(doneId)
    }, [])

    // Trigger one-time entrance as soon as the showcase enters the viewport (before pinning)
    useEffect(() => {
        const el = sectionRef.current
        if (!el) return
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    triggerEntrance()
                    observer.disconnect()
                }
            },
            { threshold: 0.1 }
        )
        observer.observe(el)
        return () => observer.disconnect()
    }, [triggerEntrance])

    // Slide Transition Engine (Berrywell WAAPI)
    const goToProject = useCallback(
        (targetIndex, dir = 1) => {
            const s = stateRef.current
            const total = projects.length
            const nextIdx = ((targetIndex % total) + total) % total
            if (nextIdx === s.current && !s.isTransitioning) return

            if (s.isTransitioning) {
                clearTimersAndAnims(true)
                s.bgIdx = s.nextBgIdx
                if (bgARef.current) {
                    Object.assign(bgARef.current.style, getAuraStyle(projects[s.bgIdx]))
                }
                if (bgBRef.current) {
                    bgBRef.current.style.opacity = '0'
                }
                setVisibleMask(projects.map((_, i) => i === s.current))
                s.isTransitioning = false
            }

            const prevIdx = s.current
            s.current = nextIdx
            s.nextBgIdx = nextIdx
            setActiveIndex(nextIdx)

            if (s.prefersReduced) {
                s.bgIdx = nextIdx
                if (bgARef.current) {
                    Object.assign(bgARef.current.style, getAuraStyle(projects[nextIdx]))
                }
                setInfoIndex(nextIdx)
                setVisibleMask(projects.map((_, i) => i === nextIdx))
                return
            }

            s.isTransitioning = true
            setVisibleMask(projects.map((_, i) => i === prevIdx || i === nextIdx))

            const anims = []
            const stageH = stageRef.current?.getBoundingClientRect().height || 540

            // 1. Old mockup pair leaves smoothly (280ms; big starts 15ms later, p^1.5)
            const oldSmall = smallRefs.current[prevIdx]
            const oldBig = bigRefs.current[prevIdx]
            const outDist = dir > 0 ? -(stageH * 0.9 + 60) : stageH * 0.9 + 60

            if (oldSmall) {
                const frames = buildSampledKeyframes(280, (t) => {
                    const p = Math.min(1, t / 0.28)
                    const q = Math.pow(p, 1.5)
                    return {
                        opacity: 1 - Math.pow(p, 2),
                        transform: `translate3d(${(-46 * q).toFixed(2)}px, ${(outDist * q).toFixed(2)}px, 0) rotate(${(-8 - 8 * p).toFixed(2)}deg)`,
                    }
                })
                anims.push(
                    oldSmall.animate(frames, {
                        delay: 0,
                        duration: 280,
                        easing: 'linear',
                        fill: 'both',
                    })
                )
            }

            if (oldBig) {
                const frames = buildSampledKeyframes(280, (t) => {
                    const p = Math.min(1, t / 0.28)
                    const q = Math.pow(p, 1.5)
                    return {
                        opacity: 1 - Math.pow(p, 2),
                        transform: `translate3d(${(18 * q).toFixed(2)}px, ${(outDist * q).toFixed(2)}px, 0) rotate(${(-5.5 + 9.5 * p).toFixed(2)}deg)`,
                    }
                })
                anims.push(
                    oldBig.animate(frames, {
                        delay: 15,
                        duration: 280,
                        easing: 'linear',
                        fill: 'both',
                    })
                )
            }

            // 2. New mockup pair rises smoothly (780ms, decay 7.2/s, delays 110ms & 145ms)
            const enterDist = dir > 0 ? stageH * 0.88 + 56 : -(stageH * 0.88 + 56)
            const enterCurve = decay(7.2, 0.78)

            const newSmall = smallRefs.current[nextIdx]
            const newBig = bigRefs.current[nextIdx]

            if (newSmall) {
                const frames = buildSampledKeyframes(780, (t) => {
                    const e = enterCurve(t)
                    return {
                        opacity: Math.min(1, 0.2 + (1 - e) * 1.45),
                        transform: `translate3d(${(46 * e).toFixed(2)}px, ${(enterDist * e).toFixed(2)}px, 0) rotate(${(-8 + 6 * e).toFixed(2)}deg)`,
                    }
                })
                anims.push(
                    newSmall.animate(frames, {
                        delay: 110,
                        duration: 780,
                        easing: 'linear',
                        fill: 'both',
                    })
                )
            }

            if (newBig) {
                const frames = buildSampledKeyframes(780, (t) => {
                    const e = enterCurve(t)
                    return {
                        opacity: Math.min(1, 0.2 + (1 - e) * 1.45),
                        transform: `translate3d(${(-24 * e).toFixed(2)}px, ${(enterDist * e).toFixed(2)}px, 0) rotate(${(-5.5 - 7.5 * e).toFixed(2)}deg)`,
                    }
                })
                anims.push(
                    newBig.animate(frames, {
                        delay: 145,
                        duration: 780,
                        easing: 'linear',
                        fill: 'both',
                    })
                )
            }

            // 3. Smooth Aura Crossfade (Layer B fades 0 -> 1 over 420ms starting at 320ms)
            if (bgBRef.current) {
                Object.assign(bgBRef.current.style, getAuraStyle(projects[nextIdx]))
                anims.push(
                    bgBRef.current.animate([{ opacity: 0 }, { opacity: 1 }], {
                        delay: 320,
                        duration: 420,
                        easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
                        fill: 'both',
                    })
                )
            }

            // 4. Split words & left info glide out smoothly BEFORE swap, then glide in
            if (infoRef.current) {
                anims.push(
                    infoRef.current.animate(
                        [
                            { opacity: 1, transform: 'translate3d(0, 0, 0)' },
                            { opacity: 0, transform: `translate3d(0, ${dir > 0 ? -12 : 12}px, 0)` },
                        ],
                        { duration: 160, easing: 'ease-in', fill: 'both' }
                    )
                )
            }
            if (w1Ref.current) {
                anims.push(
                    w1Ref.current.animate(
                        [
                            { opacity: 1, transform: 'translate3d(0, 0, 0)' },
                            { opacity: 0, transform: 'translate3d(-70px, 0, 0)' },
                        ],
                        { duration: 160, easing: 'ease-in', fill: 'both' }
                    )
                )
            }
            if (w2Ref.current) {
                anims.push(
                    w2Ref.current.animate(
                        [
                            { opacity: 1, transform: 'translate3d(0, 0, 0)' },
                            { opacity: 0, transform: 'translate3d(70px, 0, 0)' },
                        ],
                        { duration: 160, easing: 'ease-in', fill: 'both' }
                    )
                )
            }

            const swapId = setTimeout(() => {
                setInfoIndex(nextIdx)
                const wordInCurve = decay(6.0, 0.78)

                if (infoRef.current) {
                    const fadeAnim = runFade(infoRef.current, 10, 440, dir > 0 ? 16 : -16)
                    if (fadeAnim) s.animations.push(fadeAnim)
                }

                if (w1Ref.current) {
                    const frames = buildSampledKeyframes(780, (t) => {
                        const e = wordInCurve(t)
                        return {
                            opacity: Math.min(1, (1 - e) * 1.45 + 0.12),
                            transform: `translate3d(${(-130 * e).toFixed(2)}px, 0, 0)`,
                        }
                    })
                    s.animations.push(
                        w1Ref.current.animate(frames, {
                            duration: 780,
                            easing: 'linear',
                            fill: 'both',
                        })
                    )
                }

                if (w2Ref.current) {
                    const frames = buildSampledKeyframes(780, (t) => {
                        const e = wordInCurve(t)
                        return {
                            opacity: Math.min(1, (1 - e) * 1.45 + 0.12),
                            transform: `translate3d(${(130 * e).toFixed(2)}px, 0, 0)`,
                        }
                    })
                    s.animations.push(
                        w2Ref.current.animate(frames, {
                            delay: 40,
                            duration: 780,
                            easing: 'linear',
                            fill: 'both',
                        })
                    )
                }
            }, 170)

            const finishId = setTimeout(() => {
                clearTimersAndAnims(false)
                s.bgIdx = nextIdx
                if (bgARef.current) {
                    Object.assign(bgARef.current.style, getAuraStyle(projects[nextIdx]))
                }
                if (bgBRef.current) {
                    bgBRef.current.style.opacity = '0'
                }
                setVisibleMask(projects.map((_, i) => i === nextIdx))
                s.isTransitioning = false
            }, 1020)

            s.animations = anims
            s.timers.push(swapId, finishId)
        },
        [clearTimersAndAnims]
    )

    // GSAP ScrollTrigger Pinning — silky smooth scroll without snap fighting Lenis
    useEffect(() => {
        const section = sectionRef.current
        if (!section) return

        let ctx
        const timeout = setTimeout(() => {
            ctx = gsap.context(() => {
                const st = ScrollTrigger.create({
                    trigger: section,
                    pin: true,
                    anticipatePin: 1,
                    start: 'top top',
                    end: () => '+=' + window.innerHeight * (projects.length - 1) * 0.85,
                    onEnter: () => triggerEntrance(),
                    onUpdate: (self) => {
                        // Divide scroll progress evenly with small hysteresis to avoid jitter
                        const raw = self.progress * (projects.length - 1)
                        const cur = stateRef.current.current
                        let target = cur
                        if (raw > cur + 0.56) {
                            target = Math.min(projects.length - 1, Math.round(raw))
                        } else if (raw < cur - 0.56) {
                            target = Math.max(0, Math.round(raw))
                        }
                        if (target !== cur) {
                            goToProject(target, target > cur ? 1 : -1)
                        }
                    },
                })
                scrollTriggerRef.current = st
            }, section)
        }, 400)

        return () => {
            clearTimeout(timeout)
            if (ctx) ctx.revert()
            scrollTriggerRef.current = null
            clearTimersAndAnims(false)
        }
    }, [triggerEntrance, goToProject, clearTimersAndAnims])

    const scrollToProject = useCallback(
        (index) => {
            const clamped = Math.min(projects.length - 1, Math.max(0, index))
            const st = scrollTriggerRef.current
            if (st) {
                const progress = clamped / (projects.length - 1)
                const scrollY = st.start + (st.end - st.start) * progress
                gsap.to(window, {
                    scrollTo: { y: scrollY, autoKill: false },
                    duration: 0.65,
                    ease: 'power2.inOut',
                })
            } else {
                const dir = clamped > stateRef.current.current ? 1 : -1
                goToProject(clamped, dir)
            }
        },
        [goToProject]
    )

    const infoProject = projects[infoIndex]
    const activeProject = projects[activeIndex]

    return (
        <section
            ref={sectionRef}
            aria-label="Featured Projects Showcase"
            className="relative h-screen min-h-[680px] bg-black overflow-hidden select-none flex items-center"
        >
            {/* ── Centered Atmospheric Aura Layers (Outer edge remains pure #000000 black) ── */}
            <div
                ref={bgARef}
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={getAuraStyle(projects[0])}
            />
            <div
                ref={bgBRef}
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{ opacity: 0 }}
            />

            {/* Subtle Noise Texture */}
            <div className="absolute inset-0 noise-texture opacity-[0.04] pointer-events-none z-[1]" />

            {/* ── Left Vertical Timeline Rail (Desktop) ── */}
            <div className="absolute left-4 xl:left-7 top-1/2 -translate-y-1/2 z-40 hidden lg:flex items-center gap-3">
                <div className="relative flex flex-col items-center" style={{ height: '280px' }}>
                    <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-px bg-white/[0.08]" />
                    <div
                        className="absolute left-1/2 -translate-x-1/2 top-0 w-px bg-gradient-to-b from-white/70 to-white/25 transition-all duration-700 ease-out"
                        style={{ height: `${(activeIndex / (projects.length - 1)) * 100}%` }}
                    />
                    <div className="relative h-full flex flex-col justify-between">
                        {projects.map((project, index) => (
                            <button
                                key={project.id}
                                type="button"
                                aria-label={`Scroll to ${project.name}`}
                                onClick={() => scrollToProject(index)}
                                className="relative cursor-pointer group flex items-center justify-center w-6 h-6"
                            >
                                {activeIndex === index && (
                                    <span className="absolute inset-0 rounded-full border border-white/40 scale-[1.7] animate-ping opacity-30" />
                                )}
                                <span
                                    className={`rounded-full transition-all duration-500 ${
                                        activeIndex === index
                                            ? 'w-2 h-2 bg-white shadow-[0_0_12px_4px_rgba(255,255,255,0.35)]'
                                            : 'w-1.5 h-1.5 bg-white/25 group-hover:bg-white/60 group-hover:scale-125'
                                    }`}
                                />
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex flex-col justify-between" style={{ height: '280px' }}>
                    {projects.map((project, index) => (
                        <button
                            key={project.id}
                            type="button"
                            onClick={() => scrollToProject(index)}
                            className="flex items-center h-6 cursor-pointer text-left"
                        >
                            <span
                                className={`text-[9px] font-semibold tracking-[0.2em] uppercase transition-all duration-400 ${
                                    activeIndex === index
                                        ? 'text-white/90 opacity-100 translate-x-0'
                                        : 'text-white/25 opacity-60 -translate-x-1 hover:opacity-80'
                                }`}
                            >
                                {String(index + 1).padStart(2, '0')}
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            {/* ── Main Content Grid (Full-Width Fluid Edge-to-Edge) ── */}
            <div className="relative z-10 w-full px-5 sm:px-8 lg:pl-20 lg:pr-10 xl:pl-24 xl:pr-14">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center">
                    {/* ═══ LEFT COLUMN: Portfolio-Matched Project Info ═══ */}
                    <div className="lg:col-span-6 order-2 lg:order-1">
                        {/* Counter + Scroll Hint */}
                        <div className="flex items-center justify-between gap-4 mb-4 sm:mb-5">
                            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08]">
                                <span
                                    className="w-2 h-2 rounded-full animate-pulse"
                                    style={{ backgroundColor: activeProject.dotColor }}
                                />
                                <span className="text-xs font-mono tracking-[0.2em] text-gray-300 uppercase">
                                    {String(activeIndex + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
                                </span>
                            </div>

                            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.25em] text-gray-500">
                                Scroll to explore
                                <svg className="w-3.5 h-3.5 animate-bounce" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                                </svg>
                            </span>
                        </div>

                        {/* Animated Info Block — Manrope UI typography from brief */}
                        <div
                            ref={infoRef}
                            style={{
                                fontFamily: "'Manrope', system-ui, sans-serif",
                                opacity: entered ? 1 : 0,
                            }}
                        >
                            {/* Colored Dash + Original Project Title */}
                            <div className="flex items-center gap-3.5 sm:gap-4 mb-3 sm:mb-4">
                                <div className={`w-9 sm:w-12 h-1 rounded-full bg-gradient-to-r ${infoProject.btnGradient} flex-shrink-0`} />
                                <h2 className="text-4xl sm:text-5xl lg:text-[48px] font-semibold tracking-[-0.02em] text-white leading-[1.12]">
                                    {infoProject.title}
                                </h2>
                            </div>

                            {/* Description */}
                            <p
                                className="text-sm sm:text-base lg:text-[17px] font-medium leading-[1.52] mb-4 sm:mb-5 max-w-2xl transition-colors duration-500"
                                style={{ color: infoProject.accentText }}
                            >
                                {infoProject.description}
                            </p>

                            {/* Features (all 3 preserved, clean minimal indicator) */}
                            <div className="space-y-2 sm:space-y-2.5 mb-5 sm:mb-6">
                                {infoProject.features.map((feat, i) => (
                                    <div key={i} className="flex items-start gap-2.5">
                                        <span
                                            className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
                                            style={{ backgroundColor: infoProject.dotColor }}
                                        />
                                        <span className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                                            {feat}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            {/* Tech Pills */}
                            <div className="flex flex-wrap gap-2 mb-6 sm:mb-7">
                                {infoProject.tech.map((t) => (
                                    <span
                                        key={t}
                                        className="px-3 sm:px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-white/[0.1] text-xs font-medium text-gray-300"
                                    >
                                        {t}
                                    </span>
                                ))}
                            </div>

                            {/* Action Buttons */}
                            <div className="flex flex-wrap items-center gap-3.5 sm:gap-4">
                                <a
                                    href={infoProject.links?.live || '#'}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`px-6 sm:px-7 py-2.5 sm:py-3 rounded-full bg-gradient-to-r ${infoProject.btnGradient} text-white text-sm sm:text-[15px] font-medium hover:scale-105 transition-transform duration-300 shadow-lg`}
                                >
                                    View Project
                                </a>
                                <a
                                    href={infoProject.links?.code || '#'}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-6 sm:px-7 py-2.5 sm:py-3 rounded-full border border-white/20 text-white text-sm sm:text-[15px] font-medium hover:bg-white/10 transition-all duration-300 flex items-center gap-2"
                                >
                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                        <path
                                            fillRule="evenodd"
                                            clipRule="evenodd"
                                            d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.17 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.604-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12c0-5.523-4.477-10-10-10z"
                                        />
                                    </svg>
                                    Source Code
                                </a>
                            </div>
                        </div>

                        {/* Mobile Pill Dots (< lg) */}
                        <div className="flex lg:hidden items-center gap-2 mt-4">
                            {projects.map((p, i) => (
                                <button
                                    key={p.id}
                                    type="button"
                                    aria-label={`Jump to ${p.name}`}
                                    onClick={() => scrollToProject(i)}
                                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                                        activeIndex === i ? 'w-7 bg-white' : 'w-2 bg-white/25'
                                    }`}
                                />
                            ))}
                        </div>
                    </div>

                    {/* ═══ RIGHT COLUMN: Portfolio-Matched Split-Word Layered Stage ═══ */}
                    <div
                        ref={stageRef}
                        className="lg:col-span-6 order-1 lg:order-2 relative h-[220px] sm:h-[320px] lg:h-[460px] xl:h-[510px] flex items-center justify-center pointer-events-none"
                    >
                        {/* Entrance Bloom Disc */}
                        <div
                            ref={bloomRef}
                            aria-hidden="true"
                            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[260px] sm:w-[400px] h-[260px] sm:h-[400px] rounded-full opacity-0 blur-[40px]"
                            style={{
                                background: `radial-gradient(circle, ${activeProject.glowPrimary} 0%, ${activeProject.glowSecondary} 50%, transparent 72%)`,
                            }}
                        />

                        {/* 1. WORD HALF TOP/LEFT (League Gothic 400 condensed) — z-10 (BEHIND mockups) */}
                        <div
                            ref={w1Ref}
                            aria-hidden="true"
                            style={{ opacity: entered ? 1 : 0 }}
                            className="absolute left-0 sm:left-2 lg:left-2 top-1 sm:top-4 lg:top-4 z-10 pointer-events-none select-none will-change-transform"
                        >
                            <span
                                className="inline-block uppercase text-white whitespace-nowrap origin-left"
                                style={{
                                    fontFamily: "'League Gothic', 'Arial Narrow', sans-serif",
                                    fontWeight: 400,
                                    fontSize: 'clamp(4.2rem, 12vw, 12.2rem)',
                                    lineHeight: 0.78,
                                    letterSpacing: '-0.02em',
                                    transform: 'scaleX(0.835)',
                                    textShadow: '0 10px 30px rgba(0, 0, 0, 0.45)',
                                }}
                            >
                                {infoProject.wordTop}
                            </span>
                        </div>

                        {/* 2. TWO INDEPENDENT MOCKUP LAYERS — z-20 (Small back-right, Big front-left) */}
                        <div className="relative w-full h-full z-20">
                            {projects.map((project, idx) => {
                                const isOn = visibleMask[idx]
                                return (
                                    <div key={project.id} className="absolute inset-0">
                                        {/* SMALL LAYER (Back-Right Mobile Preview, behind Big, partly behind Word Bottom) */}
                                        <div
                                            ref={(el) => {
                                                smallRefs.current[idx] = el
                                            }}
                                            aria-hidden={!isOn}
                                            style={{
                                                visibility: isOn ? 'visible' : 'hidden',
                                                opacity: idx === 0 && !entered ? 0 : 1,
                                                transform: 'translate3d(0,0,0) rotate(-8deg)',
                                                filter: 'drop-shadow(0 22px 28px rgba(0, 0, 0, 0.7))',
                                            }}
                                            className="absolute right-[3%] sm:right-[4%] top-[7%] sm:top-[10%] w-[26%] sm:w-[27%] max-w-[200px] aspect-[9/15] z-10 will-change-transform rounded-xl sm:rounded-2xl p-1 sm:p-1.5 bg-[#0a0a0c]/95 border border-white/15 overflow-hidden"
                                        >
                                            <div className="relative w-full h-full rounded-lg sm:rounded-xl overflow-hidden bg-[#050505]">
                                                <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-8 sm:w-10 h-1 rounded-full bg-white/25 z-10" />
                                                <img
                                                    src={project.phones[0]}
                                                    alt={`${project.name} mobile preview`}
                                                    className="w-full h-full object-cover object-top"
                                                />
                                            </div>
                                        </div>

                                        {/* BIG LAYER (Front-Left Desktop Window, in front of Word Top & Small, behind Word Bottom) */}
                                        <div
                                            ref={(el) => {
                                                bigRefs.current[idx] = el
                                            }}
                                            aria-hidden={!isOn}
                                            style={{
                                                visibility: isOn ? 'visible' : 'hidden',
                                                opacity: idx === 0 && !entered ? 0 : 1,
                                                transform: 'translate3d(0,0,0) rotate(-5.5deg)',
                                                filter: 'drop-shadow(0 28px 36px rgba(0, 0, 0, 0.75))',
                                            }}
                                            className="absolute left-[3%] sm:left-[5%] top-[20%] sm:top-[22%] w-[70%] sm:w-[71%] max-w-[530px] z-20 will-change-transform rounded-xl sm:rounded-2xl bg-[#0a0a0c]/95 border border-white/15 overflow-hidden"
                                        >
                                            {/* Minimal macOS Window Header */}
                                            <div className="flex items-center justify-between px-3 sm:px-3.5 py-1.5 sm:py-2 bg-white/[0.04] border-b border-white/10">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-rose-400/80" />
                                                    <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-amber-400/80" />
                                                    <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-emerald-400/80" />
                                                </div>
                                                <span className="text-[9px] sm:text-[10px] font-mono text-gray-400 truncate max-w-[140px] sm:max-w-[260px]">
                                                    {project.domain}
                                                </span>
                                                <div className={`w-6 sm:w-8 h-1 rounded-full bg-gradient-to-r ${project.btnGradient}`} />
                                            </div>

                                            {/* Screenshot */}
                                            <div className="aspect-[16/10] w-full bg-[#050505] overflow-hidden">
                                                <img
                                                    src={project.desktop}
                                                    alt={`${project.name} desktop preview`}
                                                    className="w-full h-full object-cover object-top"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>

                        {/* 3. WORD HALF BOTTOM/RIGHT (League Gothic 400 condensed) — z-30 (IN FRONT OF mockups!) */}
                        <div
                            ref={w2Ref}
                            aria-hidden="true"
                            style={{ opacity: entered ? 1 : 0 }}
                            className="absolute right-0 sm:right-2 lg:right-0 bottom-0 sm:bottom-2 lg:bottom-4 z-30 pointer-events-none select-none will-change-transform text-right"
                        >
                            <span
                                className="inline-block uppercase text-white whitespace-nowrap origin-right"
                                style={{
                                    fontFamily: "'League Gothic', 'Arial Narrow', sans-serif",
                                    fontWeight: 400,
                                    fontSize: 'clamp(4.6rem, 13.2vw, 13.5rem)',
                                    lineHeight: 0.78,
                                    letterSpacing: '-0.02em',
                                    transform: 'scaleX(0.835)',
                                    textShadow: '0 14px 36px rgba(0, 0, 0, 0.65)',
                                }}
                            >
                                {infoProject.wordBottom}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}
