import { memo, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin)

const EXPERIENCE_BADGES = [
    {
        id: 'wescaleo',
        index: '01',
        name: 'WeScaleo',
        role: 'Full Stack Developer',
        employmentType: 'Part-time',
        period: 'Oct 2026 – Present',
        duration: '3 mos',
        isPresent: true,
        location: 'Ahmedabad, India · Remote',
        eyebrow: '01 / 03 · CURRENT ROLE',
        team: 'Oct 2026 – Present · Remote',
        tone: 1,
        accentColor: '#34d399',
        glowColor: 'rgba(16, 185, 129, 0.2)',
        drop: 4,
        image: '/images/chitt-1.jpg',
        workedOn: [
            'Built full-stack web features, responsive client UI, and scalable Node.js backend services across active product builds.',
            'Structured relational PostgreSQL data models and type-safe API endpoints for remote production releases.',
        ],
        learned: [
            'End-to-end TypeScript API design and maintaining clean contracts between frontend and database layers.',
            'Shipping fast, maintainable increments cleanly inside distributed remote product sprints.',
        ],
        bio: 'Architecting full-stack web applications, APIs, and responsive product UI across active remote production builds.',
        tags: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'Full-Stack Architecture'],
        links: [
            { label: 'GitHub', href: 'https://github.com/ChittHirpara' },
            { label: 'Book a Call', href: '/book' },
        ],
    },
    {
        id: 'noerax',
        index: '02',
        name: 'NoeraX',
        role: 'Lead Software Engineer',
        employmentType: 'Part-time',
        period: 'Jul 2026 – Present',
        duration: '6 mos',
        isPresent: true,
        location: 'Ahmedabad, India · Remote',
        eyebrow: '02 / 03 · PRESENT LEADERSHIP',
        team: 'Jul 2026 – Present · Remote',
        tone: 2,
        accentColor: '#818cf8',
        glowColor: 'rgba(99, 102, 241, 0.22)',
        drop: 16,
        image: '/images/chitt-2.png',
        workedOn: [
            'Spearheaded Next.js & full-stack product architecture, system design, and cloud deployment pipelines.',
            'Directed engineering teams, technical planning, and modern AI feature integrations from prototype to launch.',
        ],
        learned: [
            'Leading engineering teams through architecture decisions, code reviews, and clear delivery ownership.',
            'Balancing UX polish, performance budgets, and scalable backend architecture under real product timelines.',
        ],
        bio: 'Leading development teams and owning full-stack architecture, code quality, and end-to-end engineering delivery.',
        tags: ['Leading Development Teams', 'Technology Leadership', 'Next.js', 'System Design'],
        links: [
            { label: 'LinkedIn', href: 'https://www.linkedin.com/in/chitt-hirpara-930b80384/' },
            { label: 'Labs', href: '/labs' },
        ],
    },
    {
        id: 'revoot',
        index: '03',
        name: 'RevOOT',
        role: 'Software Development Engineer',
        employmentType: 'Part-time',
        period: 'Jul 2026',
        duration: '1 mo',
        isPresent: false,
        location: 'Mumbai, India · Remote',
        eyebrow: '03 / 03 · PREVIOUS INTERNSHIP',
        team: 'Jul 2026 · Mumbai Remote',
        tone: 3,
        accentColor: '#38bdf8',
        glowColor: 'rgba(56, 189, 248, 0.2)',
        drop: 2,
        image: '/images/chitt-3.png',
        workedOn: [
            'Engineered core production application features using Next.js, Node.js, and Express APIs.',
            'Integrated Supabase auth/database workflows and end-to-end Razorpay payment checkout & verification.',
        ],
        learned: [
            'Production payment gateway handling, API error recovery, and improving platform scalability.',
            'Collaborating across full-stack web features cleanly within fast-paced startup delivery cycles.',
        ],
        bio: 'Engineered production full-stack features integrating Next.js, Node.js, Express, Supabase, and Razorpay.',
        tags: ['Next.js', 'Node.js & Express', 'Supabase', 'Razorpay'],
        links: [
            { label: 'Showcase', href: '#venture-showcase' },
            { label: 'GitHub', href: 'https://github.com/ChittHirpara' },
        ],
    },
]

const RATIO = 96 / 62
const MAX_W = 172
const EM = 11.2
const CAROUSEL_PITCH = 1.24
const GAP = 0.06
const PERSPECTIVE = 900
const MAX_STRETCH = 210
const SCROLL_STRETCH = 165
const SWING_K = 28
const SWING_DAMP = 2.2
const LAG = 0.12
const REEL_K = 210
const REEL_ZETA = 0.56
const REST_Y = [8, -9, 7]
const REST_Z = [-1.5, 1.1, -1.7]
const DROPS = [4, 14, 2]

const smoothstep = (edge0, edge1, x) => {
    const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)))
    return t * t * (3 - 2 * t)
}

function getStretchRatios(p) {
    // 0.00-0.06: all 3 centered at rest
    // 0.08-0.46: badge 0 stretches down & retracts
    // 0.38-0.76: badge 1 stretches down & retracts
    // 0.68-1.00: badge 2 stretches down & holds
    const r0 = p < 0.36 ? smoothstep(0.08, 0.22, p) : 1 - smoothstep(0.36, 0.48, p)
    const r1 = p < 0.66 ? smoothstep(0.38, 0.52, p) : 1 - smoothstep(0.66, 0.78, p)
    const r2 = smoothstep(0.68, 0.82, p)
    return [r0, r1, r2]
}

const TONE_HEX = ['#34d399', '#818cf8', '#38bdf8', '#ff7a2f', '#f472b6']

const DEFAULT_LABELS = {
    flip: 'Click pass to flip · Pull down to stretch cord · Scroll to explore roles',
    back: 'Click again or press Esc to flip front',
    show: 'Show pass',
}

const METAL = 'linear-gradient(to right, #52525b, #e4e4e7 38%, #71717a 70%, #3f3f46)'
const PLASTIC = 'linear-gradient(180deg, #52525b, #18181b)'

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value))
}

function hash(text) {
    let h = 2166136261
    for (let i = 0; i < text.length; i++) {
        h ^= text.charCodeAt(i)
        h = Math.imul(h, 16777619)
    }
    return h >>> 0
}

function random(seed) {
    let a = seed || 1
    return () => {
        a = (a + 0x6d2b79f5) | 0
        let t = Math.imul(a ^ (a >>> 15), 1 | a)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

function qrPath(seed) {
    const size = 21
    const next = random(seed)
    const corners = [
        [0, 0],
        [size - 7, 0],
        [0, size - 7],
    ]
    let d = ''
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const corner = corners.find(([cx = 0, cy = 0]) => x >= cx && x < cx + 7 && y >= cy && y < cy + 7)
            const quiet = (x < 8 && y < 8) || (x >= size - 8 && y < 8) || (x < 8 && y >= size - 8)
            let on
            if (corner) on = Math.max(Math.abs(x - (corner[0] ?? 0) - 3), Math.abs(y - (corner[1] ?? 0) - 3)) !== 2
            else if (quiet) on = false
            else if (x === 6 || y === 6) on = (x + y) % 2 === 0
            else on = next() > 0.52
            if (on) d += `M${x} ${y}h1v1h-1z`
        }
    }
    return d
}

function barcode(seed) {
    const next = random(seed ^ 0x9e3779b9)
    let x = 0
    let d = ''
    while (x < 92) {
        const w = 1 + Math.floor(next() * 3)
        d += `M${x} 0h${w}v20h-${w}z`
        x += w + 1 + Math.floor(next() * 2.2)
    }
    return { d, width: x }
}

function soft(distance, max) {
    const knee = max * 0.75
    if (distance <= knee) return distance
    return knee + (max - knee) * (1 - Math.exp(-(distance - knee) / (max - knee)))
}

function geometry(W, items, isDesktop = true, vh = 900) {
    const u = W / 128
    const H = W * RATIO
    const railR = Math.max(3.5, 4.4 * u)
    const railY = 10 + railR
    const ring = 9 * u
    const pivotY = railY + ring * 0.8
    const strapW = Math.max(9, 11 * u)
    const crimp = 6 * u
    const reel = 21 * u
    const cordRest = 12 * u
    const clipH = 13 * u
    const clipW = 30 * u
    const base = 22 * u
    const straps = items.map((item, i) => base + Math.max(0, item.drop ?? DROPS[i % DROPS.length] ?? 0) * u)
    const reelTops = straps.map((len) => pivotY + len + crimp * 0.6)
    const clipTops = reelTops.map((top) => top + reel * 0.82 + cordRest)
    const cardTops = clipTops.map((top) => top + clipH * 0.62)
    const pendulum = cardTops.map((top) => top + H / 2 - pivotY)
    const restLength = pivotY + base + crimp * 0.6 + reel * 0.82 + cordRest + clipH * 0.62 + H / 2 - pivotY
    const bottom = Math.max(0, ...cardTops.map((top) => top + H))
    const maxStretch = Math.round(MAX_STRETCH * Math.min(1.12, u))
    const rawScrollStretch = Math.round(SCROLL_STRETCH * Math.min(1.12, u))
    const scrollStretch = isDesktop
        ? clamp(Math.round(vh * 0.215), 104, rawScrollStretch)
        : Math.round(48 * Math.min(1.05, u))
    return {
        W,
        H,
        u,
        railR,
        railY,
        ring,
        pivotY,
        strapW,
        crimp,
        reel,
        cordRest,
        clipH,
        clipW,
        straps,
        reelTops,
        clipTops,
        cardTops,
        pendulum,
        swingK: pendulum.map((len) => (SWING_K * restLength) / len),
        couple: pendulum.map((len) => (0.25 * 57.3) / len),
        maxStretch,
        scrollStretch,
        height: Math.ceil(bottom + (isDesktop ? scrollStretch + 16 : 56)),
    }
}

