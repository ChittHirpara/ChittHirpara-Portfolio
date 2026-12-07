import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import {
    LazyMotion,
    animate,
    domAnimation,
    m as Motion,
    useInView,
    useMotionValue,
    useReducedMotion,
    useSpring,
    useTransform,
} from 'framer-motion'
import {
    ArrowRight,
    Cable,
    ChartNoAxesColumnIncreasing,
    Cpu,
    FilePen,
    FlaskConical,
    Gauge,
    MousePointer2,
    Play,
    Workflow,
} from 'lucide-react'
import './LabHero.css'

const cn = (...classes) => classes.filter(Boolean).join(' ')

// ───── Shared Isometric Geometry ─────
const ISO_X = 0.866
const ISO_Y = 0.5
const CX = 500
const CY = 500
const RING_FLATTEN = 0.57
const RING_RX = [400, 530]
const ORANGE = '#FF7A2F'
const ARTBOARD = 1000
const EASE = [0.22, 1, 0.36, 1]

const BASE = { half: 168, radius: 40, top: 475, depth: 34 }
const SEAM_GAP = 9
const MID = { half: 151, radius: 36, top: BASE.top - SEAM_GAP - 28, depth: 28 }
const CAP = { half: 101, radius: 28, top: MID.top - 14, depth: 14 }

const round = (n) => Math.round(n * 100) / 100
const clamp01 = (v) => Math.min(1, Math.max(0, v))
const project = (x, y, cx = CX, cy = CY) => [cx + (x - y) * ISO_X, cy + (x + y) * ISO_Y]

const footprint = (half, radius, steps = 14) => {
    const r = Math.min(radius, half)
    const c = half - r
    const corners = [
        [c, c, 0],
        [-c, c, 90],
        [-c, -c, 180],
        [c, -c, 270],
    ]
    const pts = []
    for (const [ox, oy, start] of corners) {
        for (let i = 0; i <= steps; i++) {
            const a = ((start + (90 * i) / steps) * Math.PI) / 180
            pts.push([ox + r * Math.cos(a), oy + r * Math.sin(a)])
        }
    }
    return pts
}

const toPath = (pts) => `M${pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')}Z`

const topPath = (slab, inset = 0, cx = CX, dy = 0) => {
    const half = slab.half - inset
    const radius = Math.max(slab.radius - inset, 1)
    return toPath(footprint(half, radius).map(([x, y]) => project(x, y, cx, slab.top + dy)))
}

const hull = (points) => {
    const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1])
    const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    const build = (list) => {
        const out = []
        for (const p of list) {
            while (out.length >= 2 && cross(out[out.length - 2], out[out.length - 1], p) <= 0) out.pop()
            out.push(p)
        }
        out.pop()
        return out
    }
    return [...build(pts), ...build([...pts].reverse())]
}

const bodyPath = (slab, inset = 0) => {
    const half = slab.half - inset
    const radius = Math.max(slab.radius - inset, 1)
    const outline = footprint(half, radius)
    const upper = outline.map(([x, y]) => project(x, y, CX, slab.top))
    const lower = outline.map(([x, y]) => project(x, y, CX, slab.top + slab.depth))
    return toPath(hull([...upper, ...lower]))
}

const facePoint = (slab, side, u, v) => {
    const { half, top, depth } = slab
    if (side === 'left') {
        const [x, y] = project(-half + 2 * half * u, half, CX, top)
        return [x, y + depth * v]
    }
    const [x, y] = project(half, half - 2 * half * u, CX, top)
    return [x, y + depth * v]
}

const FACE_MATRIX = {
    left: `${ISO_X} ${ISO_Y} 0 1`,
    right: `${ISO_X} ${-ISO_Y} 0 1`,
    top: `${ISO_X} ${ISO_Y} ${-ISO_X} ${ISO_Y}`,
}

const ringPoint = (rx, angleDeg) => {
    const a = (angleDeg * Math.PI) / 180
    return [round(CX + rx * Math.cos(a)), round(CY + rx * RING_FLATTEN * Math.sin(a))]
}

const ringPath = (rx) => {
    const ry = rx * RING_FLATTEN
    return `M${CX + rx} ${CY}A${rx} ${ry} 0 1 1 ${CX - rx} ${CY}A${rx} ${ry} 0 1 1 ${CX + rx} ${CY}Z`
}

// ───── Lab Configuration & Content ─────
const COPY = {
    eyebrow: 'Experimental Labs / R&D Sandbox',
    headline: ['Where wild ideas', 'become living', 'systems'],
    accentWord: 'fast.',
    body: 'My interactive R&D playground for testing AI agent loops, low-latency streaming pipelines, WebGL shaders, and unconventional product experiments.',
    primaryCta: 'Explore Experiments',
    secondaryCta: 'Open Micro-Tools',
}

const METRICS = [
    { value: '4+', label: 'Active prototypes', icon: 'flask' },
    { value: '8x', label: 'Vector compression', icon: 'cpu' },
    { value: '-60%', label: 'Streaming latency', icon: 'gauge' },
]

const MOTION = {
    floatDistance: 10,
    floatSeconds: 6.5,
    tiltDegrees: 3.5,
    ringParallax: 12,
    backdropParallax: 5,
    orbitSeconds: [70, 95],
    orbitOpenOpacity: 0.18,
}

const STAGES = [
    {
        title: 'Signals & Inputs',
        items: ['Prompts', 'Repos', 'Telemetry'],
        apps: ['GitHub', 'Slack', 'Google Drive'],
        icon: 'sources',
        side: 'right',
    },
    {
        title: 'Context & Memory',
        items: ['Vectors', 'AST Graph', 'Docs'],
        apps: ['Notion', 'Google Slides', 'Google Drive'],
        icon: 'context',
        side: 'left',
    },
    {
        title: 'AI Reasoning Core',
        items: ['Agents', 'Evals', 'Synthesis'],
        apps: ['OpenAI', 'Gemini', 'Claude'],
        side: 'right',
        main: true,
    },
    {
        title: 'Motion & Runtime',
        items: ['Streaming', 'WebGL', 'Physics'],
        apps: ['Zapier', 'Slack', 'Airtable'],
        icon: 'automation',
        side: 'left',
    },
    {
        title: 'Shipped Artifacts',
        items: ['Micro-Tools', 'Benchmarks', 'UI'],
        apps: ['Notion', 'Google Sheets', 'Google Analytics'],
        icon: 'outcomes',
        side: 'right',
    },
]

const EXPLODE = {
    spring: { stiffness: 105, damping: 25, mass: 1 },
    gap: 94,
    aiLift: 12,
    topPlateY: 230,
    stagger: 0.05,
    scales: [0.63, 0.62, 0.7, 1.07, 1.06],
}

const STAGE_CARDS = {
    left: { edge: -2, width: 31 },
    right: { edge: 0, width: 29 },
    restInset: 10,
    outward: 2,
    beadSeconds: 1.6,
}

const PLATE_SLABS = [
    { ...BASE, top: BASE.top + 17, depth: 17 },
    { ...BASE, top: BASE.top, depth: 17 },
    MID,
    { ...CAP, top: CAP.top + 7, depth: 7 },
    { ...CAP, top: CAP.top, depth: 7 },
]

const AI_PLATE = 2
const TARGET_TOPS = PLATE_SLABS.map(
    (_, i) => EXPLODE.topPlateY + (PLATE_SLABS.length - 1 - i) * EXPLODE.gap - (i === AI_PLATE ? EXPLODE.aiLift : 0)
)
const TRAVEL = PLATE_SLABS.map((slab, i) => TARGET_TOPS[i] - slab.top)

const plateProgress = (i, p) => {
    const delay = Math.abs(i - AI_PLATE) * EXPLODE.stagger
    return clamp01((p - delay) / (1 - delay))
}
const plateY = (i, p) => TRAVEL[i] * plateProgress(i, p)
const plateScale = (i, p) => 1 + (EXPLODE.scales[i] - 1) * plateProgress(i, p)
const tipOffset = (i) => {
    const { half, radius } = PLATE_SLABS[i]
    return 0.866 * (2 * half - 0.586 * radius) * EXPLODE.scales[i]
}
const tipX = (i, side) => CX + (side === 'right' ? 1 : -1) * tipOffset(i)
const cornerY = (i) => TARGET_TOPS[i] + PLATE_SLABS[i].depth / 2

// ───── Core Mark & Slabs (Dark Obsidian Theme) ─────
const LEAF = 'M11 0H19A3 3 0 0 1 22 3V11A11 11 0 0 1 11 22H3A3 3 0 0 1 0 19V11A11 11 0 0 1 11 0Z'
const TURNS = [0, 90, 180, 270]
const LEAF_OPACITY = [1, 0.9, 0.8, 0.9]

function LabLeaves({ fill, fades = false, stroke }) {
    return (
        <>
            {TURNS.map((turn, i) => (
                <path
                    key={turn}
                    d={LEAF}
                    transform={`rotate(${turn}) translate(-25 -25)`}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={stroke ? 0.6 : undefined}
                    opacity={fades ? LEAF_OPACITY[i] : 1}
                />
            ))}
        </>
    )
}

