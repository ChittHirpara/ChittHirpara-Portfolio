import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import HeroSceneCanvas from './HeroSceneCanvas'

// ─── KIMI Damped Spring Solver (1ms substeps, mass 1) ───────────────
function createSpring({ from = 0, to = 1, tension = 90, friction = 26, precision = 0.001 }) {
    return {
        value: from,
        velocity: 0,
        target: to,
        tension,
        friction,
        precision,
        done: false,
    }
}

function stepSpring(s, dtMs) {
    if (s.done) return s.value
    const clamped = Math.min(dtMs, 64)
    const steps = Math.max(1, Math.ceil(clamped))
    const h = clamped / 1000 / steps

    for (let i = 0; i < steps; i++) {
        const force = -s.tension * (s.value - s.target)
        const damping = -s.friction * s.velocity
        s.velocity += (force + damping) * h
        s.value += s.velocity * h
    }

    if (Math.abs(s.velocity) < s.precision && Math.abs(s.target - s.value) < s.precision) {
        s.value = s.target
        s.velocity = 0
        s.done = true
    }
    return s.value
}

// KIMI 4-corner 10x10 SVG bracket path (M0 0.5H10V10.5)
function BracketCorners() {
    const corners = [
        'top-0 right-0',
        'top-0 left-0 -scale-x-100',
        'bottom-0 left-0 -scale-100',
        'bottom-0 right-0 -scale-y-100',
    ]
    return (
        <>
            {corners.map((cls, i) => (
                <svg
                    key={i}
                    viewBox="0 0 10.5 10.5"
                    className={`absolute w-[0.625rem] h-[0.625rem] text-[#090a0b] pointer-events-none ${cls}`}
                    fill="none"
                    aria-hidden="true"
                >
                    <path d="M0 0.5H10V10.5" stroke="currentColor" strokeWidth="1" />
                </svg>
            ))}
        </>
    )
}