function layoutTargets(width, W, carousel, splitMix, center, count) {
    if (!carousel) {
        const railCenterX = width * (0.5 - 0.25 * splitMix)
        const maxLeftPitch = (width * 0.46 - W) / Math.max(1, count - 1)
        const centeredPitch = clamp((width - 80 - W) / Math.max(1, count - 1), W * 1.24, W * 1.65)
        const splitPitch = clamp(maxLeftPitch, W * 1.09, W * 1.28)
        const pitch = centeredPitch + (splitPitch - centeredPitch) * splitMix
        const start = railCenterX - (pitch * (count - 1)) / 2
        return { xs: Array.from({ length: count }, (_, i) => start + i * pitch), total: 0 }
    }
    const pitch = W * CAROUSEL_PITCH
    const total = pitch * count
    const cyclic = count > 2 && total >= width + W * 2
    const c = center ?? 0
    const xs = Array.from({ length: count }, (_, i) => {
        let k = i - c
        if (cyclic) {
            k = ((k % count) + count) % count
            if (k >= count / 2) k -= count
        }
        return width / 2 + k * pitch
    })
    return { xs, total: cyclic ? total : 0 }
}

function emptySim() {
    return {
        x: [],
        vx: [],
        px: [],
        tx: [],
        sw: [],
        vsw: [],
        beta: [],
        ry: [],
        vry: [],
        tr: [],
        rz: [],
        vrz: [],
        tz: [],
        lift: [],
        vlift: [],
        tl: [],
        pop: [],
        vpop: [],
        tp: [],
        st: [],
        vst: [],
        stTarget: [],
        drag: -1,
        grab: 0,
        pull: -1,
        free: 0,
        last: 0,
        raf: 0,
        carousel: null,
    }
}

function spring(value, velocity, target, i, k, zeta, h) {
    const v = velocity[i] ?? 0
    const x = value[i] ?? 0
    const next = v + (-k * (x - target) - 2 * zeta * Math.sqrt(k) * v) * h
    velocity[i] = next
    value[i] = x + next * h
}

function badgeWidth(s, W, i) {
    return W * (1 + 0.08 * (s.pop[i] ?? 0))
}

function minGap(s, W, a, b) {
    return (badgeWidth(s, W, a) + badgeWidth(s, W, b)) / 2 + W * GAP
}

function stops(s, W, width, count) {
    return [W * 0.18 + badgeWidth(s, W, 0) / 2, width - W * 0.18 - badgeWidth(s, W, count - 1) / 2]
}

function cardEdge(s, g, i, side) {
    const theta = ((s.sw[i] ?? 0) * Math.PI) / 180
    const psi = (((s.beta[i] ?? 0) + (s.rz[i] ?? 0)) * Math.PI) / 180
    const scale = 1 + 0.08 * (s.pop[i] ?? 0)
    const clipDepth = (g.clipTops[i] ?? 0) + (s.st[i] ?? 0) - 4 * (s.lift[i] ?? 0) - g.pivotY
    const offset = (g.cardTops[i] ?? 0) - (g.clipTops[i] ?? 0)
    const cx = (s.x[i] ?? 0) - clipDepth * Math.sin(theta)
    const half = (g.W / 2) * scale * Math.cos(psi) * side
    return [
        cx + half - offset * scale * Math.sin(psi),
        cx + half - (offset + g.H) * scale * Math.sin(psi),
        clipDepth + offset * scale,
        clipDepth + (offset + g.H) * scale,
    ]
}

function LinkIcon({ label }) {
    if (/mail|@/i.test(label)) {
        return (
            <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="size-[1.05em] shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
            >
                <rect x="2" y="3.5" width="12" height="9" rx="1.6" />
                <path d="M2.6 4.6 8 8.9l5.4-4.3" />
            </svg>
        )
    }
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="size-[1.05em] shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M5 11 11 5M6.2 5H11v4.8" />
        </svg>
    )
}

const LINK_ROW =
    'inline-flex items-center gap-[0.3em] rounded-[0.4em] px-[0.32em] py-[0.14em] text-[0.68em] font-medium leading-tight'

function Band({ toneColor, tall }) {
    return (
        <span
            aria-hidden="true"
            className={`absolute inset-x-0 top-0 block ${tall ? 'h-[4.3em]' : 'h-[2.15em]'}`}
            style={{
                color: toneColor,
                background:
                    'repeating-linear-gradient(135deg, transparent 0 0.45em, rgba(255,255,255,0.12) 0.45em 0.56em), linear-gradient(180deg, color-mix(in oklab, currentColor 80%, white), currentColor 72%, color-mix(in oklab, currentColor 80%, black))',
            }}
        >
            <span className="absolute inset-x-0 bottom-0 h-px bg-black/30" />
        </span>
    )
}

function Hole() {
    return (
        <span
            aria-hidden="true"
            className="absolute left-1/2 top-[0.72em] block h-[0.56em] w-[2.7em] -translate-x-1/2 rounded-full bg-black"
            style={{
                boxShadow: 'inset 0 0.09em 0.2em rgba(0,0,0,0.75), 0 0.05em 0 rgba(255,255,255,0.28)',
            }}
        />
    )
}

function Finish() {
    return (
        <>
            <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 -left-1/2 block w-[200%] opacity-40"
                style={{
                    background:
                        'linear-gradient(100deg, transparent 40%, rgba(255,255,255,0.28) 48%, rgba(255,255,255,0.08) 52%, transparent 58%)',
                    transform: 'translateX(var(--gx, 0%))',
                }}
            />
            <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 block bg-black"
                style={{ opacity: 'var(--shade, 0)' }}
            />
        </>
    )
}

function Silhouette() {
    return (
        <svg aria-hidden="true" viewBox="0 0 40 40" className="size-full text-gray-500/60">
            <circle cx="20" cy="15" r="7" fill="currentColor" />
            <path d="M6 38c1.5-8 7-12 14-12s12.5 4 14 12z" fill="currentColor" />
        </svg>
    )
}

const BadgeFaces = memo(function BadgeFaces({ item, toneColor }) {
    const seed = useMemo(() => hash(`${item.id}:${item.name}`), [item.id, item.name])
    const qr = useMemo(() => qrPath(seed), [seed])
    const bars = useMemo(() => barcode(seed), [seed])
    const digits = String(seed % 1000000000).padStart(9, '0')
    const [failed, setFailed] = useState(false)
    const tags = (item.tags ?? []).slice(0, 3)
    const links = (item.links ?? []).slice(0, 3)

    return (
        <>
            <span
                data-face="front"
                className="absolute inset-0 flex flex-col items-center overflow-hidden rounded-[0.85em] border border-white/15 bg-[#12141a] px-[0.8em] pb-[0.7em] text-white [backface-visibility:hidden]"
                style={{ transform: 'translateZ(1px)' }}
            >
                <Band toneColor={toneColor} tall />
                <Hole />
                <span
                    className="relative mt-[2.05em] block size-[5.3em] shrink-0 rounded-full bg-[#12141a] p-[0.2em]"
                    style={{ boxShadow: '0 0.2em 0.65em rgba(0,0,0,0.65)' }}
                >
                    <span className="relative block size-full overflow-hidden rounded-full bg-white/5">
                        <Silhouette />
                        {!failed && (
                            <img
                                src={item.image}
                                alt=""
                                draggable={false}
                                decoding="async"
                                onError={() => setFailed(true)}
                                className="pointer-events-none absolute inset-0 block size-full select-none object-cover"
                            />
                        )}
                    </span>
                </span>
                <span className="mt-[0.55em] block w-full truncate text-center text-[1.08em] font-semibold leading-tight tracking-tight text-white">
                    {item.name}
                </span>
                <span className="mt-[0.15em] block w-full truncate text-center text-[0.78em] leading-snug text-gray-300">
                    {item.role}
                </span>
                {item.team && (
                    <span className="mt-[0.45em] block w-full truncate text-center text-[0.58em] font-medium uppercase tracking-[0.18em] text-gray-500">
                        {item.team}
                    </span>
                )}
                <span className="mt-auto block w-full border-t border-dashed border-white/15 pt-[0.5em]">
                    <svg
                        aria-hidden="true"
                        viewBox={`0 0 ${bars.width} 20`}
                        preserveAspectRatio="none"
                        className="block h-[1.5em] w-full text-white/80"
                    >
                        <path d={bars.d} fill="currentColor" />
                    </svg>
                    <span className="mt-[0.22em] block text-center font-mono text-[0.5em] tracking-[0.3em] text-gray-500">
                        {digits}
                    </span>
                </span>
                <Finish />
            </span>

            <span
                data-face="back"
                className="absolute inset-0 overflow-hidden rounded-[0.85em] border border-white/15 bg-[#12141a] text-white [backface-visibility:hidden]"
                style={{ transform: 'rotateY(180deg) translateZ(1px)' }}
            >
                <Band toneColor={toneColor} />
                <Hole />
                <span className="absolute inset-x-[0.85em] top-[2.6em] block">
                    <span className="block truncate text-[0.95em] font-semibold leading-tight text-white">
                        {item.name}
                    </span>
                    <span className="block truncate text-[0.72em] leading-snug text-gray-400">{item.role}</span>
                </span>
                {item.bio && (
                    <span className="absolute inset-x-[0.85em] top-[5.1em] block">
                        <span className="line-clamp-4 block text-[0.73em] leading-[1.42] text-gray-300">
                            {item.bio}
                        </span>
                    </span>
                )}
                {tags.length > 0 && (
                    <span className="absolute inset-x-[0.85em] top-[9.85em] flex flex-wrap gap-[0.28em]">
                        {tags.map((tag) => (
                            <span
                                key={tag}
                                className="block rounded-full border border-white/12 bg-white/[0.06] px-[0.58em] py-[0.16em] text-[0.58em] leading-tight text-gray-300"
                            >
                                {tag}
                            </span>
                        ))}
                    </span>
                )}
                {links.length > 0 && (
                    <span
                        aria-hidden="true"
                        className="absolute bottom-[0.75em] left-[0.6em] flex flex-col items-start gap-[0.1em] transition-opacity duration-150 motion-reduce:transition-none"
                        style={{ opacity: 'var(--drawn, 1)' }}
                    >
                        {links.map((link) => (
                            <span key={link.label} className={`${LINK_ROW} text-gray-200`}>
                                <LinkIcon label={link.label} />
                                {link.label}
                            </span>
                        ))}
                    </span>
                )}
                <svg
                    aria-hidden="true"
                    viewBox="-1 -1 23 23"
                    className="absolute bottom-[0.8em] right-[0.8em] size-[3.8em] text-white/90"
                >
                    <path d={qr} fill="currentColor" />
                </svg>
                <Finish />
            </span>

            {[0, 1].map((side) => (
                <span
                    key={side}
                    aria-hidden="true"
                    className="absolute inset-y-[0.85em] block w-[2px]"
                    style={{
                        [side ? 'right' : 'left']: 0,
                        transform: `translateX(${side ? 1 : -1}px) rotateY(90deg)`,
                        background: '#3f3f46',
                    }}
                />
            ))}
        </>
    )
})