function FaceMark({ slab, side, u, v, w, h, fill, glow }) {
    const [x, y] = facePoint(slab, side, u, v)
    return (
        <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) matrix(${FACE_MATRIX[side]} 0 0)`}>
            {glow && (
                <rect
                    x={-w / 2 - 2}
                    y={-h / 2 - 3}
                    width={w + 4}
                    height={h + 6}
                    rx={h}
                    fill={fill}
                    filter="url(#n3-blur-sm)"
                    opacity="0.85"
                />
            )}
            <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={fill} />
        </g>
    )
}

function PanelLine({ slab, side, v, from = 0.14, to = 0.86 }) {
    const [x1, y1] = facePoint(slab, side, from, v)
    const [x2, y2] = facePoint(slab, side, to, v)
    return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#A7A298" strokeWidth="0.9" opacity="0.6" />
}

function Fastener({ slab, x, y }) {
    const [px, py] = project(x, y, CX, slab.top)
    return (
        <g transform={`translate(${px.toFixed(2)} ${py.toFixed(2)}) matrix(${FACE_MATRIX.top} 0 0)`}>
            <circle r="6.5" fill="url(#n3-hole)" stroke="#C9C5BB" strokeWidth="1" />
        </g>
    )
}

function SlabBody({ slab }) {
    return (
        <g>
            <path d={bodyPath(slab)} fill="url(#n3-side)" />
            <path d={bodyPath(slab)} fill="url(#n3-side-shade)" />
            <path d={bodyPath(slab)} fill="none" stroke="#CFCBC1" strokeWidth="1" opacity="0.9" />
        </g>
    )
}

function SlabTop({ slab, groove }) {
    return (
        <g>
            <path d={topPath(slab)} fill="url(#n3-bevel)" stroke="#D9D6D0" strokeWidth="1" />
            <path d={topPath(slab, 4.5)} fill="url(#n3-top)" stroke="#FFFFFF" strokeWidth="1" opacity="1" />
            {groove !== undefined && (
                <path d={topPath(slab, groove)} fill="none" stroke="#DAD6CE" strokeWidth="1.2" />
            )}
        </g>
    )
}

const LOGO_SIDE = ['#B24C19', '#C3531C', '#D15A1F', '#DC6022', '#E46525', '#EA6A28']
const LOGO_SCALE = 1.42

function CoreLogo({ x, y }) {
    const plane = (lift) => `translate(${x} ${y - lift}) matrix(${FACE_MATRIX.top} 0 0) scale(${LOGO_SCALE})`
    const top = LOGO_SIDE.length
    return (
        <g>
            <g transform={`${plane(0)} translate(2.4 2.4)`} opacity="0.24" filter="url(#n3-blur-sm)">
                <LabLeaves fill="#6E6556" />
            </g>
            {LOGO_SIDE.map((fill, k) => (
                <g key={fill} transform={plane(k)}>
                    <LabLeaves fill={fill} />
                </g>
            ))}
            <g transform={plane(top)}>
                <rect x="-27" y="-27" width="54" height="54" fill="url(#n3-logo-top)" clipPath="url(#n3-mark-clip)" />
                <LabLeaves fill="none" stroke="#FFD3B4" />
            </g>
        </g>
    )
}

function CoreDefs() {
    return (
        <defs>
            <linearGradient id="n3-side" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#F3F1EB" />
                <stop offset="0.46" stopColor="#E9E6DF" />
                <stop offset="0.5" stopColor="#DAD6CD" />
                <stop offset="1" stopColor="#E3DFD7" />
            </linearGradient>
            <linearGradient id="n3-side-shade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0.45" stopColor="#7C7566" stopOpacity="0" />
                <stop offset="1" stopColor="#7C7566" stopOpacity="0.18" />
            </linearGradient>
            <linearGradient id="n3-bevel" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#FFFFFF" />
                <stop offset="1" stopColor="#E6E2DA" />
            </linearGradient>
            <linearGradient id="n3-top" x1="0.1" y1="0" x2="0.9" y2="1">
                <stop offset="0" stopColor="#FFFFFF" />
                <stop offset="1" stopColor="#F2EFE9" />
            </linearGradient>
            <linearGradient id="n3-inlay" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#EFEBE4" />
                <stop offset="1" stopColor="#FFFFFF" />
            </linearGradient>
            <linearGradient id="n3-seam" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#FFC59F" />
                <stop offset="0.5" stopColor={ORANGE} />
                <stop offset="1" stopColor="#FFA470" />
            </linearGradient>
            <linearGradient id="n3-slot" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#5F5A52" />
                <stop offset="1" stopColor="#8E897F" />
            </linearGradient>
            <linearGradient id="n3-logo-top" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#FFB07C" />
                <stop offset="0.55" stopColor="#FF8442" />
                <stop offset="1" stopColor="#FF6E24" />
            </linearGradient>
            <clipPath id="n3-mark-clip">
                <LabLeaves fill="#000" />
            </clipPath>
            <radialGradient id="n3-hole" cx="0.5" cy="0.4" r="0.7">
                <stop offset="0" stopColor="#D9D5CC" />
                <stop offset="1" stopColor="#F3F1EB" />
            </radialGradient>
            <filter id="n3-blur-sm" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="3.5" />
            </filter>
            <filter id="n3-blur-glow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="9.5" />
            </filter>
            <filter id="n3-blur-spill" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="20" />
            </filter>
        </defs>
    )
}

function CoreObject(props) {
    const seam = {
        half: MID.half - 2,
        radius: MID.radius - 2,
        top: MID.top + MID.depth - 1,
        depth: SEAM_GAP + 1,
    }
    const spillDy = BASE.top - MID.top
    return (
        <svg viewBox="0 0 1000 1000" role="img" aria-label="Interactive R&D lab core" {...props}>
            <CoreDefs />
            <SlabBody slab={BASE} />
            <SlabTop slab={BASE} groove={10} />
            <PanelLine slab={BASE} side="left" v={0.3} />
            <PanelLine slab={BASE} side="right" v={0.3} />
            <FaceMark slab={BASE} side="right" u={0.5} v={0.62} w={4.5} h={4.5} fill="url(#n3-slot)" />
            <FaceMark slab={BASE} side="right" u={0.58} v={0.62} w={4.5} h={4.5} fill="url(#n3-slot)" />
            <FaceMark slab={BASE} side="right" u={0.66} v={0.62} w={4.5} h={4.5} fill="url(#n3-slot)" />
            <FaceMark slab={BASE} side="left" u={0.32} v={0.62} w={4.5} h={4.5} fill="url(#n3-slot)" />
            <FaceMark slab={BASE} side="left" u={0.4} v={0.62} w={4.5} h={4.5} fill="url(#n3-slot)" />

            <g className="n3-seam-pulse">
                <path d={topPath(MID, 4, CX, spillDy)} fill={ORANGE} opacity="0.34" filter="url(#n3-blur-spill)" />
                <path d={bodyPath(seam)} fill={ORANGE} opacity="0.72" filter="url(#n3-blur-glow)" />
            </g>
            <path d={bodyPath(seam)} fill="url(#n3-seam)" />

            <SlabBody slab={MID} />
            <SlabTop slab={MID} groove={11} />
            <PanelLine slab={MID} side="left" v={0.78} />
            <PanelLine slab={MID} side="right" v={0.78} />
            <FaceMark slab={MID} side="left" u={0.62} v={0.42} w={34} h={7.5} fill="url(#n3-slot)" />
            <FaceMark slab={MID} side="left" u={0.34} v={0.42} w={5} h={5} fill="url(#n3-slot)" />
            <FaceMark slab={MID} side="left" u={0.42} v={0.42} w={5} h={5} fill="url(#n3-slot)" />
            <FaceMark slab={MID} side="right" u={0.44} v={0.42} w={5} h={5} fill="url(#n3-slot)" />
            <FaceMark slab={MID} side="right" u={0.52} v={0.42} w={5} h={5} fill="url(#n3-slot)" />
            <FaceMark slab={MID} side="right" u={0.68} v={0.42} w={22} h={4.5} fill="url(#n3-slot)" />
            <g className="n3-seam-pulse">
                <FaceMark slab={MID} side="left" u={0.2} v={0.42} w={7} h={2.6} fill={ORANGE} glow />
            </g>

            <Fastener slab={MID} x={0} y={-MID.half + 28} />
            <Fastener slab={MID} x={-MID.half + 28} y={0} />
            <Fastener slab={MID} x={MID.half - 28} y={0} />
            <Fastener slab={MID} x={0} y={MID.half - 28} />

            <SlabBody slab={CAP} />
            <SlabTop slab={CAP} />
            <path d={topPath(CAP, 19)} fill="url(#n3-inlay)" stroke="#DDD9D1" strokeWidth="1.2" />
            <path d={topPath(CAP, 20.5)} fill="none" stroke="#FFFFFF" strokeWidth="1" opacity="0.9" />
            <CoreLogo x={CX} y={CAP.top} />
        </svg>
    )
}

function CoreShadow(props) {
    const floor = { ...BASE, top: BASE.top + BASE.depth + 30 }
    return (
        <svg viewBox="0 0 1000 1000" aria-hidden {...props}>
            <defs>
                <filter id="n3-blur-lg" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="28" />
                </filter>
                <filter id="n3-blur-md" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="10" />
                </filter>
            </defs>
            <path d={topPath(floor, -18)} fill={ORANGE} opacity="0.14" filter="url(#n3-blur-lg)" />
            <path d={topPath(floor, 4)} fill="#000000" opacity="0.7" filter="url(#n3-blur-md)" />
        </svg>
    )
}

const BACKDROP_NODES = [
    [118, 132],
    [318, 82],
    [690, 96],
    [884, 188],
    [936, 470],
    [70, 512],
    [150, 858],
    [850, 846],
]

function DepthBackdrop(props) {
    return (
        <svg viewBox="0 0 1000 1000" aria-hidden {...props}>
            <defs>
                <linearGradient id="n3-glass" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#ffffff" stopOpacity="0.12" />
                    <stop offset="1" stopColor="#ffffff" stopOpacity="0.02" />
                </linearGradient>
            </defs>
            <g fill="url(#n3-glass)" stroke="#2e3342" strokeWidth="1" opacity="0.45">
                <rect width="290" height="250" rx="22" transform="matrix(0.866 -0.5 0 1 232 300)" />
                <rect width="290" height="250" rx="22" transform="matrix(0.866 0.5 0 1 520 150)" />
            </g>
            <g fill="#222530" stroke="#474d5f" strokeWidth="1">
                {BACKDROP_NODES.map(([x, y], i) => (
                    <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 4 : 3} opacity="0.75" />
                ))}
            </g>
        </svg>
    )
}

const DOTS = Array.from({ length: 26 }, (_, i) => {
    const a = (i * 137.5 * Math.PI) / 180
    const r = 160 + ((i * 53) % 340)
    return [
        round(CX + r * Math.cos(a) * 1.02),
        round(CY + r * Math.sin(a) * RING_FLATTEN * 1.6),
        0.8 + (i % 3) * 0.5,
    ]
})

function TechnicalBackdrop(props) {
    return (
        <svg viewBox="0 0 1000 1000" aria-hidden {...props}>
            <defs>
                <linearGradient id="n3-axis-v" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#4b5263" stopOpacity="0" />
                    <stop offset="0.5" stopColor="#4b5263" stopOpacity="0.45" />
                    <stop offset="1" stopColor="#4b5263" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="n3-axis-h" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#4b5263" stopOpacity="0" />
                    <stop offset="0.5" stopColor="#4b5263" stopOpacity="0.6" />
                    <stop offset="1" stopColor="#4b5263" stopOpacity="0" />
                </linearGradient>
            </defs>
            <rect x={CX - 0.5} y="110" width="1" height="780" fill="url(#n3-axis-v)" />
            <rect x="70" y={CY - 0.5} width="860" height="1" fill="url(#n3-axis-h)" />
            <g fill="#52586b">
                {DOTS.map(([x, y, r], i) => (
                    <circle key={i} cx={x} cy={y} r={r} opacity={0.35 + (i % 4) * 0.12} />
                ))}
            </g>
            <g stroke="#4b5263" strokeWidth="1" opacity="0.55">
                {[
                    [212, 292],
                    [790, 690],
                    [860, 430],
                    [150, 560],
                ].map(([x, y]) => (
                    <path key={`${x}-${y}`} d={`M${x - 5} ${y}h10M${x} ${y - 5}v10`} />
                ))}
            </g>
        </svg>
    )
}

// ───── Exploded Core ─────
const SKIRT = [0, 4, 0, 10, 10]

function Plate({ index, progress, children }) {
    const y = useTransform(progress, (v) => plateY(index, v))
    const scale = useTransform(progress, (v) => plateScale(index, v))
    const apart = useTransform(progress, (v) => plateProgress(index, v))
    const shadow = useTransform(apart, (v) => v * 0.45)

    const slab = PLATE_SLABS[index]
    const skirt = SKIRT[index]

    return (
        <Motion.g style={{ y, scale }}>
            {index > 0 && (
                <Motion.path
                    d={topPath(slab, -6, CX, slab.depth + 34)}
                    fill="#000000"
                    filter="url(#n3-blur-spill)"
                    style={{ opacity: shadow }}
                />
            )}
            {skirt > 0 && (
                <Motion.g style={{ opacity: apart }}>
                    <SlabBody slab={{ ...slab, top: slab.top + slab.depth - 1, depth: skirt + 1 }} />
                </Motion.g>
            )}
            {children}
        </Motion.g>
    )
}

function PlateNumber({ slab, n, main = false }) {
    const k = slab.half * 0.56
    const [x, y] = project(k, k, CX, slab.top)
    const plane = `matrix(${FACE_MATRIX.top} 0 0) rotate(-45)`
    const label = String(n).padStart(2, '0')
    const text = {
        textAnchor: 'middle',
        dominantBaseline: 'central',
        fontSize: 25,
        fontWeight: 500,
        letterSpacing: 2.5,
    }
    return (
        <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`} aria-hidden>
            <text {...text} transform={`translate(0 0.9) ${plane}`} fill="#FFFFFF" opacity="0.95">
                {label}
            </text>
            <text {...text} transform={plane} fill={main ? '#FF7A2F' : '#A9A49A'}>
                {label}
            </text>
        </g>
    )
}