export default function HeroSection() {
    const [sceneReady, setSceneReady] = useState(false)
    const idRef = useRef(null)
    const nameWordRefs = useRef([])
    const metaRowRefs = useRef([])
    const panelsRef = useRef(null)
    const actionsRef = useRef(null)

    useEffect(() => {
        if (!sceneReady) return
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

        const targets = []
        const register = (el, delay, tension, friction, yValue, unit = 'rem') => {
            if (!el) return
            if (reduced) {
                el.style.opacity = '1'
                el.style.transform = 'translate3d(0, 0, 0)'
                el.style.willChange = 'auto'
                return
            }
            el.style.opacity = '0'
            el.style.transform = `translate3d(0, ${yValue}${unit}, 0)`
            targets.push({
                el,
                delay,
                yValue,
                unit,
                spring: createSpring({ from: 0, to: 1, tension, friction }),
            })
        }

        // Exact KIMI Hero handover timings (+180ms identity, +620ms panels, +920ms actions)
        register(idRef.current, 180, 90, 26, 0, 'rem')
        nameWordRefs.current.forEach((el, i) => register(el, 180 + i * 110, 90, 26, 0.35, 'em'))
        metaRowRefs.current.forEach((el, i) => register(el, 180 + 260 + i * 130, 90, 26, 0.75, 'rem'))
        register(panelsRef.current, 620, 90, 26, 1.25, 'rem')
        register(actionsRef.current, 920, 90, 26, 1.0, 'rem')

        if (reduced || targets.length === 0) return

        let start = null
        let prev = null
        let rafId = null

        const tick = (now) => {
            if (start === null) {
                start = now
                prev = now
            }
            const elapsed = now - start
            const dt = now - prev
            prev = now

            let allDone = true
            for (const item of targets) {
                if (item.spring.done) continue
                allDone = false
                if (elapsed < item.delay) continue
                const v = stepSpring(item.spring, dt)
                const y = (1 - v) * item.yValue
                item.el.style.opacity = `${Math.min(1, Math.max(0, v))}`
                item.el.style.transform = `translate3d(0, ${y.toFixed(4)}${item.unit}, 0)`
                if (item.spring.done) {
                    item.el.style.willChange = 'auto'
                }
            }

            if (!allDone) {
                rafId = requestAnimationFrame(tick)
            }
        }

        rafId = requestAnimationFrame(tick)
        return () => {
            if (rafId) cancelAnimationFrame(rafId)
        }
    }, [sceneReady])

    return (
        <section
            data-hero
            className="relative isolate min-h-screen overflow-hidden bg-[#f7fafb] text-[#090a0b] select-none"
            style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif" }}
        >
            {/* Full-bleed KIMI WebGL Scene: Rolling contours + Chitt portrait + 3D helmet burn & liquid cursor reveal */}
            <HeroSceneCanvas onReady={() => setSceneReady(true)} />

            {/* Mobile/Tablet Copy Ramp below portrait */}
            <div
                aria-hidden="true"
                className="xl:hidden absolute inset-x-0 bottom-0 h-[26%] pointer-events-none z-10"
                style={{
                    backgroundImage: `linear-gradient(to bottom,
                        rgba(247,250,251,0) 0%,
                        rgba(247,250,251,0.08) 26%,
                        rgba(247,250,251,0.28) 46%,
                        rgba(247,250,251,0.58) 64%,
                        rgba(247,250,251,0.82) 80%,
                        rgba(247,250,251,0.95) 91%,
                        #f7fafb 100%)`,
                }}
            />

            {/* Content Column — KIMI overlay layout with clearance for floating Navbar */}
            <div className="relative z-20 min-h-screen flex flex-col justify-between px-6 sm:px-8 pt-28 sm:pt-32 pb-6 sm:pb-8 max-w-[1600px] mx-auto pointer-events-none">
                {/* Middle Row: Left Identity + Right Bracket Panels */}
                <div className="flex-1 flex flex-col md:flex-row md:items-center md:justify-between gap-8 my-auto py-4">
                    {/* ═══ LEFT RAIL: Driver/Developer Identity ═══ */}
                    <div className="relative max-w-[26.0625rem] mt-auto md:mt-0">
                        {/* ID beside first name on xl, eyebrow above on smaller screens */}
                        <p
                            ref={idRef}
                            className="text-sm sm:text-base uppercase leading-[0.9] text-[#090a0b]/35 mb-3 xl:mb-0 xl:absolute xl:left-[18rem] xl:top-[0.4rem] tracking-wide font-medium"
                        >
                            DEV_001
                        </p>

                        {/* Giant Condensed Oswald Name */}
                        <h1
                            aria-label="Chitt Hirpara"
                            className="uppercase font-bold text-[#090a0b] leading-[0.95] flex flex-wrap justify-start text-left max-w-[6em]"
                            style={{
                                fontFamily: "'Oswald', Impact, sans-serif",
                                fontSize: 'clamp(3.6rem, 6.7vw, 6rem)',
                            }}
                        >
                            <span className="sr-only">Chitt Hirpara</span>
                            {['CHITT', 'HIRPARA'].map((word, i) => (
                                <span
                                    key={word}
                                    aria-hidden="true"
                                    ref={(el) => {
                                        nameWordRefs.current[i] = el
                                    }}
                                    className="inline-block mr-[0.22em] will-change-transform"
                                >
                                    {word}
                                </span>
                            ))}
                        </h1>

                        {/* Meta Rows */}
                        <ul className="mt-6 sm:mt-10 xl:mt-20 flex flex-col gap-3 sm:gap-4 text-sm sm:text-base xl:text-lg uppercase leading-[0.9] text-[#090a0b]">
                            <li
                                ref={(el) => {
                                    metaRowRefs.current[0] = el
                                }}
                                className="flex items-center gap-2.5 will-change-transform"
                            >
                                {/* India Flag 18x12 */}
                                <svg width="18" height="12" viewBox="0 0 18 12" className="w-[1.125rem] h-[0.75rem] flex-shrink-0 rounded-[1px] overflow-hidden border border-[#090a0b]/10" aria-label="India">
                                    <rect width="18" height="4" y="0" fill="#FF9933" />
                                    <rect width="18" height="4" y="4" fill="#FFFFFF" />
                                    <rect width="18" height="4" y="8" fill="#138808" />
                                    <circle cx="9" cy="6" r="1.4" fill="none" stroke="#000080" strokeWidth="0.6" />
                                </svg>
                                <span>AHMEDABAD, INDIA</span>
                            </li>
                            <li
                                ref={(el) => {
                                    metaRowRefs.current[1] = el
                                }}
                                className="flex items-center gap-2.5 will-change-transform"
                            >
                                {/* Rookie / Spark Icon 16x16 */}
                                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="w-4 h-4 flex-shrink-0 text-[#090a0b]" aria-hidden="true">
                                    <path d="M8 1L9.8 6.2L15 8L9.8 9.8L8 15L6.2 9.8L1 8L6.2 6.2L8 1Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
                                </svg>
                                <span>LEAD ENGINEER_2026</span>
                            </li>
                            <li
                                ref={(el) => {
                                    metaRowRefs.current[2] = el
                                }}
                                className="flex items-center gap-2.5 will-change-transform"
                            >
                                {/* Emblem 14x14 */}
                                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="w-[0.875rem] h-[0.875rem] flex-shrink-0 text-[#090a0b]" aria-hidden="true">
                                    <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.2" />
                                    <path d="M7 1.5L7 7L11.5 9.8M7 7L2.5 9.8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                                </svg>
                                <span>NOERAX • FULL STACK &amp; AI</span>
                            </li>
                        </ul>
                    </div>

                    {/* ═══ RIGHT RAIL: Two Bracket-Cornered Panels ═══ */}
                    <div
                        ref={panelsRef}
                        data-hero-panels
                        className="hidden sm:flex flex-row md:flex-col gap-6 sm:gap-8 w-full md:w-[13.625rem] will-change-transform"
                    >
                        {/* Panel 1 — Current Focus */}
                        <div className="relative p-4 sm:px-[1.375rem] sm:py-4 flex-1 md:flex-none">
                            <BracketCorners />
                            <p className="text-xs font-medium uppercase leading-[0.9] tracking-[-0.02em] text-[#02d2e3]">
                                ROLE &amp; FOCUS
                            </p>
                            <dl className="mt-4 space-y-1.5 text-sm uppercase leading-[1.05] text-[#090a0b]">
                                <dt className="font-bold">FULL STACK &amp;</dt>
                                <dd className="font-bold">AI/ML ENGINEER</dd>
                                <dd className="text-[#090a0b]/75">NEXT.JS • REACT • NODE</dd>
                            </dl>

                            {/* Minimal Node Topology Graphic */}
                            <div className="mt-5 flex md:justify-end">
                                <svg
                                    viewBox="0 0 120 76"
                                    className="w-[4.875rem] h-[3.125rem] text-[#090a0b]"
                                    fill="none"
                                    aria-hidden="true"
                                >
                                    <path
                                        d="M12 52L36 22L64 42L90 16L108 32"
                                        stroke="currentColor"
                                        strokeWidth="2.2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                    <path
                                        d="M36 22L48 60L84 56L90 16"
                                        stroke="currentColor"
                                        strokeOpacity="0.35"
                                        strokeWidth="1.4"
                                        strokeDasharray="3 3"
                                    />
                                    <circle cx="90" cy="16" r="4" fill="#02d2e3" />
                                    <circle cx="36" cy="22" r="2.8" fill="currentColor" />
                                    <circle cx="64" cy="42" r="2.8" fill="currentColor" />
                                </svg>
                            </div>
                        </div>

                        {/* Panel 2 — F1 Circuit Map & Telemetry Status */}
                        <div className="relative p-4 sm:px-[1.375rem] sm:py-4 flex-1 md:flex-none">
                            <BracketCorners />
                            <div className="flex items-center justify-between gap-2">
                                <p className="text-xs font-medium uppercase leading-[0.9] tracking-[-0.02em] text-[#02d2e3]">
                                    CIRCUIT // SPA
                                </p>
                                <span className="text-[10px] font-medium uppercase tracking-wider text-[#090a0b]/50">
                                    7.004 KM
                                </span>
                            </div>

                            {/* Real F1 Spa-Francorchamps Circuit Trace SVG */}
                            <div className="mt-3 flex items-center justify-center">
                                <svg
                                    viewBox="490 140 1440 1070"
                                    className="w-full h-[5.25rem] text-[#090a0b] overflow-visible"
                                    fill="none"
                                    aria-label="F1 Spa-Francorchamps circuit map"
                                >
                                    {/* Subtle reference grid cross */}
                                    <line x1="1278" y1="180" x2="1278" y2="1160" stroke="#090a0b" strokeOpacity="0.12" strokeWidth="8" strokeDasharray="24 18" />
                                    <line x1="530" y1="698" x2="1890" y2="698" stroke="#090a0b" strokeOpacity="0.12" strokeWidth="8" strokeDasharray="24 18" />

                                    {/* Base Full Lap Outline */}
                                    <path
                                        d="M813.87 936.41L803.19 936.95L794.47 942.82L576.98 1105.84L561.86 1106.02L553.67 1093.21L563.46 1063.13L641.23 905.8L680.74 855.61L755.85 779.8L801.76 714.66L827.57 687.79L841.09 679.42L896.62 660.91L919.94 648.1L958.56 619.62L1031.17 556.8L1075.48 527.26L1197.39 474.22L1296.52 411.93L1710.49 202.81L1720.63 199.97L1736.12 202.64L1745.73 215.27L1747.51 230.93L1738.07 249.8L1703.9 275.25L1689.66 291.09L1683.97 311.38L1687.71 326.86L1702.12 342.34L1741.63 358.18L1754.62 367.08L1774.73 415.67L1837.38 464.43L1874.58 535.09L1875.29 545.59L1868.53 560L1856.96 570.86L1847.17 574.95L1825.99 574.24L1812.29 566.05L1801.61 554.31L1775.45 520.85L1754.98 503.59L1730.6 493.44L1699.27 491.66L1613.85 520.32L1445.49 568.55L1428.94 581.89L1417.55 599.87L1404.73 656.46L1406.51 677.64L1413.81 697.58L1423.6 710.03L1440.86 722.67L1484.64 741.89L1621.32 786.38L1664.75 806.67L1684.86 823.94L1694.47 848.32L1694.11 864.34L1682.37 910.43L1683.08 926.27L1690.02 940.68L1709.42 958.48L1776.87 990.87L1804.1 1007.6L1819.94 1021.66L1829.02 1040.88L1829.19 1051.38L1822.25 1065.62L1782.92 1122.75L1762.81 1147.49L1748.75 1155.14L1711.91 1157.63L1680.94 1150.51L1620.97 1129.33L1579.14 1106.02L1549.78 1082.88L1523.44 1056.54L1403.66 906.69L1375.19 882.49L1343.51 862.91L1288.34 843.69L1246.51 837.82L1194.37 846.36L1067.47 901.53L991.48 925.38L914.24 943.89L903.74 943.53L890.39 934.99L883.81 904.2L876.69 896.37L866.37 894.59L838.07 910.61L813.87 936.41Z"
                                        stroke="currentColor"
                                        strokeWidth="22"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />

                                    {/* Cyan Sector 1 Highlight Trace */}
                                    <path
                                        d="M813.87 936.41L794.47 942.82L576.98 1105.84L561.86 1106.02L553.67 1093.21L563.46 1063.13L641.23 905.8L680.74 855.61L755.85 779.8L801.76 714.66L841.09 679.42L919.94 648.1L1031.17 556.8L1197.39 474.22L1296.52 411.93L1710.49 202.81"
                                        stroke="#02d2e3"
                                        strokeWidth="26"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />

                                    {/* Sector / Turn Apex Markers */}
                                    <circle cx="568" cy="1098" r="24" fill="#02d2e3" />
                                    <circle cx="1728" cy="212" r="24" fill="#02d2e3" />
                                    <circle cx="1862" cy="545" r="20" fill="#090a0b" />
                                    <circle cx="1730" cy="1152" r="20" fill="#090a0b" />
                                </svg>
                            </div>

                            <div className="mt-3 flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-wider text-[#090a0b]/80">
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="relative flex h-2 w-2">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#02d2e3] opacity-75" />
                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-[#02d2e3]" />
                                    </span>
                                    <span>OPEN TO COLLAB</span>
                                </span>
                                <span className="text-[#090a0b]/45">SEC 01</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ═══ BOTTOM ACTIONS ROW (Foot) ═══ */}
                <div
                    ref={actionsRef}
                    className="flex items-end justify-between gap-4 sm:gap-8 pt-4 pointer-events-auto will-change-transform"
                >
                    {/* Left: Explore Work */}
                    <Link
                        to="/experience"
                        className="inline-flex items-center gap-3 group w-fit"
                    >
                        <span className="w-8 h-8 rounded-full border border-[#090a0b]/25 group-hover:border-[#02d2e3] group-hover:bg-[#02d2e3]/10 flex items-center justify-center transition-all duration-200">
                            <svg className="w-3 h-3 text-[#090a0b] group-hover:text-[#02d2e3] transition-colors duration-200" fill="currentColor" viewBox="0 0 12 12">
                                <path d="M3 2l7 4-7 4V2z" />
                            </svg>
                        </span>
                        <span className="flex flex-col gap-1 text-xs sm:text-sm uppercase leading-[0.9]">
                            <span className="font-medium text-[#090a0b] group-hover:text-[#02d2e3] transition-colors duration-[150ms]">
                                EXPLORE WORK
                            </span>
                            <span className="text-[#090a0b]/40">05 VENTURES</span>
                        </span>
                    </Link>

                    {/* Right: Socials */}
                    <div className="hidden sm:flex items-center justify-end gap-8 xl:gap-12 text-xs sm:text-sm uppercase leading-[0.9] font-medium">
                        <a
                            href="https://github.com/ChittHirpara"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#090a0b] hover:text-[#02d2e3] transition-colors duration-[150ms]"
                        >
                            GITHUB
                        </a>
                        <a
                            href="https://www.linkedin.com/in/chitt-hirpara-930b80384/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#090a0b] hover:text-[#02d2e3] transition-colors duration-[150ms]"
                        >
                            LINKEDIN
                        </a>
                        <a
                            href="https://leetcode.com/u/ChittHirpara/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#090a0b] hover:text-[#02d2e3] transition-colors duration-[150ms]"
                        >
                            LEETCODE
                        </a>
                    </div>
                </div>
            </div>
        </section>
    )
}