export default function ExperienceLanyardRail({
    items = EXPERIENCE_BADGES,
    labels = DEFAULT_LABELS,
}) {
    const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
    const count = items.length

    const sectionRef = useRef(null)
    const stageRef = useRef(null)
    const scrollTriggerRef = useRef(null)
    const progressBarRef = useRef(null)
    const scrollRoleRef = useRef(-1)

    const scrollProgressRef = useRef(0)
    const kickRef = useRef(() => {})

    const slots = useRef([])
    const swings = useRef([])
    const straps = useRef([])
    const cords = useRef([])
    const hangs = useRef([])
    const buttons = useRef([])
    const flips = useRef([])
    const shadows = useRef([])
    const linkLayers = useRef([])
    const sim = useRef(emptySim())

    const [size, setSize] = useState({ width: 0, W: MAX_W, carousel: false, isDesktop: true, vh: 900 })
    // scrollRole: -1 (centered 3-badge rail overview) | 0 | 1 | 2 (badge stretched + right role info shown)
    const [scrollRole, setScrollRole] = useState(-1)
    const [hoverActive, setHoverActive] = useState(null)
    const [flipped, setFlippedState] = useState(null)
    const [focusIndex, setFocusIndex] = useState(0)
    const [reduced, setReduced] = useState(false)

    const pendingOpen = useRef(-1)
    const pointer = useRef({
        id: -1,
        index: -1,
        x: 0,
        y: 0,
        mode: '',
        kind: '',
        lastX: 0,
        lastY: 0,
        lastT: 0,
        v: 0,
        swipe: 0,
        hoverX: 0,
        hoverT: 0,
        hoverHit: -1,
    })

    const effectiveActive = hoverActive !== null ? hoverActive : scrollRole >= 0 ? scrollRole : null
    const isSplit = !size.carousel && scrollRole >= 0

    const geo = useMemo(
        () => geometry(size.W, items, size.isDesktop, size.vh),
        [size.W, items, size.isDesktop, size.vh]
    )
    const live = useRef({
        active: effectiveActive,
        flipped,
        scrollRole,
        splitMix: isSplit ? 1 : 0,
        size,
        geo,
        reduced,
        count,
        carouselIndex: 0,
        cyclic: false,
    })
    live.current = {
        ...live.current,
        active: effectiveActive,
        flipped,
        scrollRole,
        splitMix: smoothstep(0.06, 0.22, scrollProgressRef.current),
        size,
        geo,
        reduced,
        count,
    }

    const setFlipped = useCallback((index) => {
        const L = live.current
        if (L.flipped === index) return
        const old = L.flipped
        if (old !== null && linkLayers.current[old]?.contains(document.activeElement)) {
            buttons.current[old]?.focus({ preventScroll: true })
        }
        L.flipped = index
        setFlippedState(index)
    }, [])

    useEffect(() => {
        const media = window.matchMedia('(prefers-reduced-motion: reduce)')
        const update = () => setReduced(media.matches)
        update()
        media.addEventListener('change', update)
        return () => media.removeEventListener('change', update)
    }, [])

    useLayoutEffect(() => {
        const stage = stageRef.current
        if (!stage) return
        const measure = (width) => {
            const isDesktop = window.innerWidth >= 1024
            const vh = window.innerHeight || 900
            const carousel = !isDesktop && width < 540
            // Scale badge proportionally on short laptop screens as well as wide 1440px+ desktops
            const leftMax = isDesktop ? (width * 0.46 - 16) / (2 * 1.1 + 1.04) : (width - 36) / (count * 1.18)
            const vhMax = isDesktop ? clamp((vh - 280) * 0.44, 128, MAX_W) : MAX_W
            const W =
                Math.round(
                    (carousel ? clamp(width * 0.44, 118, 152) : clamp(Math.min(leftMax, vhMax), 124, MAX_W)) * 4
                ) / 4
            setSize((old) =>
                Math.abs(old.width - width) < 0.5 &&
                old.carousel === carousel &&
                old.isDesktop === isDesktop &&
                old.vh === vh &&
                old.W === W
                    ? old
                    : { width, W, carousel, isDesktop, vh }
            )
        }
        measure(stage.clientWidth)
        const observer = new ResizeObserver((entries) => {
            const box = entries[0]
            if (box) measure(box.contentRect.width)
        })
        const onWindowResize = () => measure(stage.clientWidth)
        observer.observe(stage)
        window.addEventListener('resize', onWindowResize, { passive: true })
        return () => {
            observer.disconnect()
            window.removeEventListener('resize', onWindowResize)
        }
    }, [count])

    // Desktop ScrollTrigger pinned choreography wrapped in gsap.matchMedia for automatic responsive cleanup
    useEffect(() => {
        const section = sectionRef.current
        if (!section) return

        let mm
        const initTimer = window.setTimeout(() => {
            const applyProgress = (p) => {
                scrollProgressRef.current = p
                if (progressBarRef.current) {
                    progressBarRef.current.style.transform = `scaleX(${Math.max(0.04, p)})`
                }

                const L = live.current
                const s = sim.current
                const splitMix = smoothstep(0.06, 0.22, p)
                L.splitMix = splitMix

                if (!L.size.carousel && L.size.width > 0) {
                    const { xs } = layoutTargets(L.size.width, L.size.W, false, splitMix, null, L.count)
                    for (let i = 0; i < L.count; i++) s.tx[i] = xs[i] ?? 0
                }

                const ratios = getStretchRatios(p)
                for (let i = 0; i < L.count; i++) {
                    s.stTarget[i] = (ratios[i] ?? 0) * L.geo.scrollStretch
                }
                kickRef.current()

                const nextRole = p < 0.14 ? -1 : p < 0.44 ? 0 : p < 0.74 ? 1 : 2
                if (nextRole !== scrollRoleRef.current) {
                    scrollRoleRef.current = nextRole
                    setScrollRole(nextRole)
                }
            }

            mm = gsap.matchMedia()
            mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
                applyProgress(0)
                scrollTriggerRef.current = ScrollTrigger.create({
                    trigger: section,
                    pin: true,
                    anticipatePin: 1,
                    refreshPriority: 1,
                    start: 'top top',
                    end: () => `+=${window.innerHeight * 2.6}`,
                    onUpdate: (self) => applyProgress(self.progress),
                    onRefresh: (self) => applyProgress(self.progress),
                })
                ScrollTrigger.refresh()
                return () => {
                    scrollTriggerRef.current = null
                }
            })

            mm.add('(max-width: 1023px), (prefers-reduced-motion: reduce)', () => {
                scrollTriggerRef.current = null
                scrollProgressRef.current = 0
                const nextIdx = scrollRoleRef.current >= 0 ? scrollRoleRef.current : 0
                scrollRoleRef.current = nextIdx
                setScrollRole(nextIdx)
                const s = sim.current
                for (let i = 0; i < live.current.count; i++) {
                    s.stTarget[i] = i === nextIdx ? live.current.geo.scrollStretch : 0
                }
                kickRef.current()
            })
        }, 120)

        return () => {
            window.clearTimeout(initTimer)
            if (mm) mm.revert()
            scrollTriggerRef.current = null
        }
    }, [])

    const paint = useCallback((i) => {
        const s = sim.current
        const g = live.current.geo
        const slot = slots.current[i]
        if (!slot) return
        slot.style.transform = `translate3d(${((s.x[i] ?? 0) - g.W / 2).toFixed(2)}px,0,0)`
        const sw = s.sw[i] ?? 0
        const swing = swings.current[i]
        if (swing) swing.style.transform = `rotate(${sw.toFixed(3)}deg)`
        const st = s.st[i] ?? 0
        straps.current[i]?.style.setProperty('--stretch', `${st.toFixed(2)}px`)
        const cord = cords.current[i]
        if (cord) cord.style.height = `${Math.max(3, g.cordRest + st).toFixed(2)}px`
        const lift = s.lift[i] ?? 0
        const pop = s.pop[i] ?? 0
        const hang = hangs.current[i]
        if (hang) {
            hang.style.transform = `translate3d(0,${(st - 4 * lift).toFixed(2)}px,0) rotate(${((s.beta[i] ?? 0) - sw + (s.rz[i] ?? 0)).toFixed(3)}deg) scale(${(1 + 0.08 * pop).toFixed(4)})`
        }
        const ry = s.ry[i] ?? 0
        const flip = flips.current[i]
        const facing = Math.abs(Math.cos((ry * Math.PI) / 180))
        if (flip) {
            flip.style.transform = `perspective(${PERSPECTIVE}px) rotateY(${ry.toFixed(2)}deg)`
            flip.style.setProperty('--shade', ((1 - facing) * 0.45).toFixed(3))
            const phi = ((((ry + 90) % 180) + 180) % 180) - 90
            flip.style.setProperty('--gx', `${(phi * 0.9).toFixed(1)}%`)
        }
        const shadow = shadows.current[i]
        if (shadow) {
            shadow.style.transform = `translate3d(${(g.W * 0.045 + lift * 3 * g.u).toFixed(2)}px,${(g.H * 0.03 + lift * 7 * g.u).toFixed(2)}px,0) scale(${(Math.max(0.12, facing) * (1 + 0.03 * lift + 0.05 * pop)).toFixed(3)},${(1 + 0.03 * lift + 0.05 * pop).toFixed(3)})`
            shadow.style.opacity = (0.72 + 0.28 * lift).toFixed(3)
        }
        const layer = linkLayers.current[i]
        const on = !!layer && Math.abs(ry - 180) < (layer.style.visibility === 'visible' ? 24 : 9)
        if (layer) {
            layer.style.opacity = on ? '1' : '0'
            layer.style.visibility = on ? 'visible' : 'hidden'
        }
        flip?.style.setProperty('--drawn', on ? '0' : '1')
    }, [])

    const step = useCallback(
        function tick(now) {
            const s = sim.current
            const L = live.current
            const n = L.count
            const g = L.geo
            const { width, carousel } = L.size
            const dt = s.last ? Math.min(0.1, (now - s.last) / 1000) : 1 / 60
            s.last = now
            const sub = Math.max(3, Math.ceil(dt / 0.006))
            const h = dt / sub
            let busy = false

            for (let k = 0; k < sub; k++) {
                for (let i = 0; i < n; i++) {
                    const before = s.vx[i] ?? 0
                    if (i !== s.drag) {
                        const restoring = now > s.free
                        const ax = restoring
                            ? -130 * ((s.x[i] ?? 0) - (s.tx[i] ?? 0)) - 2 * Math.sqrt(130) * 0.86 * before
                            : -3.2 * before
                        s.vx[i] = before + ax * h
                        s.x[i] = (s.x[i] ?? 0) + (s.vx[i] ?? 0) * h
                    }
                }
                if (!carousel && n > 0) {
                    const [left, right] = stops(s, g.W, width, n)
                    if (s.drag >= 0) {
                        const d = s.drag
                        for (let j = d - 1; j >= 0; j--) {
                            const limit = (s.x[j + 1] ?? 0) - minGap(s, g.W, j, j + 1)
                            if ((s.x[j] ?? 0) > limit) {
                                s.x[j] = limit
                                s.vx[j] = Math.min(s.vx[j] ?? 0, s.vx[j + 1] ?? 0)
                            }
                        }
                        for (let j = d + 1; j < n; j++) {
                            const limit = (s.x[j - 1] ?? 0) + minGap(s, g.W, j - 1, j)
                            if ((s.x[j] ?? 0) < limit) {
                                s.x[j] = limit
                                s.vx[j] = Math.max(s.vx[j] ?? 0, s.vx[j - 1] ?? 0)
                            }
                        }
                    } else {
                        for (let pass = 0; pass < 3; pass++) {
                            for (let j = 0; j < n - 1; j++) {
                                const a = s.x[j] ?? 0
                                const b = s.x[j + 1] ?? 0
                                const overlap = minGap(s, g.W, j, j + 1) - (b - a)
                                if (overlap <= 0) continue
                                s.x[j] = a - overlap / 2
                                s.x[j + 1] = b + overlap / 2
                                const va = s.vx[j] ?? 0
                                const vb = s.vx[j + 1] ?? 0
                                if (va > vb) {
                                    const shared = (va + vb) / 2
                                    s.vx[j] = shared
                                    s.vx[j + 1] = shared
                                }
                            }
                        }
                        if ((s.x[0] ?? 0) < left) {
                            s.x[0] = left
                            s.vx[0] = Math.abs(s.vx[0] ?? 0) * 0.3
                        }
                        for (let j = 1; j < n; j++) {
                            s.x[j] = Math.max(s.x[j] ?? 0, (s.x[j - 1] ?? 0) + minGap(s, g.W, j - 1, j))
                        }
                        if ((s.x[n - 1] ?? 0) > right) {
                            s.x[n - 1] = right
                            s.vx[n - 1] = -Math.abs(s.vx[n - 1] ?? 0) * 0.3
                        }
                        for (let j = n - 2; j >= 0; j--) {
                            s.x[j] = Math.min(s.x[j] ?? 0, (s.x[j + 1] ?? 0) - minGap(s, g.W, j, j + 1))
                        }
                    }
                }
                for (let i = 0; i < n; i++) {
                    const dv = (s.vx[i] ?? 0) - (s.px[i] ?? 0)
                    s.px[i] = s.vx[i] ?? 0
                    if (i !== s.pull) {
                        const sw = s.sw[i] ?? 0
                        const vsw = clamp((s.vsw[i] ?? 0) + (g.couple[i] ?? 0.07) * clamp(dv, -900, 900), -90, 90)
                        const next = vsw + (-(g.swingK[i] ?? SWING_K) * sw - SWING_DAMP * vsw) * h
                        s.vsw[i] = next
                        s.sw[i] = clamp(sw + next * h, -18, 18)
                    }
                    s.beta[i] = (s.beta[i] ?? 0) + ((s.sw[i] ?? 0) - (s.beta[i] ?? 0)) * Math.min(1, h / LAG)
                    spring(s.ry, s.vry, s.tr[i] ?? 0, i, 170, 0.62, h)
                    spring(s.rz, s.vrz, s.tz[i] ?? 0, i, 120, 0.8, h)
                    spring(s.lift, s.vlift, s.tl[i] ?? 0, i, 200, 0.75, h)
                    spring(s.pop, s.vpop, s.tp[i] ?? 0, i, 160, 0.55, h)
                    if (i !== s.pull) {
                        spring(s.st, s.vst, s.stTarget[i] ?? 0, i, REEL_K, REEL_ZETA, h)
                        s.st[i] = Math.max(-g.cordRest * 0.85, s.st[i] ?? 0)
                    }
                }
                for (let a = 0; a < n - 1; a++) {
                    const b = a + 1
                    if ((s.x[b] ?? 0) <= (s.x[a] ?? 0)) continue
                    const [aTop, aBottom, aArmTop, aArmBottom] = cardEdge(s, g, a, 1)
                    const [bTop, bBottom, bArmTop, bArmBottom] = cardEdge(s, g, b, -1)
                    const topExcess = aTop - bTop + 2
                    const bottomExcess = aBottom - bBottom + 2
                    const excess = Math.max(topExcess, bottomExcess)
                    if (excess <= 0) continue
                    const arm = Math.max(
                        40,
                        topExcess > bottomExcess ? (aArmTop + bArmTop) / 2 : (aArmBottom + bArmBottom) / 2
                    )
                    const push = (Math.asin(clamp(excess / arm, 0, 1)) * 180) / Math.PI
                    const share = a === s.pull ? 0 : b === s.pull ? 1 : 0.5
                    s.sw[a] = clamp((s.sw[a] ?? 0) + push * share, -18, 18)
                    s.beta[a] = (s.beta[a] ?? 0) + push * share
                    s.sw[b] = clamp((s.sw[b] ?? 0) - push * (1 - share), -18, 18)
                    s.beta[b] = (s.beta[b] ?? 0) - push * (1 - share)
                    const va = s.vsw[a] ?? 0
                    const vb = s.vsw[b] ?? 0
                    if (vb - va > 0) {
                        const mean = (va + vb) / 2
                        if (a !== s.pull) s.vsw[a] = mean + (vb - va) * 0.15
                        if (b !== s.pull) s.vsw[b] = mean - (vb - va) * 0.15
                    }
                }
            }
            for (let i = 0; i < n; i++) {
                paint(i)
                if (
                    Math.abs(s.vx[i] ?? 0) > 0.4 ||
                    (now > s.free && Math.abs((s.x[i] ?? 0) - (s.tx[i] ?? 0)) > 0.25) ||
                    Math.abs((s.ry[i] ?? 0) - (s.tr[i] ?? 0)) > 0.05 ||
                    Math.abs(s.vry[i] ?? 0) > 0.05 ||
                    Math.abs((s.rz[i] ?? 0) - (s.tz[i] ?? 0)) > 0.02 ||
                    Math.abs(s.vrz[i] ?? 0) > 0.05 ||
                    Math.abs((s.lift[i] ?? 0) - (s.tl[i] ?? 0)) > 0.002 ||
                    Math.abs(s.vlift[i] ?? 0) > 0.01 ||
                    Math.abs((s.pop[i] ?? 0) - (s.tp[i] ?? 0)) > 0.002 ||
                    Math.abs(s.vpop[i] ?? 0) > 0.01 ||
                    Math.abs(s.sw[i] ?? 0) > 0.02 ||
                    Math.abs(s.vsw[i] ?? 0) > 0.05 ||
                    Math.abs((s.beta[i] ?? 0) - (s.sw[i] ?? 0)) > 0.01 ||
                    Math.abs((s.st[i] ?? 0) - (s.stTarget[i] ?? 0)) > 0.05 ||
                    Math.abs(s.vst[i] ?? 0) > 0.1
                ) {
                    busy = true
                }
            }
            if (s.drag >= 0 || s.pull >= 0 || now < s.free) busy = true
            if (busy) {
                s.raf = requestAnimationFrame(tick)
            } else {
                s.raf = 0
                s.last = 0
                for (let i = 0; i < n; i++) {
                    if (now > s.free) {
                        s.x[i] = s.tx[i] ?? 0
                        s.vx[i] = 0
                        s.px[i] = 0
                    }
                    s.sw[i] = 0
                    s.vsw[i] = 0
                    s.beta[i] = 0
                    s.st[i] = s.stTarget[i] ?? 0
                    s.vst[i] = 0
                    s.ry[i] = s.tr[i] ?? 0
                    s.vry[i] = 0
                    s.rz[i] = s.tz[i] ?? 0
                    s.vrz[i] = 0
                    s.lift[i] = s.tl[i] ?? 0
                    s.vlift[i] = 0
                    s.pop[i] = s.tp[i] ?? 0
                    s.vpop[i] = 0
                    paint(i)
                }
            }
        },
        [paint]
    )

    const snap = useCallback(() => {
        const s = sim.current
        for (let i = 0; i < live.current.count; i++) {
            s.x[i] = s.tx[i] ?? 0
            s.vx[i] = 0
            s.px[i] = 0
            s.sw[i] = 0
            s.vsw[i] = 0
            s.beta[i] = 0
            if (i !== s.pull) {
                s.st[i] = s.stTarget[i] ?? 0
                s.vst[i] = 0
            }
            s.ry[i] = s.tr[i] ?? 0
            s.vry[i] = 0
            s.rz[i] = s.tz[i] ?? 0
            s.vrz[i] = 0
            s.lift[i] = s.tl[i] ?? 0
            s.vlift[i] = 0
            s.pop[i] = s.tp[i] ?? 0
            s.vpop[i] = 0
            paint(i)
        }
    }, [paint])

    const kick = useCallback(() => {
        const s = sim.current
        if (live.current.reduced) {
            cancelAnimationFrame(s.raf)
            s.raf = 0
            snap()
            return
        }
        if (!s.raf) {
            s.last = 0
            s.raf = requestAnimationFrame(step)
        }
    }, [snap, step])

    useEffect(() => {
        kickRef.current = kick
    }, [kick])

    const impulse = useCallback(
        (i, amount) => {
            const s = sim.current
            if (live.current.reduced || i < 0 || i >= live.current.count) return
            s.vsw[i] = (s.vsw[i] ?? 0) + amount
            kick()
        },
        [kick]
    )

    const tug = useCallback(
        (i, amount) => {
            const s = sim.current
            if (live.current.reduced || i < 0 || i >= live.current.count) return
            s.vst[i] = (s.vst[i] ?? 0) + amount
            kick()
        },
        [kick]
    )

    useLayoutEffect(() => {
        if (!size.width) return
        const s = sim.current
        const L = live.current
        const center = size.carousel ? effectiveActive ?? L.carouselIndex : null
        const splitMix = size.isDesktop ? smoothstep(0.06, 0.22, scrollProgressRef.current) : 0
        const { xs, total } = layoutTargets(size.width, size.W, size.carousel, splitMix, center, count)
        L.cyclic = total > 0
        const fresh = s.x.length !== count || s.carousel !== size.carousel
        s.carousel = size.carousel

        const ratios = size.isDesktop
            ? getStretchRatios(scrollProgressRef.current)
            : items.map((_, idx) => (idx === scrollRole ? 1 : 0))

        for (let i = 0; i < count; i++) {
            const tx = (xs[i] ?? 0) + (size.carousel ? pointer.current.swipe : 0)
            if (!fresh && total > 0) {
                const shift = Math.round((tx - (s.tx[i] ?? tx)) / total) * total
                if (shift) s.x[i] = (s.x[i] ?? 0) + shift
            }
            s.tx[i] = tx
            const front = flipped === i || effectiveActive === i || scrollRole === i
            s.tr[i] = flipped === i ? 180 : front ? 0 : REST_Y[i % REST_Y.length] ?? 0
            s.tz[i] = front ? 0 : REST_Z[i % REST_Z.length] ?? 0
            s.tl[i] = front ? 1 : 0
            s.tp[i] = flipped === i || scrollRole === i ? 1 : 0
            s.stTarget[i] = (ratios[i] ?? 0) * geo.scrollStretch
            if (fresh) {
                s.x[i] = tx
                s.vx[i] = 0
                s.px[i] = 0
                s.sw[i] = 0
                s.vsw[i] = 0
                s.beta[i] = 0
                s.st[i] = s.stTarget[i]
                s.vst[i] = 0
                s.ry[i] = s.tr[i] ?? 0
                s.vry[i] = 0
                s.rz[i] = s.tz[i] ?? 0
                s.vrz[i] = 0
                s.lift[i] = s.tl[i] ?? 0
                s.vlift[i] = 0
                s.pop[i] = s.tp[i] ?? 0
                s.vpop[i] = 0
            }
        }
        for (const key of [
            'x',
            'vx',
            'px',
            'tx',
            'sw',
            'vsw',
            'beta',
            'ry',
            'vry',
            'tr',
            'rz',
            'vrz',
            'tz',
            'lift',
            'vlift',
            'tl',
            'pop',
            'vpop',
            'tp',
            'st',
            'vst',
            'stTarget',
        ]) {
            s[key].length = count
        }
        if (fresh) for (let i = 0; i < count; i++) paint(i)
        kick()
    }, [size, effectiveActive, flipped, scrollRole, geo.scrollStretch, count, items, paint, kick])

    useEffect(() => {
        if (reduced) kick()
    }, [reduced, kick])

    const swayed = useRef(false)
    const ready = size.width > 0
    useEffect(() => {
        if (!ready || reduced || swayed.current) return
        const timers = Array.from({ length: count }, (_, i) =>
            window.setTimeout(() => impulse(i, (i % 2 ? -1 : 1) * (30 - (i % 4) * 3)), 60 + i * 70)
        )
        const done = window.setTimeout(() => {
            swayed.current = true
        }, 80 + count * 70)
        return () => {
            timers.forEach((t) => window.clearTimeout(t))
            window.clearTimeout(done)
        }
    }, [ready, reduced, count, impulse])

    useEffect(() => {
        const s = sim.current
        return () => {
            cancelAnimationFrame(s.raf)
            s.raf = 0
        }
    }, [])

    const previous = useRef({ scrollRole: -1, flipped: null })
    useEffect(() => {
        const old = previous.current
        if (old.scrollRole !== scrollRole) {
            if (scrollRole >= 0) {
                tug(scrollRole, 120)
                impulse(scrollRole, scrollRole % 2 ? 12 : -12)
            } else if (old.scrollRole >= 0) {
                tug(old.scrollRole, -55)
            }
        }
        if (old.flipped !== flipped) {
            if (flipped !== null) {
                impulse(flipped, flipped % 2 ? 9 : -9)
                tug(flipped, 70)
            }
            if (old.flipped !== null) tug(old.flipped, 40)
        }
        previous.current = { scrollRole, flipped }
    }, [scrollRole, flipped, impulse, tug])

    useEffect(() => {
        if (flipped === null) return
        const onKey = (event) => {
            if (event.key !== 'Escape' || event.defaultPrevented) return
            const stage = stageRef.current
            if (stage && event.target instanceof Node && stage.contains(event.target)) return
            setFlipped(null)
        }
        document.addEventListener('keydown', onKey)
        return () => document.removeEventListener('keydown', onKey)
    }, [flipped, setFlipped])

    const scrollToRole = useCallback((idx) => {
        const st = scrollTriggerRef.current
        const stopsProgress = [0.3, 0.6, 0.9]
        if (st) {
            const targetY = st.start + (st.end - st.start) * (stopsProgress[idx] ?? 0.3)
            gsap.to(window, {
                scrollTo: { y: targetY, autoKill: false },
                duration: 0.75,
                ease: 'power2.inOut',
            })
        } else {
            scrollRoleRef.current = idx
            setHoverActive(idx)
            setScrollRole(idx)
        }
    }, [])

    const toggle = useCallback(
        (index) => {
            const next = live.current.flipped === index ? null : index
            setFlipped(next)
        },
        [setFlipped]
    )

    const retarget = () => {
        const s = sim.current
        const L = live.current
        const { xs } = layoutTargets(
            L.size.width,
            L.size.W,
            L.size.carousel,
            L.splitMix,
            L.size.carousel ? L.active ?? L.carouselIndex : null,
            L.count
        )
        for (let i = 0; i < L.count; i++) s.tx[i] = (xs[i] ?? 0) + (L.size.carousel ? pointer.current.swipe : 0)
        if (L.reduced) snap()
        else kick()
    }

    const feasible = (d) => {
        const s = sim.current
        const L = live.current
        const W = L.geo.W
        const n = L.count
        let [lo, hi] = stops(s, W, L.size.width, n)
        for (let k = 0; k < d; k++) lo += minGap(s, W, k, k + 1)
        for (let k = n - 1; k > d; k--) hi -= minGap(s, W, k - 1, k)
        return [lo, Math.max(lo, hi)]
    }

    const nearest = (clientX, clientY) => {
        const stage = stageRef.current
        if (!stage) return null
        const box = stage.getBoundingClientRect()
        const x = clientX - box.left
        const y = clientY - box.top
        const g = live.current.geo
        const s = sim.current
        if (y < g.railY - 12) return null
        let best = null
        let distance = Infinity
        for (let i = 0; i < live.current.count; i++) {
            if (y > (g.cardTops[i] ?? 0) + g.H + Math.max(0, s.st[i] ?? 0) + 12) continue
            const d = Math.abs(x - (s.x[i] ?? 0))
            if (d < g.W / 2 + 8 && d < distance) {
                best = i
                distance = d
            }
        }
        return best
    }

    const onPointerMove = (event) => {
        const p = pointer.current
        const s = sim.current
        const L = live.current
        const stage = stageRef.current
        const now = performance.now()
        if (p.id === event.pointerId && stage) {
            const dx = event.clientX - p.x
            const dy = event.clientY - p.y
            if (!p.mode && Math.hypot(dx, dy) > 8) {
                if (Math.abs(dy) > Math.abs(dx)) p.mode = dy > 0 && p.index >= 0 ? 'pull' : 'none'
                else p.mode = L.size.carousel ? 'swipe' : p.index >= 0 && !L.reduced ? 'drag' : 'none'
                if (p.mode !== 'none' && stage.isConnected) stage.setPointerCapture(event.pointerId)
                if (p.mode === 'pull') s.pull = p.index
                if (p.mode === 'drag') {
                    s.drag = p.index
                    s.grab = event.clientX - stage.getBoundingClientRect().left - (s.x[p.index] ?? 0)
                }
            }
            const elapsed = Math.max(1, now - p.lastT)
            p.v = p.v * 0.6 + ((event.clientX - p.lastX) / elapsed) * 0.4
            p.lastX = event.clientX
            p.lastY = event.clientY
            p.lastT = now
            if (p.mode === 'pull') {
                const i = p.index
                s.st[i] = (s.stTarget[i] ?? 0) + soft(Math.max(0, dy), L.geo.maxStretch)
                s.vst[i] = 0
                const angle = clamp(
                    (-Math.atan2(dx, (L.geo.pendulum[i] ?? 200) + (s.st[i] ?? 0)) * 180) / Math.PI,
                    -16,
                    16
                )
                s.vsw[i] = ((angle - (s.sw[i] ?? 0)) / elapsed) * 1000 * 0.5
                s.sw[i] = angle
                if (L.reduced) paint(i)
                else kick()
            } else if (p.mode === 'drag' && s.drag >= 0) {
                const [lo, hi] = feasible(s.drag)
                s.x[s.drag] = clamp(event.clientX - stage.getBoundingClientRect().left - s.grab, lo, hi)
                s.vx[s.drag] = p.v * 1000
                s.free = now + 900
                kick()
            } else if (p.mode === 'swipe') {
                p.swipe = dx
                retarget()
            }
            return
        }
        if (event.pointerType !== 'mouse' || p.id >= 0) return
        const hit = nearest(event.clientX, event.clientY)
        const hoverV = (event.clientX - p.hoverX) / Math.max(1, now - p.hoverT)
        p.hoverX = event.clientX
        p.hoverT = now
        if (L.size.carousel) {
            const center = L.active ?? L.carouselIndex
            if (hit !== null && hit === center && hoverActive !== hit) setHoverActive(hit)
            return
        }
        if (hit !== null && hit !== p.hoverHit) impulse(hit, clamp(-hoverV * 22, -24, 24))
        p.hoverHit = hit ?? -1
        if (hit !== hoverActive) setHoverActive(hit)
    }

    const onPointerDown = (event) => {
        if (event.button !== 0) return
        const hit = nearest(event.clientX, event.clientY)
        const now = performance.now()
        pendingOpen.current = -1
        pointer.current = {
            ...pointer.current,
            id: event.pointerId,
            index: hit ?? -1,
            x: event.clientX,
            y: event.clientY,
            mode: '',
            kind: event.pointerType,
            lastX: event.clientX,
            lastY: event.clientY,
            lastT: now,
            v: 0,
            swipe: 0,
        }
    }

    const finishPointer = (event, cancelled) => {
        const p = pointer.current
        if (p.id !== event.pointerId) return
        const s = sim.current
        const L = live.current
        const stage = stageRef.current
        if (stage?.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId)
        pointer.current = { ...p, id: -1 }
        if (p.mode === 'pull') {
            const i = s.pull
            s.pull = -1
            if (L.reduced) {
                s.st[i] = s.stTarget[i] ?? 0
                s.vst[i] = 0
                s.sw[i] = 0
                s.vsw[i] = 0
                s.beta[i] = 0
                paint(i)
            } else {
                kick()
            }
            return
        }
        if (p.mode === 'drag') {
            s.drag = -1
            s.free = performance.now() + 700
            kick()
            return
        }
        if (p.mode === 'swipe') {
            const dx = event.clientX - p.x
            const n = L.count
            const current = L.active ?? L.carouselIndex
            const by = Math.abs(dx) > 40 || Math.abs(p.v) > 0.45 ? (dx < 0 ? 1 : -1) : 0
            pointer.current.swipe = 0
            const next = L.cyclic ? (((current + by) % n) + n) % n : clamp(current + by, 0, n - 1)
            if (next === L.active) {
                retarget()
            } else {
                scrollRoleRef.current = next
                setHoverActive(next)
                setScrollRole(next)
            }
            return
        }
        if (cancelled || p.mode || p.index < 0) return
        if ((p.kind !== 'mouse' || L.size.carousel) && L.active !== p.index) {
            setHoverActive(p.index)
            if (size.isDesktop) scrollToRole(p.index)
            else setScrollRole(p.index)
        } else {
            pendingOpen.current = p.index
        }
    }

    const onKeyDown = (event) => {
        const L = live.current
        if (event.key === 'Escape') {
            if (L.flipped !== null) {
                event.preventDefault()
                setFlipped(null)
            }
            return
        }
        const target = event.target instanceof HTMLElement ? event.target : null
        const badge = target?.dataset.badge
        if (event.key === 'ArrowDown') {
            if (badge === undefined) return
            event.preventDefault()
            tug(Number(badge), 260)
            return
        }
        if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return
        event.preventDefault()
        const from = L.active ?? focusIndex
        const next =
            event.key === 'Home'
                ? 0
                : event.key === 'End'
                  ? L.count - 1
                  : clamp(from + (event.key === 'ArrowRight' ? 1 : -1), 0, L.count - 1)
        setFocusIndex(next)
        setHoverActive(next)
        buttons.current[next]?.focus({ preventScroll: true })
    }

    const g = geo
    const W = g.W
    const base = W / EM
    const displayedRole = scrollRole >= 0 ? items[scrollRole] : null
    const glowActive = displayedRole ?? items[0]
    const currentCaptionIndex = hoverActive ?? (scrollRole >= 0 ? scrollRole : null)
    const person = currentCaptionIndex === null ? null : items[currentCaptionIndex] ?? null
    const showingBack = currentCaptionIndex !== null && currentCaptionIndex === flipped
    const centerIndex = size.carousel ? effectiveActive ?? live.current.carouselIndex : null
    const line1 = person ? `${person.name} — ${person.role}` : 'Hover, pull down, or scroll to inspect each role'
    const line2 = person ? (showingBack ? labels.back : labels.flip) : ''

    return (
        <section
            ref={sectionRef}
            id="experience"
            aria-label="Engineering experience showcase"
            data-slot="team-lanyard-rail"
            data-mode={size.carousel ? 'carousel' : 'rail'}
            className="relative isolate w-full lg:h-screen lg:min-h-[680px] overflow-hidden bg-black text-white flex flex-col justify-between py-14 lg:py-0"
        >
            {/* Dynamic Atmospheric Glow matching active company */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 transition-all duration-700"
                style={{
                    background: `radial-gradient(circle at ${isSplit ? '72% 52%' : '50% 48%'}, ${
                        glowActive.glowColor
                    } 0%, rgba(0,0,0,0) 54%)`,
                }}
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10"
                style={{
                    background: 'radial-gradient(rgba(255,255,255,0.11) 1px, transparent 1.3px) 0 0 / 20px 20px',
                    maskImage: 'radial-gradient(closest-side at 50% 50%, black 52%, transparent)',
                    WebkitMaskImage: 'radial-gradient(closest-side at 50% 50%, black 52%, transparent)',
                }}
            />

            {/* Top Subtle Rail Header */}
            <div className="relative z-20 w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 lg:pt-20 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <span className="text-[10px] font-bold tracking-[0.35em] text-gray-500 uppercase">
                        Work Experience · 03 Companies
                    </span>
                    <span className="h-px w-8 bg-white/15 hidden sm:block" />
                    <span className="text-[11px] font-mono text-gray-400 hidden sm:inline">
                        {displayedRole ? `${displayedRole.index} / 03` : '00 / OVERVIEW'}
                    </span>
                </div>
                <span className="text-[10px] font-mono tracking-[0.22em] text-gray-500 uppercase">
                    {displayedRole ? `${displayedRole.company ?? displayedRole.name}` : 'Scroll to reveal ↓'}
                </span>
            </div>

            {/* Main Split Stage: anchored near top rail so stretched cords visibly plunge downward */}
            <div className="relative z-20 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 flex flex-col lg:flex-row lg:items-start lg:pt-4">
                <div className="relative w-full">
                    <div
                        ref={stageRef}
                        data-stage
                        role="group"
                        aria-label="Company experience passes"
                        aria-roledescription="lanyard rail"
                        className="relative w-full touch-pan-y select-none"
                        style={{ height: g.height, overflowX: 'clip', overflowY: 'visible' }}
                        onPointerMove={onPointerMove}
                        onPointerDown={onPointerDown}
                        onPointerUp={(event) => finishPointer(event, false)}
                        onPointerCancel={(event) => finishPointer(event, true)}
                        onPointerLeave={(event) => {
                            pointer.current.hoverHit = -1
                            if (
                                event.pointerType === 'mouse' &&
                                pointer.current.id < 0 &&
                                !size.carousel &&
                                !document.activeElement?.matches('[data-badge]:focus-visible')
                            ) {
                                setHoverActive(null)
                            }
                        }}
                        onKeyDown={onKeyDown}
                    >
                        {/* Brushed Steel Overhead Rail */}
                        <div
                            aria-hidden="true"
                            data-rail
                            className="pointer-events-none absolute inset-x-0 z-0 transition-all duration-500"
                            style={{
                                top: g.railY - g.railR,
                                height: g.railR * 2,
                                right: isSplit ? '50%' : '0%',
                            }}
                        >
                            <div
                                className="absolute inset-x-0 h-3 rounded-full bg-white/10 blur-[5px]"
                                style={{ top: g.railR * 2 + 2 }}
                            />
                            <div
                                className="absolute inset-0 rounded-full"
                                style={{
                                    background:
                                        'linear-gradient(to bottom, #e4e4e7 0%, #ffffff 22%, #a1a1aa 45%, #52525b 72%, #27272a 100%)',
                                    boxShadow: '0 2px 6px rgba(0,0,0,0.75)',
                                }}
                            />
                            <div
                                className="absolute inset-0 rounded-full opacity-40 mix-blend-overlay"
                                style={{
                                    background:
                                        'repeating-linear-gradient(90deg, transparent 0 2px, rgba(255,255,255,0.45) 2px 3px, transparent 3px 7px)',
                                }}
                            />
                            {!size.carousel &&
                                [0, 1].map((side) => (
                                    <div
                                        key={side}
                                        className="absolute top-1/2 h-7 w-4 -translate-y-1/2 rounded-[3px]"
                                        style={{
                                            [side ? 'right' : 'left']: 4,
                                            background: 'linear-gradient(to right, #d4d4d8, #71717a 55%, #3f3f46)',
                                            boxShadow: '0 3px 8px rgba(0,0,0,0.8)',
                                        }}
                                    >
                                        <span className="absolute left-1/2 top-1 size-1 -translate-x-1/2 rounded-full bg-black/50" />
                                        <span className="absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-black/50" />
                                    </div>
                                ))}
                        </div>

                        {items.map((item, i) => {
                            const toneColor = TONE_HEX[((item.tone ?? (i % 5) + 1) - 1) % TONE_HEX.length] ?? TONE_HEX[0]
                            const isActive = effectiveActive === i || scrollRole === i
                            const isFlipped = flipped === i
                            const strap = g.straps[i] ?? 0
                            const reelTop = g.reelTops[i] ?? 0
                            const clipTop = g.clipTops[i] ?? 0
                            const cardOffset = (g.cardTops[i] ?? 0) - clipTop
                            const links = (item.links ?? []).slice(0, 3)

                            return (
                                <div
                                    key={item.id}
                                    ref={(node) => {
                                        slots.current[i] = node
                                    }}
                                    data-lanyard={i}
                                    className="pointer-events-none absolute left-0 top-0"
                                    style={{
                                        color: toneColor,
                                        width: W,
                                        height: g.height,
                                        zIndex: isFlipped ? 40 : isActive ? 30 : 10 + i,
                                        transform: `translate3d(${((sim.current.x[i] ?? 0) - W / 2).toFixed(2)}px,0,0)`,
                                    }}
                                >
                                    <span
                                        aria-hidden="true"
                                        className="absolute block rounded-full"
                                        style={{
                                            left: W / 2 - 4.5 * g.u,
                                            top: g.railY - g.ring,
                                            width: 9 * g.u,
                                            height: g.ring * 2,
                                            border: `${Math.max(1.6, 2.2 * g.u).toFixed(2)}px solid #d4d4d8`,
                                            boxShadow: 'inset 1px 0 0 rgba(0,0,0,0.4), 1px 1px 3px rgba(0,0,0,0.5)',
                                        }}
                                    />

                                    <span
                                        ref={(node) => {
                                            swings.current[i] = node
                                        }}
                                        data-swing
                                        className="absolute inset-0 block"
                                        style={{ transformOrigin: `${W / 2}px ${g.pivotY}px` }}
                                    >
                                        <span
                                            ref={(node) => {
                                                straps.current[i] = node
                                            }}
                                            data-strap
                                            aria-hidden="true"
                                            className="absolute inset-0 block"
                                        >
                                            <span
                                                className="absolute block bg-black/55 blur-[3px]"
                                                style={{
                                                    left: W / 2 - g.strapW / 2 + 3 * g.u,
                                                    top: g.pivotY + 3,
                                                    width: g.strapW,
                                                    height: strap,
                                                }}
                                            />
                                            <span
                                                className="absolute block"
                                                style={{
                                                    left: W / 2 - g.strapW / 2,
                                                    top: g.pivotY - 2,
                                                    width: g.strapW,
                                                    height: strap + 2,
                                                    background: [
                                                        'repeating-linear-gradient(135deg, rgba(255,255,255,0.18) 0 1px, transparent 1px 3px)',
                                                        'repeating-linear-gradient(45deg, rgba(0,0,0,0.2) 0 1px, transparent 1px 3px)',
                                                        'linear-gradient(90deg, color-mix(in oklab, currentColor 68%, black) 0%, currentColor 18%, color-mix(in oklab, currentColor 82%, white) 48%, currentColor 80%, color-mix(in oklab, currentColor 64%, black) 100%)',
                                                    ].join(','),
                                                }}
                                            >
                                                <span className="absolute inset-y-0 left-[1.5px] right-[1.5px] block border-x border-dashed border-white/35" />
                                                <span
                                                    className="absolute inset-x-0 top-0 block bg-black/30"
                                                    style={{ height: 7 * g.u }}
                                                />
                                                <span
                                                    className="absolute inset-x-[2px] block border-t border-dashed border-white/45"
                                                    style={{ top: 9 * g.u }}
                                                />
                                            </span>

                                            <svg
                                                aria-hidden="true"
                                                className="absolute overflow-visible"
                                                style={{
                                                    left: W / 2 - g.strapW * 0.75,
                                                    top: g.pivotY - 4 * g.u,
                                                    width: g.strapW * 1.5,
                                                    height: 8 * g.u,
                                                }}
                                                viewBox="0 0 30 16"
                                                preserveAspectRatio="none"
                                            >
                                                <rect
                                                    x="2"
                                                    y="3"
                                                    width="26"
                                                    height="10"
                                                    rx="5"
                                                    fill="none"
                                                    stroke="#d4d4d8"
                                                    strokeWidth="3"
                                                />
                                                <path d="M7 4.5 H23" stroke="white" strokeOpacity="0.6" strokeWidth="1" />
                                            </svg>

                                            <span
                                                className="absolute block rounded-[2px]"
                                                style={{
                                                    left: W / 2 - g.strapW / 2 - 1.5,
                                                    top: g.pivotY + strap - g.crimp * 0.4,
                                                    width: g.strapW + 3,
                                                    height: g.crimp,
                                                    background: METAL,
                                                    boxShadow: '0 1px 2px rgba(0,0,0,0.55)',
                                                }}
                                            />

                                            <span
                                                className="absolute block rounded-full"
                                                style={{
                                                    left: W / 2 - g.reel / 2,
                                                    top: reelTop,
                                                    width: g.reel,
                                                    height: g.reel,
                                                    background:
                                                        'radial-gradient(circle at 34% 30%, #52525b 0%, #27272a 58%, #09090b 100%)',
                                                    boxShadow:
                                                        'inset 0 -1px 2px rgba(0,0,0,0.6), 0 2px 5px rgba(0,0,0,0.65)',
                                                }}
                                            >
                                                <span className="absolute inset-[14%] block rounded-full border border-white/20" />
                                                <span
                                                    className="absolute left-1/2 top-1/2 block size-[32%] -translate-x-1/2 -translate-y-1/2 rounded-full"
                                                    style={{ background: METAL }}
                                                />
                                            </span>

                                            <span
                                                ref={(node) => {
                                                    cords.current[i] = node
                                                }}
                                                className="absolute block w-[1.5px] bg-gray-300/75"
                                                style={{
                                                    left: W / 2 - 0.75,
                                                    top: reelTop + g.reel * 0.82,
                                                    height: g.cordRest,
                                                    transformOrigin: '50% 0',
                                                }}
                                            />
                                        </span>

                                        <span
                                            ref={(node) => {
                                                hangs.current[i] = node
                                            }}
                                            data-hang
                                            className="absolute left-0 block"
                                            style={{
                                                top: clipTop,
                                                width: W,
                                                height: cardOffset + g.H,
                                                transformOrigin: `${W / 2}px 0px`,
                                            }}
                                        >
                                            <span
                                                aria-hidden="true"
                                                className="absolute left-0 block"
                                                style={{
                                                    top: cardOffset,
                                                    width: W,
                                                    height: g.H,
                                                    filter: `blur(${Math.max(4, 8 * g.u).toFixed(1)}px)`,
                                                }}
                                            >
                                                <span
                                                    ref={(node) => {
                                                        shadows.current[i] = node
                                                    }}
                                                    data-shadow
                                                    className="absolute inset-0 block rounded-[10px] bg-black/80"
                                                />
                                            </span>

                                            <button
                                                ref={(node) => {
                                                    buttons.current[i] = node
                                                }}
                                                type="button"
                                                data-badge={i}
                                                data-flipped={isFlipped ? 'true' : 'false'}
                                                data-active={isActive || undefined}
                                                tabIndex={i === (effectiveActive ?? focusIndex) ? 0 : -1}
                                                aria-label={`${item.name}, ${item.role}`}
                                                aria-describedby={`${uid}-caption`}
                                                aria-pressed={isFlipped}
                                                className="pointer-events-auto absolute left-0 cursor-pointer rounded-[0.85em] p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                                                style={{ top: cardOffset, width: W, height: g.H, fontSize: base }}
                                                onFocus={() => {
                                                    setFocusIndex(i)
                                                    if (pointer.current.id < 0) setHoverActive(i)
                                                }}
                                                onClick={(event) => {
                                                    const pending = pendingOpen.current
                                                    pendingOpen.current = -1
                                                    if (event.detail === 0 || pending === i) toggle(i)
                                                }}
                                            >
                                                <span
                                                    ref={(node) => {
                                                        flips.current[i] = node
                                                    }}
                                                    data-flip
                                                    className="absolute inset-0 block [transform-style:preserve-3d]"
                                                    style={{
                                                        transform: `perspective(${PERSPECTIVE}px) rotateY(${REST_Y[i % REST_Y.length] ?? 0}deg)`,
                                                    }}
                                                >
                                                    <BadgeFaces item={item} toneColor={toneColor} />
                                                </span>
                                            </button>

                                            <span
                                                aria-hidden="true"
                                                className="pointer-events-none absolute block"
                                                style={{
                                                    left: W / 2 - g.clipW / 2,
                                                    top: 0,
                                                    width: g.clipW,
                                                    height: g.clipH + 10 * g.u,
                                                }}
                                            >
                                                <span
                                                    className="absolute left-1/2 block -translate-x-1/2 rounded-b-[2px]"
                                                    style={{
                                                        top: g.clipH * 0.7,
                                                        width: g.clipW * 0.42,
                                                        height: cardOffset - g.clipH * 0.7 + 0.72 * base + 0.3 * base,
                                                        background: PLASTIC,
                                                    }}
                                                />
                                                <span
                                                    className="absolute inset-x-0 top-0 block"
                                                    style={{
                                                        height: g.clipH,
                                                        clipPath:
                                                            'polygon(24% 0, 76% 0, 100% 72%, 94% 100%, 6% 100%, 0 72%)',
                                                        background: PLASTIC,
                                                    }}
                                                />
                                                <span
                                                    className="absolute block bg-white/40"
                                                    style={{ left: '30%', right: '30%', top: 1, height: 1 }}
                                                />
                                                <span
                                                    className="absolute left-1/2 block -translate-x-1/2 rounded-full bg-black"
                                                    style={{
                                                        top: g.clipH * 0.14,
                                                        width: g.clipH * 0.34,
                                                        height: g.clipH * 0.34,
                                                        boxShadow: 'inset 0 1px 1px rgba(0,0,0,0.8)',
                                                    }}
                                                />
                                            </span>

                                            {isFlipped && links.length > 0 && (
                                                <div
                                                    ref={(node) => {
                                                        linkLayers.current[i] = node
                                                    }}
                                                    data-links
                                                    className="pointer-events-none absolute left-0 transition-opacity duration-150 motion-reduce:transition-none"
                                                    style={{
                                                        top: cardOffset,
                                                        width: W,
                                                        height: g.H,
                                                        fontSize: base,
                                                        opacity: 0,
                                                        visibility: 'hidden',
                                                    }}
                                                >
                                                    <div className="absolute bottom-[0.75em] left-[0.6em] flex flex-col items-start gap-[0.12em]">
                                                        {links.map((link) => {
                                                            const external = link.href.startsWith('http')
                                                            return (
                                                                <a
                                                                    key={link.label}
                                                                    href={link.href}
                                                                    target={external ? '_blank' : undefined}
                                                                    rel={external ? 'noopener noreferrer' : undefined}
                                                                    onPointerDown={(event) => event.stopPropagation()}
                                                                    className={`${LINK_ROW} pointer-events-auto text-gray-200 outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/40`}
                                                                >
                                                                    <LinkIcon label={link.label} />
                                                                    {link.label}
                                                                </a>
                                                            )
                                                        })}
                                                    </div>
                                                </div>
                                            )}
                                        </span>
                                    </span>
                                </div>
                            )
                        })}

                        {size.carousel && (
                            <>
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-y-0 left-0 z-50 w-10 bg-gradient-to-r from-black from-25% to-transparent"
                                />
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-y-0 right-0 z-50 w-10 bg-gradient-to-l from-black from-25% to-transparent"
                                />
                            </>
                        )}
                    </div>

                    {size.carousel && count > 1 && (
                        <div className="relative z-10 mt-1 flex justify-center gap-1.5" role="group" aria-label={labels.show}>
                            {items.map((item, i) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    aria-label={`${labels.show} ${item.name}`}
                                    aria-current={centerIndex === i}
                                    onClick={() => {
                                        scrollRoleRef.current = i
                                        setHoverActive(i)
                                        setScrollRole(i)
                                    }}
                                    className={`h-1.5 rounded-full outline-none transition-[width,background-color] duration-300 focus-visible:ring-2 focus-visible:ring-white/40 motion-reduce:transition-none ${
                                        centerIndex === i ? 'w-6 bg-white' : 'w-1.5 bg-white/25 hover:bg-white/45'
                                    }`}
                                />
                            ))}
                        </div>
                    )}

                    {/* Desktop Right-Side Editorial Role Panel — cleanly aligned with top rail & stretched badge */}
                    <div
                        className={`lg:absolute lg:top-[50%] lg:-translate-y-1/2 lg:right-2 lg:w-[47%] mt-8 lg:mt-0 transition-opacity duration-500 ${
                            displayedRole
                                ? 'opacity-100 pointer-events-auto'
                                : 'lg:opacity-0 lg:pointer-events-none'
                        }`}
                    >
                        <AnimatePresence mode="wait">
                            {displayedRole && (
                                <motion.div
                                    key={displayedRole.id}
                                    initial={{ opacity: 0, x: 32 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                                    className="w-full"
                                >
                                    {/* Status & Eyebrow */}
                                    <div className="flex items-center gap-2.5 mb-2.5">
                                        <span
                                            className={`w-2 h-2 rounded-full ${
                                                displayedRole.isPresent ? 'animate-pulse' : ''
                                            }`}
                                            style={{ backgroundColor: displayedRole.accentColor }}
                                        />
                                        <span
                                            className="text-[11px] font-mono font-semibold tracking-[0.22em] uppercase"
                                            style={{ color: displayedRole.accentColor }}
                                        >
                                            {displayedRole.eyebrow}
                                        </span>
                                    </div>

                                    {/* Company + Timeline Header Block */}
                                    <div className="border-b border-white/10 pb-4 mb-4">
                                        <h2 className="text-4xl sm:text-5xl lg:text-[3.25rem] font-bold text-white tracking-tight leading-[1.02] mb-2">
                                            {displayedRole.name}
                                        </h2>
                                        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                                            <p className="text-base font-medium text-gray-200">
                                                {displayedRole.role}{' '}
                                                <span className="text-gray-500 font-normal">
                                                    · {displayedRole.employmentType}
                                                </span>
                                            </p>
                                            <p className="text-xs text-gray-400 font-mono tracking-wide whitespace-nowrap">
                                                {displayedRole.period} · {displayedRole.duration}
                                            </p>
                                        </div>
                                        <p className="text-[11px] text-gray-500 font-mono mt-1">
                                            {displayedRole.location}
                                        </p>
                                    </div>

                                    {/* Two Aligned Sections: What I Worked On & What I Learned */}
                                    <div className="space-y-4 mb-5">
                                        <div>
                                            <h3 className="text-[10px] font-mono font-semibold uppercase tracking-[0.24em] text-gray-500 mb-2">
                                                What I Worked On
                                            </h3>
                                            <ul className="space-y-1.5 m-0 p-0 list-none">
                                                {displayedRole.workedOn.map((point) => (
                                                    <li
                                                        key={point}
                                                        className="flex items-start gap-2.5 text-[13px] sm:text-sm text-gray-300 leading-relaxed"
                                                    >
                                                        <span
                                                            aria-hidden="true"
                                                            className="mt-2 w-1.5 h-1.5 rounded-full shrink-0"
                                                            style={{ backgroundColor: displayedRole.accentColor }}
                                                        />
                                                        <span>{point}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        <div>
                                            <h3 className="text-[10px] font-mono font-semibold uppercase tracking-[0.24em] text-gray-500 mb-2">
                                                What I Learned
                                            </h3>
                                            <ul className="space-y-1.5 m-0 p-0 list-none">
                                                {displayedRole.learned.map((takeaway) => (
                                                    <li
                                                        key={takeaway}
                                                        className="flex items-start gap-2.5 text-[13px] sm:text-sm text-gray-400 leading-relaxed"
                                                    >
                                                        <span
                                                            aria-hidden="true"
                                                            className="mt-0.5 text-xs font-mono shrink-0"
                                                            style={{ color: displayedRole.accentColor }}
                                                        >
                                                            →
                                                        </span>
                                                        <span>{takeaway}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>

                                    {/* Stack Tags */}
                                    <div className="flex flex-wrap gap-2">
                                        {displayedRole.tags.map((skill) => (
                                            <span
                                                key={skill}
                                                className="px-3 py-1 rounded-full text-xs font-medium text-gray-200 bg-white/[0.05] border border-white/12 backdrop-blur-sm"
                                            >
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>

            {/* Bottom Rail Timeline Switcher + Micro Caption */}
            <div className="relative z-20 w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 lg:pb-7">
                <div id={`${uid}-caption`} aria-live="polite" className="text-center mb-3 hidden sm:block">
                    <p className="text-xs font-medium text-gray-300">{line1}</p>
                    {line2 && <p className="text-[11px] text-gray-500 mt-0.5">{line2}</p>}
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-4">
                    <div className="flex items-center gap-5 sm:gap-8 overflow-x-auto no-scrollbar">
                        {items.map((item, idx) => {
                            const isCurrent = idx === scrollRole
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
                                    <span>{item.name}</span>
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

                    <div className="hidden sm:block w-36 h-[2px] bg-white/10 rounded-full overflow-hidden">
                        <div
                            ref={progressBarRef}
                            className="h-full w-full origin-left rounded-full transition-colors duration-300"
                            style={{
                                backgroundColor: glowActive.accentColor,
                                transform: 'scaleX(0.04)',
                            }}
                        />
                    </div>
                </div>
            </div>
        </section>
    )
}