function AiEmphasis({ progress }) {
    const on = useTransform(progress, (v) => clamp01((v - 0.5) / 0.4))
    const rim = useTransform(on, (v) => v * 0.95)
    const halo = useTransform(on, (v) => v * 0.6)
    const spill = useTransform(halo, (v) => v * 0.45)

    return (
        <g transform={`translate(${CX} ${MID.top}) matrix(${FACE_MATRIX.top} 0 0)`}>
            <Motion.circle r="86" fill={ORANGE} filter="url(#n3-blur-spill)" style={{ opacity: spill }} />
            <Motion.circle r="56" fill="none" stroke={ORANGE} strokeWidth="1.5" style={{ opacity: rim }} />
            <Motion.circle r="38" fill="none" stroke={ORANGE} strokeWidth="1" strokeDasharray="3 6" style={{ opacity: halo }} />
            <Motion.circle r="9" fill={ORANGE} style={{ opacity: rim }} />
        </g>
    )
}

function ExplodedCore({ progress, ...props }) {
    const strongGlow = useTransform(progress, (v) => clamp01((v - 0.4) / 0.5) * 0.72)
    const seam = {
        half: MID.half - 2,
        radius: MID.radius - 2,
        top: MID.top + MID.depth - 1,
        depth: SEAM_GAP + 1,
    }
    const inlay = (slab) => (
        <>
            <path d={topPath(slab, 19)} fill="url(#n3-inlay)" stroke="#DDD9D1" strokeWidth="1.2" />
            <path d={topPath(slab, 20.5)} fill="none" stroke="#FFFFFF" strokeWidth="1" opacity="0.9" />
        </>
    )

    return (
        <svg viewBox="0 0 1000 1000" aria-hidden {...props}>
            <CoreDefs />

            <Plate index={0} progress={progress}>
                <SlabBody slab={PLATE_SLABS[0]} />
                <SlabTop slab={PLATE_SLABS[0]} groove={10} />
                <PlateNumber slab={PLATE_SLABS[0]} n={1} />
                <FaceMark slab={BASE} side="right" u={0.5} v={0.62} w={4.5} h={4.5} fill="url(#n3-slot)" />
                <FaceMark slab={BASE} side="right" u={0.58} v={0.62} w={4.5} h={4.5} fill="url(#n3-slot)" />
                <FaceMark slab={BASE} side="right" u={0.66} v={0.62} w={4.5} h={4.5} fill="url(#n3-slot)" />
                <FaceMark slab={BASE} side="left" u={0.32} v={0.62} w={4.5} h={4.5} fill="url(#n3-slot)" />
                <FaceMark slab={BASE} side="left" u={0.4} v={0.62} w={4.5} h={4.5} fill="url(#n3-slot)" />
            </Plate>

            <Plate index={1} progress={progress}>
                <SlabBody slab={PLATE_SLABS[1]} />
                <SlabTop slab={PLATE_SLABS[1]} groove={10} />
                <PlateNumber slab={PLATE_SLABS[1]} n={2} />
                <PanelLine slab={BASE} side="left" v={0.3} />
                <PanelLine slab={BASE} side="right" v={0.3} />
            </Plate>

            <Plate index={AI_PLATE} progress={progress}>
                <g className="n3-seam-pulse">
                    <path d={topPath(MID, 4, CX, BASE.top - MID.top)} fill={ORANGE} opacity="0.32" filter="url(#n3-blur-spill)" />
                    <path d={bodyPath(seam)} fill={ORANGE} opacity="0.7" filter="url(#n3-blur-glow)" />
                </g>
                <Motion.path d={bodyPath(seam)} fill={ORANGE} filter="url(#n3-blur-glow)" style={{ opacity: strongGlow }} />
                <path d={bodyPath(seam)} fill="url(#n3-seam)" />
                <SlabBody slab={MID} />
                <SlabTop slab={MID} groove={11} />
                <PlateNumber slab={MID} n={3} main />
                <PanelLine slab={MID} side="left" v={0.78} />
                <PanelLine slab={MID} side="right" v={0.78} />
                <FaceMark slab={MID} side="left" u={0.62} v={0.42} w={34} h={7.5} fill="url(#n3-slot)" />
                <FaceMark slab={MID} side="left" u={0.34} v={0.42} w={5} h={5} fill="url(#n3-slot)" />
                <FaceMark slab={MID} side="left" u={0.42} v={0.42} w={5} h={5} fill="url(#n3-slot)" />
                <FaceMark slab={MID} side="right" u={0.44} v={0.42} w={5} h={5} fill="url(#n3-slot)" />
                <FaceMark slab={MID} side="right" u={0.52} v={0.42} w={5} h={5} fill="url(#n3-slot)" />
                <FaceMark slab={MID} side="right" u={0.68} v={0.42} w={22} h={4.5} fill="url(#n3-slot)" />
                <g className="n3-seam-pulse">
                    <FaceMark slab={MID} side="left" u={0.2} v={0.42} w={7} h={2.6} fill={ORANGE} glow />
                </g>
                <Fastener slab={MID} x={0} y={-MID.half + 28} />
                <Fastener slab={MID} x={-MID.half + 28} y={0} />
                <Fastener slab={MID} x={MID.half - 28} y={0} />
                <Fastener slab={MID} x={0} y={MID.half - 28} />
                <AiEmphasis progress={progress} />
            </Plate>

            <Plate index={3} progress={progress}>
                <SlabBody slab={PLATE_SLABS[3]} />
                <SlabTop slab={PLATE_SLABS[3]} />
                {inlay(PLATE_SLABS[3])}
                <PlateNumber slab={PLATE_SLABS[3]} n={4} />
            </Plate>

            <Plate index={4} progress={progress}>
                <SlabBody slab={PLATE_SLABS[4]} />
                <SlabTop slab={PLATE_SLABS[4]} />
                {inlay(CAP)}
                <CoreLogo x={CX} y={CAP.top} />
            </Plate>
        </svg>
    )
}

// ───── Orbits & Glowing Amber Crystals ─────
function OrbitalSystem(props) {
    return (
        <svg viewBox="0 0 1000 1000" aria-hidden {...props}>
            <g fill="none" stroke="#303646" strokeWidth="1.05">
                <ellipse cx={CX} cy={CY} rx={RING_RX[0]} ry={RING_RX[0] * RING_FLATTEN} opacity="0.85" />
                <ellipse cx={CX} cy={CY} rx={RING_RX[1]} ry={RING_RX[1] * RING_FLATTEN} opacity="0.65" />
            </g>
        </svg>
    )
}

const ORBIT_NODES = [
    { ring: 0, angle: 20, size: 7 },
    { ring: 0, angle: 110, size: 5.5 },
    { ring: 0, angle: 200, size: 8 },
    { ring: 0, angle: 290, size: 6 },
    { ring: 1, angle: 60, size: 6 },
    { ring: 1, angle: 132, size: 8 },
    { ring: 1, angle: 204, size: 5.5 },
    { ring: 1, angle: 276, size: 7 },
    { ring: 1, angle: 348, size: 6.5 },
]

function Crystal({ size }) {
    return (
        <g filter="url(#n3-crystal-shadow)">
            <circle r={size * 1.7} fill="url(#n3-crystal-halo)" />
            <circle r={size} fill="url(#n3-crystal-body)" />
            <circle r={size} fill="url(#n3-crystal-refract)" />
            <circle r={size - 0.5} fill="none" stroke="url(#n3-crystal-rim)" strokeWidth="1" />
            <ellipse
                cx={-size * 0.32}
                cy={-size * 0.4}
                rx={size * 0.36}
                ry={size * 0.2}
                transform={`rotate(-30 ${-size * 0.32} ${-size * 0.4})`}
                fill="#FFFFFF"
                opacity="0.95"
            />
            <circle cx={size * 0.34} cy={-size * 0.5} r={Math.max(0.7, size * 0.07)} fill="#FFFFFF" opacity="0.85" />
        </g>
    )
}

function Particles({ half, animateMotion, paused = false, ...props }) {
    const ref = useRef(null)
    const clipId = `n3-clip-${half}`

    useEffect(() => {
        const svg = ref.current
        if (!svg) return
        if (paused) svg.pauseAnimations?.()
        else svg.unpauseAnimations?.()
    }, [paused])

    return (
        <svg ref={ref} viewBox="0 0 1000 1000" aria-hidden {...props}>
            <defs>
                <clipPath id={clipId}>
                    {half === 'back' ? (
                        <rect x="-200" y="-200" width="1400" height={CY + 200} />
                    ) : (
                        <rect x="-200" y={CY} width="1400" height="700" />
                    )}
                </clipPath>
                <linearGradient id="n3-crystal-body" x1="0.15" y1="0.1" x2="0.85" y2="0.95">
                    <stop offset="0" stopColor="#FFE7D8" stopOpacity="0.95" />
                    <stop offset="0.5" stopColor="#FFA56E" stopOpacity="0.9" />
                    <stop offset="1" stopColor="#F2661F" stopOpacity="0.98" />
                </linearGradient>
                <radialGradient id="n3-crystal-refract" cx="0.6" cy="0.78" r="0.45">
                    <stop offset="0" stopColor="#FFF4EC" stopOpacity="0.88" />
                    <stop offset="1" stopColor="#FFF4EC" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="n3-crystal-rim" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
                    <stop offset="1" stopColor="#C94F12" stopOpacity="0.65" />
                </linearGradient>
                <radialGradient id="n3-crystal-halo" cx="0.5" cy="0.5" r="0.5">
                    <stop offset="0.45" stopColor="#FF7A2F" stopOpacity="0.34" />
                    <stop offset="1" stopColor="#FF7A2F" stopOpacity="0" />
                </radialGradient>
                <filter id="n3-crystal-shadow" x="-80%" y="-80%" width="260%" height="260%">
                    <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FF7A2F" floodOpacity="0.35" />
                </filter>
            </defs>

            <g clipPath={`url(#${clipId})`}>
                {ORBIT_NODES.map((node, i) => {
                    const rx = RING_RX[node.ring]
                    const [x, y] = ringPoint(rx, node.angle)
                    const dur = MOTION.orbitSeconds[node.ring]
                    const reverse = node.ring === 1
                    const start = node.angle / 360
                    const begin = -dur * (reverse ? 1 - start : start)

                    return (
                        <g key={i} transform={animateMotion ? undefined : `translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
                            <Crystal size={node.size} />
                            {animateMotion && (
                                <animateMotion
                                    dur={`${dur}s`}
                                    begin={`${begin}s`}
                                    repeatCount="indefinite"
                                    path={ringPath(rx)}
                                    {...(reverse && { keyPoints: '1;0', keyTimes: '0;1', calcMode: 'linear' })}
                                />
                            )}
                        </g>
                    )
                })}
            </g>
        </svg>
    )
}

// ───── Stack App Brand Logos (Adjusted for Dark Cards) ─────
function AirtableLogo(props) {
    return (
        <svg viewBox="0 0 256 215" aria-hidden {...props}>
            <path
                fill="#ffbf00"
                d="M114.259 2.701L18.86 42.176c-5.305 2.195-5.25 9.73.089 11.847l95.797 37.989a35.54 35.54 0 0 0 26.208 0l95.799-37.99c5.337-2.115 5.393-9.65.086-11.846L141.442 2.7a35.55 35.55 0 0 0-27.183 0"
            />
            <path
                fill="#26b5f8"
                d="M136.35 112.757v94.902c0 4.514 4.55 7.605 8.746 5.942l106.748-41.435a6.39 6.39 0 0 0 4.035-5.941V71.322c0-4.514-4.551-7.604-8.747-5.941l-106.748 41.434a6.39 6.39 0 0 0-4.035 5.942"
            />
            <path
                fill="#ed3049"
                d="m111.423 117.654l-31.68 15.296l-3.217 1.555L9.65 166.548C5.411 168.593 0 165.504 0 160.795V71.72c0-1.704.874-3.175 2.046-4.283a7.3 7.3 0 0 1 1.618-1.213c1.598-.959 3.878-1.215 5.816-.448l101.41 40.18c5.155 2.045 5.56 9.268.533 11.697"
            />
        </svg>
    )
}

function ClaudeLogo(props) {
    return (
        <svg viewBox="0 0 256 257" aria-hidden {...props}>
            <path
                fill="#e28364"
                d="m50.228 170.321l50.357-28.257l.843-2.463l-.843-1.361h-2.462l-8.426-.518l-28.775-.778l-24.952-1.037l-24.175-1.296l-6.092-1.297L0 125.796l.583-3.759l5.12-3.434l7.324.648l16.202 1.101l24.304 1.685l17.629 1.037l26.118 2.722h4.148l.583-1.685l-1.426-1.037l-1.101-1.037l-25.147-17.045l-27.22-18.017l-14.258-10.37l-7.713-5.25l-3.888-4.925l-1.685-10.758l7-7.713l9.397.649l2.398.648l9.527 7.323l20.35 15.75L94.817 91.9l3.889 3.24l1.555-1.102l.195-.777l-1.75-2.917l-14.453-26.118l-15.425-26.572l-6.87-11.018l-1.814-6.61c-.648-2.723-1.102-4.991-1.102-7.778l7.972-10.823L71.42 0l10.63 1.426l4.472 3.888l6.61 15.101l10.694 23.786l16.591 32.34l4.861 9.592l2.592 8.879l.973 2.722h1.685v-1.556l1.36-18.211l2.528-22.36l2.463-28.776l.843-8.1l4.018-9.722l7.971-5.25l6.222 2.981l5.12 7.324l-.713 4.73l-3.046 19.768l-5.962 30.98l-3.889 20.739h2.268l2.593-2.593l10.499-13.934l17.628-22.036l7.778-8.749l9.073-9.657l5.833-4.601h11.018l8.1 12.055l-3.628 12.443l-11.342 14.388l-9.398 12.184l-13.48 18.147l-8.426 14.518l.778 1.166l2.01-.194l30.46-6.481l16.462-2.982l19.637-3.37l8.88 4.148l.971 4.213l-3.5 8.62l-20.998 5.184l-24.628 4.926l-36.682 8.685l-.454.324l.519.648l16.526 1.555l7.065.389h17.304l32.21 2.398l8.426 5.574l5.055 6.805l-.843 5.184l-12.962 6.611l-17.498-4.148l-40.83-9.721l-14-3.5h-1.944v1.167l11.666 11.406l21.387 19.314l26.767 24.887l1.36 6.157l-3.434 4.86l-3.63-.518l-23.526-17.693l-9.073-7.972l-20.545-17.304h-1.36v1.814l4.73 6.935l25.017 37.59l1.296 11.536l-1.814 3.76l-6.481 2.268l-7.13-1.297l-14.647-20.544l-15.1-23.138l-12.185-20.739l-1.49.843l-7.194 77.448l-3.37 3.953l-7.778 2.981l-6.48-4.925l-3.436-7.972l3.435-15.749l4.148-20.544l3.37-16.333l3.046-20.285l1.815-6.74l-.13-.454l-1.49.194l-15.295 20.999l-23.267 31.433l-18.406 19.702l-4.407 1.75l-7.648-3.954l.713-7.064l4.277-6.286l25.47-32.405l15.36-20.092l9.917-11.6l-.065-1.686h-.583L44.07 198.125l-12.055 1.555l-5.185-4.86l.648-7.972l2.463-2.593l20.35-13.999z"
            />
        </svg>
    )
}

function GeminiLogo(props) {
    return (
        <svg viewBox="0 0 16 16" aria-hidden {...props}>
            <path
                fill="#60a5fa"
                d="M15 8.014A7.457 7.457 0 0 0 8.014 15h-.028A7.456 7.456 0 0 0 1 8.014v-.028A7.456 7.456 0 0 0 7.986 1h.028A7.457 7.457 0 0 0 15 7.986z"
            />
        </svg>
    )
}

function GithubLogo(props) {
    return (
        <svg viewBox="0 0 256 250" aria-hidden {...props}>
            <path
                fill="#e5e7eb"
                d="M128.001 0C57.317 0 0 57.307 0 128.001c0 56.554 36.676 104.535 87.535 121.46c6.397 1.185 8.746-2.777 8.746-6.158c0-3.052-.12-13.135-.174-23.83c-35.61 7.742-43.124-15.103-43.124-15.103c-5.823-14.795-14.213-18.73-14.213-18.73c-11.613-7.944.876-7.78.876-7.78c12.853.902 19.621 13.19 19.621 13.19c11.417 19.568 29.945 13.911 37.249 10.64c1.149-8.272 4.466-13.92 8.127-17.116c-28.431-3.236-58.318-14.212-58.318-63.258c0-13.975 5-25.394 13.188-34.358c-1.329-3.224-5.71-16.242 1.24-33.874c0 0 10.749-3.44 35.21 13.121c10.21-2.836 21.16-4.258 32.038-4.307c10.878.049 21.837 1.47 32.066 4.307c24.431-16.56 35.165-13.12 35.165-13.12c6.967 17.63 2.584 30.65 1.255 33.873c8.207 8.964 13.173 20.383 13.173 34.358c0 49.163-29.944 59.988-58.447 63.157c4.591 3.972 8.682 11.762 8.682 23.704c0 17.126-.148 30.91-.148 35.126c0 3.407 2.304 7.398 8.792 6.14C219.37 232.5 256 184.537 256 128.002C256 57.307 198.691 0 128.001 0z"
            />
        </svg>
    )
}

function GoogleAnalyticsLogo(props) {
    return (
        <svg viewBox="0 0 256 284" aria-hidden {...props}>
            <path
                fill="#f9ab00"
                d="M256.003 247.933a35.224 35.224 0 0 1-39.376 35.161c-18.044-2.67-31.266-18.371-30.826-36.606V36.845C185.365 18.591 198.62 2.881 216.687.24a35.22 35.22 0 0 1 39.316 35.16z"
            />
            <path
                fill="#e37400"
                d="M35.101 213.193c19.386 0 35.101 15.716 35.101 35.101c0 19.386-15.715 35.101-35.101 35.101S0 267.68 0 248.295s15.715-35.102 35.101-35.102m92.358-106.387c-19.477 1.068-34.59 17.406-34.137 36.908v94.285c0 25.588 11.259 41.122 27.755 44.433a35.16 35.16 0 0 0 42.146-34.56V142.089a35.22 35.22 0 0 0-35.764-35.282"
            />
        </svg>
    )
}

function GoogleDriveLogo(props) {
    const uid = useId().replace(/[^\w-]/g, '')
    return (
        <svg viewBox="0 0 256 238" aria-hidden {...props}>
            <defs>
                <linearGradient id={`${uid}a`} x1="86.924%" x2="7.63%" y1="94.294%" y2="45.952%">
                    <stop offset="9%" stopColor="#ffe921" />
                    <stop offset="100%" stopColor="#fec700" />
                </linearGradient>
                <linearGradient id={`${uid}b`} x1="99.538%" x2="23.437%" y1="93.901%" y2="54.033%">
                    <stop offset="15%" stopColor="#a9a8ff" />
                    <stop offset="33%" stopColor="#6d97ff" />
                    <stop offset="48%" stopColor="#3186ff" />
                </linearGradient>
                <linearGradient id={`${uid}c`} x1="87.128%" x2="-.639%" y1="51.518%" y2="93.078%">
                    <stop offset="55%" stopColor="#0ebc5f" />
                    <stop offset="85%" stopColor="#78c9ff" />
                </linearGradient>
                <path
                    id={`${uid}d`}
                    d="M77.303 29.27c22.531-39.026 78.863-39.027 101.394 0l69.373 120.158c22.531 39.027-5.633 87.81-50.698 87.81H58.628c-45.065 0-73.23-48.783-50.698-87.81z"
                />
            </defs>
            <mask id={`${uid}m`} fill="#fff">
                <use href={`#${uid}d`} />
            </mask>
            <g mask={`url(#${uid}m)`}>
                <path
                    fill={`url(#${uid}a)`}
                    d="M341.719 295.937H200.166l-29.293-50.735l70.777-122.589z"
                    transform="translate(-42.87 -58.67)"
                />
                <path
                    fill={`url(#${uid}b)`}
                    d="m0 295.916l100.069-173.325v.003l-29.282 50.723h58.57l70.783 122.596l-200.138.001z"
                    transform="translate(-42.87 -58.67)"
                />
                <path
                    fill={`url(#${uid}c)`}
                    d="m170.881 0l70.781 122.6l-29.286 50.726H70.812z"
                    transform="translate(-42.87 -58.67)"
                />
            </g>
        </svg>
    )
}

function GoogleSheetsLogo(props) {
    return (
        <svg viewBox="0 0 74 100" aria-hidden {...props}>
            <path
                fill="#0f9d58"
                d="M45.398 1.43H7.867c-3.643 0-6.623 2.98-6.623 6.624v83.893c0 3.642 2.98 6.623 6.623 6.623h57.4c3.643 0 6.624-2.98 6.624-6.623V27.923L56.436 16.884z"
            />
            <path
                fill="#f1f1f1"
                d="M18.905 48.896v32.012H54.23V48.896zM34.36 76.493H23.321v-5.52h11.038zm0-8.831H23.321v-5.52h11.038zm0-8.831H23.321v-5.52h11.038zm15.454 17.662H38.775v-5.52h11.038zm0-8.831H38.775v-5.52h11.038zm0-8.831H38.775v-5.52h11.038z"
            />
            <path fill="#87ceac" d="M45.398 1.43V21.3a6.62 6.62 0 0 0 6.623 6.623h19.87z" />
        </svg>
    )
}

function GoogleSlidesLogo(props) {
    return (
        <svg viewBox="0 0 73 100" aria-hidden {...props}>
            <path
                fill="#f4b400"
                d="M44.823 0h-38.1C3.026 0 0 3.026 0 6.723v85.165c0 3.697 3.026 6.723 6.723 6.723h58.27c3.699 0 6.724-3.026 6.724-6.723V26.894L56.03 15.688z"
            />
            <path
                fill="#f1f1f1"
                d="M50.426 44.823H21.291a3.37 3.37 0 0 0-3.362 3.362V77.32a3.37 3.37 0 0 0 3.362 3.362h29.135a3.37 3.37 0 0 0 3.362-3.362V48.185a3.37 3.37 0 0 0-3.362-3.362m-1.12 25.774H22.412V54.909h26.894z"
            />
            <path fill="#fada80" d="M44.823 0v20.17a6.72 6.72 0 0 0 6.724 6.724h20.17z" />
        </svg>
    )
}

function NotionLogo(props) {
    return (
        <svg viewBox="0 0 256 268" aria-hidden {...props}>
            <path
                fill="#ffffff"
                d="M16.092 11.538L164.09.608c18.179-1.56 22.85-.508 34.28 7.801l47.243 33.282C253.406 47.414 256 48.975 256 55.207v182.527c0 11.439-4.155 18.205-18.696 19.24L65.44 267.378c-10.913.517-16.11-1.043-21.825-8.327L8.826 213.814C2.586 205.487 0 199.254 0 191.97V29.726c0-9.352 4.155-17.153 16.092-18.188"
            />
            <path
                fill="#111318"
                d="M69.327 52.22c-14.033.945-17.216 1.159-25.186-5.323L23.876 30.778c-2.06-2.086-1.026-4.69 4.163-5.207l142.274-10.395c11.947-1.043 18.17 3.12 22.842 6.758l24.401 17.68c1.043.525 3.638 3.637.517 3.637L71.146 52.095zm-16.36 183.954V81.222c0-6.767 2.077-9.887 8.3-10.413L230.02 60.93c5.724-.517 8.31 3.12 8.31 9.879v153.917c0 6.767-1.044 12.49-10.387 13.008l-161.487 9.361c-9.343.517-13.489-2.594-13.489-10.921M212.377 89.53c1.034 4.681 0 9.362-4.681 9.897l-7.783 1.542v114.404c-6.758 3.637-12.981 5.715-18.18 5.715c-8.308 0-10.386-2.604-16.609-10.396l-50.898-80.079v77.476l16.1 3.646s0 9.362-12.989 9.362l-35.814 2.077c-1.043-2.086 0-7.284 3.63-8.318l9.351-2.595V109.823l-12.98-1.052c-1.044-4.68 1.55-11.439 8.826-11.965l38.426-2.585l52.958 81.113v-71.76l-13.498-1.552c-1.043-5.733 3.111-9.896 8.3-10.404z"
            />
        </svg>
    )
}

function OpenaiLogo(props) {
    return (
        <svg viewBox="0 0 256 260" aria-hidden {...props}>
            <path
                fill="#f3f4f6"
                d="M239.184 106.203a64.72 64.72 0 0 0-5.576-53.103C219.452 28.459 191 15.784 163.213 21.74A65.586 65.586 0 0 0 52.096 45.22a64.72 64.72 0 0 0-43.23 31.36c-14.31 24.602-11.061 55.634 8.033 76.74a64.67 64.67 0 0 0 5.525 53.102c14.174 24.65 42.644 37.324 70.446 31.36a64.72 64.72 0 0 0 48.754 21.744c28.481.025 53.714-18.361 62.414-45.481a64.77 64.77 0 0 0 43.229-31.36c14.137-24.558 10.875-55.423-8.083-76.483m-97.56 136.338a48.4 48.4 0 0 1-31.105-11.255l1.535-.87l51.67-29.825a8.6 8.6 0 0 0 4.247-7.367v-72.85l21.845 12.636c.218.111.37.32.409.563v60.367c-.056 26.818-21.783 48.545-48.601 48.601M37.158 197.93a48.35 48.35 0 0 1-5.781-32.589l1.534.921l51.722 29.826a8.34 8.34 0 0 0 8.441 0l63.181-36.425v25.221a.87.87 0 0 1-.358.665l-52.335 30.184c-23.257 13.398-52.97 5.431-66.404-17.803M23.549 85.38a48.5 48.5 0 0 1 25.58-21.333v61.39a8.29 8.29 0 0 0 4.195 7.316l62.874 36.272l-21.845 12.636a.82.82 0 0 1-.767 0L41.353 151.53c-23.211-13.454-31.171-43.144-17.804-66.405zm179.466 41.695l-63.08-36.63L161.73 77.86a.82.82 0 0 1 .768 0l52.233 30.184a48.6 48.6 0 0 1-7.316 87.635v-61.391a8.54 8.54 0 0 0-4.4-7.213m21.742-32.69l-1.535-.922l-51.619-30.081a8.39 8.39 0 0 0-8.492 0L99.98 99.808V74.587a.72.72 0 0 1 .307-.665l52.233-30.133a48.652 48.652 0 0 1 72.236 50.391zM88.061 139.097l-21.845-12.585a.87.87 0 0 1-.41-.614V65.685a48.652 48.652 0 0 1 79.757-37.346l-1.535.87l-51.67 29.825a8.6 8.6 0 0 0-4.246 7.367zm11.868-25.58L128.067 97.3l28.188 16.218v32.434l-28.086 16.218l-28.188-16.218z"
            />
        </svg>
    )
}

function SalesforceLogo(props) {
    return (
        <svg viewBox="0 0 256 180" aria-hidden {...props}>
            <path
                fill="#00a1e0"
                d="M106.553 19.651c8.248-8.594 19.731-13.924 32.43-13.924c16.883 0 31.612 9.414 39.455 23.389a54.5 54.5 0 0 1 22.3-4.74c30.449 0 55.134 24.9 55.134 55.615c0 30.719-24.685 55.62-55.134 55.62a54.7 54.7 0 0 1-10.86-1.083c-6.908 12.321-20.07 20.645-35.178 20.645a40.1 40.1 0 0 1-17.632-4.058c-7.002 16.47-23.316 28.019-42.33 28.019c-19.8 0-36.674-12.529-43.152-30.1c-2.83.602-5.763.915-8.772.915c-23.574 0-42.686-19.308-42.686-43.13a43.2 43.2 0 0 1 21.345-37.36a49.4 49.4 0 0 1-4.088-19.727C17.385 22.336 39.626.128 67.06.128c16.106 0 30.42 7.658 39.494 19.523"
            />
        </svg>
    )
}

function SlackLogo(props) {
    return (
        <svg viewBox="0 0 256 256" aria-hidden {...props}>
            <path
                fill="#e01e5a"
                d="M53.841 161.32c0 14.832-11.987 26.82-26.819 26.82S.203 176.152.203 161.32c0-14.831 11.987-26.818 26.82-26.818H53.84zm13.41 0c0-14.831 11.987-26.818 26.819-26.818s26.819 11.987 26.819 26.819v67.047c0 14.832-11.987 26.82-26.82 26.82c-14.83 0-26.818-11.988-26.818-26.82z"
            />
            <path
                fill="#36c5f0"
                d="M94.07 53.638c-14.832 0-26.82-11.987-26.82-26.819S79.239 0 94.07 0s26.819 11.987 26.819 26.819v26.82zm0 13.613c14.832 0 26.819 11.987 26.819 26.819s-11.987 26.819-26.82 26.819H26.82C11.987 120.889 0 108.902 0 94.069c0-14.83 11.987-26.818 26.819-26.818z"
            />
            <path
                fill="#2eb67d"
                d="M201.55 94.07c0-14.832 11.987-26.82 26.818-26.82s26.82 11.988 26.82 26.82s-11.988 26.819-26.82 26.819H201.55zm-13.41 0c0 14.832-11.988 26.819-26.82 26.819c-14.831 0-26.818-11.987-26.818-26.82V26.82C134.502 11.987 146.489 0 161.32 0s26.819 11.987 26.819 26.819z"
            />
            <path
                fill="#ecb22e"
                d="M161.32 201.55c14.832 0 26.82 11.987 26.82 26.818s-11.988 26.82-26.82 26.82c-14.831 0-26.818-11.988-26.818-26.82V201.55zm0-13.41c-14.831 0-26.818-11.988-26.818-26.82c0-14.831 11.987-26.818 26.819-26.818h67.25c14.832 0 26.82 11.987 26.82 26.819s-11.988 26.819-26.82 26.819z"
            />
        </svg>
    )
}

function ZapierLogo(props) {
    return (
        <svg viewBox="0 0 256 256" aria-hidden {...props}>
            <path
                fill="#FF4A00"
                d="M128.08 0c7.231.013 14.343.624 21.256 1.78V76.3l52.831-52.696a128.425 128.425 0 0 1 16.34 13.789a128.468 128.468 0 0 1 13.84 16.312L179.513 106.4h74.715A127.58 127.58 0 0 1 256 127.587v.173c0 7.226-.613 14.306-1.772 21.2H179.5l52.847 52.682a129.615 129.615 0 0 1-13.824 16.312h-.015a128.254 128.254 0 0 1-16.326 13.789l-52.846-52.696v74.52a130.321 130.321 0 0 1-21.243 1.781h-.186a130.26 130.26 0 0 1-21.23-1.78v-74.52l-52.831 52.695a128.401 128.401 0 0 1-30.18-30.1L76.5 148.96H1.785A126.984 126.984 0 0 1 0 127.72v-.371c.012-1.875.135-4.166.311-6.536l.055-.713c.522-6.671 1.419-13.7 1.419-13.7H76.5L23.666 53.705a126.265 126.265 0 0 1 13.81-16.286l.026-.026a127.746 127.746 0 0 1 16.344-13.789L106.677 76.3V1.78A130.278 130.278 0 0 1 127.933 0h.147Zm-.013 95.76h-.122a76.718 76.718 0 0 0-27.034 4.902a76.662 76.662 0 0 0-4.915 26.952v.12a76.383 76.383 0 0 0 4.927 26.951a76.608 76.608 0 0 0 27.022 4.902h.122c9.51 0 18.617-1.74 27.022-4.902a76.146 76.146 0 0 0 4.915-26.952v-.12c0-9.484-1.747-18.57-4.915-26.951a76.614 76.614 0 0 0-27.022-4.902Z"
            />
        </svg>
    )
}

const APP_LOGOS = {
    Slack: SlackLogo,
    GitHub: GithubLogo,
    Salesforce: SalesforceLogo,
    'Google Slides': GoogleSlidesLogo,
    Notion: NotionLogo,
    'Google Drive': GoogleDriveLogo,
    Zapier: ZapierLogo,
    Airtable: AirtableLogo,
    OpenAI: OpenaiLogo,
    Gemini: GeminiLogo,
    Claude: ClaudeLogo,
    'Google Sheets': GoogleSheetsLogo,
    'Google Analytics': GoogleAnalyticsLogo,
}

const STAGE_ICONS = {
    sources: Cable,
    context: FilePen,
    automation: Workflow,
    outcomes: ChartNoAxesColumnIncreasing,
}

function AppLogos({ stage, tiles, className }) {
    return (
        <div className={cn('n3-stage-apps flex shrink-0 items-center', tiles ? 'gap-[0.45em]' : 'gap-[0.3em]', className)}>
            {stage.apps.map((app) => {
                const Logo = APP_LOGOS[app]
                return tiles ? (
                    <span
                        key={app}
                        className="grid size-[2.15em] place-items-center rounded-[0.6em] border border-white/10 bg-white/[0.06] shadow-[0_1px_2px_rgba(0,0,0,0.4)]"
                    >
                        <Logo className="size-[1.2em]" />
                    </span>
                ) : (
                    <Logo key={app} className="size-[1.4em]" />
                )
            })}
            <span className="sr-only">Uses {stage.apps.join(', ')}</span>
        </div>
    )
}

function StageCardBody({ index }) {
    const stage = STAGES[index]
    const main = Boolean(stage.main)
    const Icon = stage.icon ? STAGE_ICONS[stage.icon] : null

    return (
        <div className="grid grid-cols-[1.35em_minmax(0,1fr)_auto] items-start gap-x-[0.5em]">
            <span className="col-start-1 row-start-1 flex h-[1.64em] items-center text-[0.8em] font-medium tabular-nums text-gray-400">
                {String(index + 1).padStart(2, '0')}
            </span>
            <div
                className={cn(
                    'col-start-2 row-start-1 flex flex-wrap items-baseline justify-between gap-x-[0.6em]',
                    main && 'col-span-2'
                )}
            >
                <p className="text-[1.05em] leading-[1.25] font-semibold tracking-[-0.015em] text-white md:whitespace-nowrap">
                    {stage.title}
                </p>
                {main && (
                    <span className="shrink-0 text-[0.72em] font-semibold tracking-[0.12em] text-[#ff7a2f] uppercase">
                        Main layer
                    </span>
                )}
            </div>

            {Icon && (
                <span className="col-start-1 row-start-2 mt-[0.4em] flex h-[1.276em] items-center">
                    <Icon className="size-[1.25em] text-[#ff7a2f]" strokeWidth={1.7} aria-hidden />
                </span>
            )}
            <div className={cn('col-start-2 row-start-2 mt-[0.4em]', main && 'col-span-2')}>
                <p className="text-[0.88em] leading-[1.45] text-gray-400">{stage.items.join(' · ')}</p>
                {main && <AppLogos stage={stage} tiles className="mt-[0.75em] justify-end" />}
            </div>

            {!main && <AppLogos stage={stage} tiles={false} className="col-start-3 row-span-2 row-start-1 self-center" />}
        </div>
    )
}

const pct = (n) => `${(n / ARTBOARD) * 100}%`
const cardDirection = (index) => (STAGES[index].side === 'left' ? -1 : 1)

function StageCard({ index, progress, open, lit, onHover }) {
    const opacity = useTransform(progress, [0.35, 0.9], [0, 1])
    const x = useTransform(
        progress,
        [0, 1],
        [-cardDirection(index) * STAGE_CARDS.restInset, cardDirection(index) * STAGE_CARDS.outward]
    )

    const stage = STAGES[index]
    const { edge, width } = STAGE_CARDS[stage.side]
    const left = stage.side === 'left' ? edge : 100 - edge - width

    return (
        <li
            style={{ top: pct(cornerY(index)), left: `${left}%`, width: `${width}%` }}
            className="absolute -translate-y-1/2"
        >
            <Motion.div
                style={{ opacity, x }}
                onPointerEnter={(e) => {
                    if (e.pointerType === 'mouse') onHover(index)
                }}
                onPointerLeave={() => onHover(null)}
                className={cn(
                    'n3-stage-card px-[0.9em] py-[0.85em]',
                    open && 'pointer-events-auto',
                    lit && 'n3-stage-card-lit'
                )}
            >
                <StageCardBody index={index} />
            </Motion.div>
        </li>
    )
}

function StageCards({ progress, open, hovered, onHover }) {
    return (
        <ul
            aria-label="Lab architecture layers"
            aria-hidden={!open}
            className="pointer-events-none absolute inset-0 m-0 hidden list-none p-0 text-[clamp(10px,1.7cqw,15px)] md:block"
        >
            {STAGES.map((stage, i) => (
                <StageCard
                    key={stage.title}
                    index={i}
                    progress={progress}
                    open={open}
                    lit={hovered === i}
                    onHover={onHover}
                />
            ))}
        </ul>
    )
}

const lineEnds = (plate, card, side) => {
    const dir = side === 'right' ? 1 : -1
    return { plateX: plate + dir * 7, nodeX: card - dir * 10 }
}

function StageConnector({ plate, card, y, side, index, main, lit, active, progress, className }) {
    const show = useTransform(progress, [0.55, 0.9], [0, 1])
    const t = useMotionValue(0)
    const beadX = useTransform(t, (k) => {
        const ends = lineEnds(plate, card, side)
        return ends.nodeX + (ends.plateX - ends.nodeX) * k
    })
    const beadOpacity = useTransform([t, show], ([k, s]) => s * Math.sin(Math.PI * k))
    const { plateX, nodeX } = lineEnds(plate, card, side)

    useEffect(() => {
        if (!active) return
        const controls = animate(t, [0, 1], {
            duration: STAGE_CARDS.beadSeconds,
            ease: 'easeInOut',
            repeat: Infinity,
            repeatDelay: 1.4,
            delay: 0.5 + index * 0.25,
        })
        return () => {
            controls.stop()
            t.set(0)
        }
    }, [active, index, t])

    return (
        <Motion.svg aria-hidden viewBox={`0 0 ${ARTBOARD} ${ARTBOARD}`} style={{ opacity: show }} className={className}>
            <line x1={plateX} x2={nodeX} y1={y} y2={y} stroke="#3f4556" strokeWidth="1" />
            <Motion.line
                x1={plateX}
                x2={nodeX}
                y1={y}
                y2={y}
                stroke={ORANGE}
                strokeWidth="1.25"
                initial={false}
                animate={{ opacity: lit ? 0.95 : 0 }}
                transition={{ duration: 0.25 }}
            />
            <circle cx={plateX} cy={y} r="2.6" fill="#6b7280" />
            <Motion.circle
                cx={nodeX}
                cy={y}
                r={main ? 10 : 8}
                fill={ORANGE}
                initial={false}
                animate={{ opacity: lit || main ? 0.28 : 0.14 }}
                transition={{ duration: 0.25 }}
            />
            <circle cx={nodeX} cy={y} r="3.6" fill={ORANGE} />
            <Motion.circle cx={beadX} cy={y} r="2.6" fill={ORANGE} style={{ opacity: beadOpacity }} />
        </Motion.svg>
    )
}

function StageConnectors({ progress, active, hovered }) {
    return (
        <div className="pointer-events-none absolute inset-0 hidden md:block">
            {STAGES.map((stage, i) => {
                const { edge, width } = STAGE_CARDS[stage.side]
                const cardEdge = stage.side === 'left' ? (edge + width) * 10 : (100 - edge - width) * 10
                return (
                    <StageConnector
                        key={stage.title}
                        plate={tipX(i, stage.side)}
                        card={cardEdge}
                        y={cornerY(i)}
                        side={stage.side}
                        index={i}
                        main={Boolean(stage.main)}
                        lit={hovered === i}
                        active={active}
                        progress={progress}
                        className="pointer-events-none absolute inset-0 size-full overflow-visible"
                    />
                )
            })}
        </div>
    )
}

function StageList({ reduce }) {
    return (
        <Motion.ul
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.5, ease: EASE }}
            aria-label="Lab architecture layers"
            className="m-0 grid list-none grid-cols-1 gap-2.5 p-0 text-[13px] sm:grid-cols-2 md:hidden"
        >
            {STAGES.map((stage, i) => (
                <li key={stage.title} className="n3-stage-card px-[1.05em] py-[0.95em]">
                    <StageCardBody index={i} />
                </li>
            ))}
        </Motion.ul>
    )
}

const subscribeToVisibility = (onChange) => {
    document.addEventListener('visibilitychange', onChange)
    return () => document.removeEventListener('visibilitychange', onChange)
}
const isPageVisible = () => !document.hidden
const isPageVisibleOnServer = () => true

function ParallaxLayer({ x, y, reach, children }) {
    const tx = useTransform(x, (v) => v * reach)
    const ty = useTransform(y, (v) => v * reach)
    return (
        <Motion.div style={{ x: tx, y: ty }} className="pointer-events-none absolute inset-0">
            {children}
        </Motion.div>
    )
}

function Tilted({ rotateX, rotateY, children }) {
    return (
        <div className="pointer-events-none absolute inset-0 [perspective:1400px]">
            <Motion.div style={{ rotateX, rotateY }} className="absolute inset-0">
                <div className="n3-float absolute inset-0">{children}</div>
            </Motion.div>
        </div>
    )
}

function CoreVisual() {
    const [open, setOpen] = useState(false)
    const [hovered, setHovered] = useState(null)
    const hasOpenedOnce = useRef(false)
    const visualRef = useRef(null)

    const reduce = useReducedMotion() ?? false
    const onScreen = useInView(visualRef, { initial: true, margin: '40px' })
    const pageVisible = useSyncExternalStore(subscribeToVisibility, isPageVisible, isPageVisibleOnServer)

    const px = useMotionValue(0)
    const py = useMotionValue(0)
    const x = useSpring(px, { stiffness: 55, damping: 18, mass: 0.9 })
    const y = useSpring(py, { stiffness: 55, damping: 18, mass: 0.9 })
    const rotateY = useTransform(x, (v) => v * MOTION.tiltDegrees)

    const target = useMotionValue(0)
    const progress = useSpring(target, reduce ? { duration: 0.01 } : EXPLODE.spring)

    const rotateX = useTransform([y, progress], ([v, p]) => v * -MOTION.tiltDegrees + p * 4)
    const restOpacity = useTransform(progress, [0, 0.04], [1, 0])
    const explodedOpacity = useTransform(progress, [0, 0.03], [0, 1])
    const shadowOpacity = useTransform(progress, [0, 1], [1, 0.55])
    const orbitOpacity = useTransform(progress, [0, 0.6], [1, MOTION.orbitOpenOpacity])
    const hintOpacity = useTransform(progress, [0, 0.25], [1, 0])

    const beadsPaused = !onScreen || !pageVisible

    // Continuous auto-cycle: quick initial open -> stay open 5s -> close 2.2s -> open 5s
    useEffect(() => {
        if (reduce) {
            const id = requestAnimationFrame(() => setOpen(true))
            return () => cancelAnimationFrame(id)
        }
        if (!onScreen || !pageVisible || hovered !== null) return

        const delay = open ? 5000 : hasOpenedOnce.current ? 2200 : 450
        const timer = setTimeout(() => {
            hasOpenedOnce.current = true
            setOpen((prev) => !prev)
        }, delay)

        return () => clearTimeout(timer)
    }, [open, hovered, onScreen, pageVisible, reduce])

    useEffect(() => {
        target.set(open ? 1 : 0)
    }, [open, target])

    const handlePointerMove = (e) => {
        if (reduce || e.pointerType !== 'mouse') return
        const box = e.currentTarget.getBoundingClientRect()
        px.set(((e.clientX - box.left) / box.width - 0.5) * 2)
        py.set(((e.clientY - box.top) / box.height - 0.5) * 2)
    }

    const handlePointerLeave = () => {
        px.set(0)
        py.set(0)
    }

    const handleCardHover = (index) => {
        setHovered(index)
        if (index !== null && !reduce) setOpen(true)
    }

    return (
        <LazyMotion features={domAnimation}>
            <>
                <div
                    ref={visualRef}
                    onPointerMove={handlePointerMove}
                    onPointerLeave={handlePointerLeave}
                    className="n3-enter @container relative -my-[6%] -ml-[12.5%] aspect-square w-[125%] max-w-none md:mx-auto md:my-0 md:w-full md:max-w-[840px] lg:mx-0 lg:w-[104%] lg:max-w-none"
                >
                    <div className="absolute inset-0">
                        <div aria-hidden className="n3-halo pointer-events-none absolute inset-[6%]" />

                        <div className="n3-fade-edge absolute inset-0">
                            <ParallaxLayer x={x} y={y} reach={-MOTION.backdropParallax}>
                                <DepthBackdrop className="absolute inset-0 size-full overflow-visible" />
                                <TechnicalBackdrop className="absolute inset-0 size-full overflow-visible" />
                            </ParallaxLayer>
                        </div>

                        <ParallaxLayer x={x} y={y} reach={MOTION.ringParallax}>
                            <Motion.div style={{ opacity: orbitOpacity }} className="absolute inset-0">
                                <OrbitalSystem className="absolute inset-0 size-full overflow-visible" />
                                <Particles
                                    half="back"
                                    animateMotion={!reduce}
                                    paused={beadsPaused}
                                    className="absolute inset-0 size-full overflow-visible"
                                />
                            </Motion.div>
                        </ParallaxLayer>

                        <Motion.div style={{ opacity: shadowOpacity }} className="absolute inset-0">
                            <CoreShadow className="pointer-events-none absolute inset-0 size-full overflow-visible" />
                        </Motion.div>

                        <Tilted rotateX={rotateX} rotateY={rotateY}>
                            <Motion.div style={{ opacity: restOpacity }} className="absolute inset-0">
                                <CoreObject className="absolute inset-0 size-full overflow-visible" />
                            </Motion.div>
                            <Motion.div style={{ opacity: explodedOpacity }} className="absolute inset-0">
                                <ExplodedCore progress={progress} className="absolute inset-0 size-full overflow-visible" />
                            </Motion.div>
                            <StageConnectors
                                progress={progress}
                                active={open && !reduce && onScreen && pageVisible}
                                hovered={hovered}
                            />
                        </Tilted>

                        <ParallaxLayer x={x} y={y} reach={MOTION.ringParallax}>
                            <Motion.div style={{ opacity: orbitOpacity }} className="absolute inset-0">
                                <Particles
                                    half="front"
                                    animateMotion={!reduce}
                                    paused={beadsPaused}
                                    className="absolute inset-0 size-full overflow-visible"
                                />
                            </Motion.div>
                        </ParallaxLayer>

                        <Tilted rotateX={rotateX} rotateY={rotateY}>
                            <StageCards progress={progress} open={open} hovered={hovered} onHover={handleCardHover} />
                        </Tilted>
                    </div>

                    <Motion.p
                        aria-hidden
                        style={{ opacity: hintOpacity }}
                        className="pointer-events-none absolute top-[84%] left-1/2 m-0 flex -translate-x-1/2 items-center gap-1.5 text-[12px] tracking-[0.06em] whitespace-nowrap text-gray-400"
                    >
                        <MousePointer2 className="size-3.5 text-[#ff7a2f]" strokeWidth={1.8} />
                        <span className="[@media(hover:none)]:hidden">Hover core to inspect layers</span>
                        <span className="hidden [@media(hover:none)]:inline">Tap core to inspect layers</span>
                    </Motion.p>

                    <button
                        type="button"
                        aria-expanded={open}
                        aria-label="Toggle lab architecture layers"
                        onClick={() => {
                            hasOpenedOnce.current = true
                            setOpen((v) => !v)
                        }}
                        className="absolute top-[30%] left-[22%] h-[44%] w-[56%] cursor-pointer rounded-[3rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff7a2f]"
                    />
                </div>
                <StageList reduce={reduce} />
            </>
        </LazyMotion>
    )
}

function FlipLabel({ children, className }) {
    return (
        <span className="n3-flip-box">
            <span className={cn('n3-flip-face', className)}>{children}</span>
            <span aria-hidden className={cn('n3-flip-face n3-flip-back', className)}>
                {children}
            </span>
        </span>
    )
}

const METRIC_ICONS = { flask: FlaskConical, cpu: Cpu, gauge: Gauge }
const rise = (delay) => ({ style: { animationDelay: `${delay}s` } })

function HeroCopy() {
    const scrollTo = (id) => (e) => {
        e.preventDefault()
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    }

    return (
        <div className="flex flex-col justify-center">
            <p
                {...rise(0.08)}
                className="n3-rise flex items-center gap-3 text-[11px] font-medium tracking-[0.26em] text-gray-400 uppercase"
            >
                <span aria-hidden className="n3-dot size-2 rounded-full bg-[#ff7a2f]" />
                {COPY.eyebrow}
            </p>

            <h1 id="n3-title" {...rise(0.16)} className="n3-rise n3-h1 mt-7 font-bold text-white">
                {COPY.headline.map((line, i) => (
                    <span key={line} className="block">
                        {line}
                        {i === COPY.headline.length - 1 && (
                            <span
                                className="font-light text-[#ff7a2f] italic"
                                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                            >
                                {' '}
                                {COPY.accentWord}
                            </span>
                        )}
                    </span>
                ))}
            </h1>

            <p {...rise(0.28)} className="n3-rise mt-7 max-w-[31rem] text-[16px] leading-[1.65] text-gray-400 lg:text-[18px]">
                {COPY.body}
            </p>

            <div {...rise(0.38)} className="n3-rise mt-9 flex flex-wrap items-center gap-3.5">
                <a
                    href="#experiments"
                    onClick={scrollTo('experiments')}
                    className="n3-flip inline-flex h-13 items-center rounded-full bg-[#ff7a2f] px-7 text-[15px] font-semibold text-white shadow-[0_12px_28px_-10px_rgba(255,122,47,0.6)] transition-shadow hover:shadow-[0_14px_34px_-8px_rgba(255,122,47,0.75)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:h-14"
                >
                    <FlipLabel className="gap-2.5">
                        {COPY.primaryCta}
                        <ArrowRight className="size-4" strokeWidth={2} aria-hidden />
                    </FlipLabel>
                </a>
                <a
                    href="#micro-tools"
                    onClick={scrollTo('micro-tools')}
                    className="n3-flip inline-flex h-13 items-center rounded-full border border-white/15 bg-white/[0.04] px-6 text-[15px] font-medium text-white backdrop-blur-md transition-colors hover:border-white/30 hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff7a2f] sm:h-14"
                >
                    <FlipLabel className="gap-3">
                        <span className="grid size-5 place-items-center rounded-full border border-white/40">
                            <Play className="size-2.5 fill-current" strokeWidth={0} aria-hidden />
                        </span>
                        {COPY.secondaryCta}
                    </FlipLabel>
                </a>
            </div>

            <dl {...rise(0.52)} className="n3-rise mt-10 grid grid-cols-3 gap-y-4 sm:flex sm:items-stretch lg:mt-16">
                {METRICS.map(({ value, label, icon }, i) => {
                    const Icon = METRIC_ICONS[icon]
                    return (
                        <div
                            key={label}
                            className={cn(
                                'flex flex-col items-start gap-1.5 pr-2 sm:flex-row sm:items-center sm:gap-3 sm:pr-8',
                                i > 0 && 'border-l border-white/10 pl-3 sm:pl-8'
                            )}
                        >
                            <Icon className="size-6 sm:size-7 shrink-0 text-gray-300" strokeWidth={1.35} aria-hidden />
                            <div>
                                <dd className="text-[14px] sm:text-[15px] leading-5 font-semibold text-white">
                                    {value}
                                </dd>
                                <dt className="text-[11px] sm:text-[12px] leading-4 sm:leading-5 text-gray-500">
                                    {label}
                                </dt>
                            </div>
                        </div>
                    )
                })}
            </dl>
        </div>
    )
}

// ───── Interactive Diamond Floor Grid ─────
const CELL = { w: 84, h: 48 }

function FloorGrid({ id, stroke = '#272a36', strokeWidth = 0.8, ...props }) {
    return (
        <svg aria-hidden width="100%" height="100%" {...props}>
            <defs>
                <pattern id={id} width={CELL.w} height={CELL.h} patternUnits="userSpaceOnUse">
                    <path
                        d={`M0 ${CELL.h / 2}L${CELL.w / 2} 0L${CELL.w} ${CELL.h / 2}M0 ${CELL.h / 2}L${CELL.w / 2} ${CELL.h}L${CELL.w} ${CELL.h / 2}`}
                        fill="none"
                        stroke={stroke}
                        strokeWidth={strokeWidth}
                    />
                </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${id})`} />
        </svg>
    )
}

const SPOT = 340

function HeroFloor() {
    const ref = useRef(null)
    const spotRef = useRef(null)
    const litRef = useRef(null)

    useEffect(() => {
        const el = ref.current
        const spot = spotRef.current
        const lit = litRef.current
        const section = el?.parentElement
        if (!el || !spot || !lit || !section) return

        const resize = new ResizeObserver(([entry]) => {
            lit.style.width = `${entry.contentRect.width}px`
            lit.style.height = `${entry.contentRect.height}px`
        })
        resize.observe(section)

        let frame = 0
        const handlePointerMove = (e) => {
            if (e.pointerType !== 'mouse') return
            cancelAnimationFrame(frame)
            frame = requestAnimationFrame(() => {
                const box = section.getBoundingClientRect()
                const x = e.clientX - box.left - SPOT / 2
                const y = e.clientY - box.top - SPOT / 2
                spot.style.transform = `translate3d(${x}px, ${y}px, 0)`
                lit.style.transform = `translate3d(${-x}px, ${-y}px, 0)`
                el.dataset.spot = 'on'
            })
        }
        const handlePointerLeave = () => {
            cancelAnimationFrame(frame)
            el.dataset.spot = 'off'
        }

        section.addEventListener('pointermove', handlePointerMove)
        section.addEventListener('pointerleave', handlePointerLeave)

        return () => {
            cancelAnimationFrame(frame)
            resize.disconnect()
            section.removeEventListener('pointermove', handlePointerMove)
            section.removeEventListener('pointerleave', handlePointerLeave)
        }
    }, [])

    return (
        <div ref={ref} aria-hidden data-spot="off" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            <FloorGrid id="n3-floor-cell" className="n3-floor absolute inset-0" />
            <div ref={spotRef} style={{ width: SPOT, height: SPOT }} className="n3-floor-spot">
                <div ref={litRef} className="n3-floor-lit">
                    <FloorGrid id="n3-floor-cell-lit" stroke="#FF7A2F" strokeWidth={1.1} className="block size-full" />
                </div>
            </div>
        </div>
    )
}

export default function LabHero() {
    return (
        <div className="n3-root n3-bg w-full text-white antialiased">
            <section id="top" aria-labelledby="n3-title" className="n3-hero relative isolate overflow-x-clip">
                <HeroFloor />
                <div className="n3-frame relative z-10 mx-auto grid max-w-360 items-center gap-6 pt-4 pb-12 sm:pt-6 lg:min-h-[inherit] lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12 lg:py-10 xl:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] xl:gap-16">
                    <HeroCopy />
                    <CoreVisual />
                </div>
            </section>
        </div>
    )
}
