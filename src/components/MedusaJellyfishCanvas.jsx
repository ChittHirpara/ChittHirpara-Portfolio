import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const DUR = 25
const ARMS = 8
const LINKS_PER_ARM = 28
const BUBBLE_COUNT = 90

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const mix = (a, b, t) => a + (b - a) * t
const ease = (t) => t * t * (3 - 2 * t)
const hash = (n) => {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
    return s - Math.floor(s)
}

// Continuous 25s tour choreography — keeps machine centered in the section with zero offscreen clipping
const TR = {
    py: [
        [0, -0.35],
        [2.6, 0.08],
        [22.1, 0.08],
        [24.0, 0.22],
        [25, -0.35],
    ],
    tilt: [
        [0, 0.22],
        [2.6, 0],
        [22.1, 0],
        [23.5, 0.24],
        [25, 0.22],
    ],
    roll: [
        [0, -0.14],
        [2.6, 0],
        [22.1, 0],
        [23.5, 0.14],
        [25, -0.14],
    ],
    curl: [
        [0, 0.35],
        [1.5, 0.45],
        [3.0, 0.96],
        [21.9, 0.96],
        [23.2, 0.42],
        [25, 0.35],
    ],
    jet: [
        [0, 1],
        [1.7, 1],
        [2.5, 0],
        [21.9, 0],
        [22.4, 1],
        [25, 1],
    ],
    dist: [
        [0, 12.6],
        [2.7, 13.4],
        [3.4, 13.4],
        [4.3, 8.8],
        [5.6, 8.8],
        [6.5, 12.6],
        [9.3, 12.6],
        [10.1, 13.6],
        [12.1, 13.6],
        [12.9, 11.4],
        [14.9, 11.4],
        [15.9, 15.8],
        [20.3, 15.8],
        [21.0, 13.4],
        [25, 12.6],
    ],
    az: [
        [0, 0.55],
        [2.7, 0],
        [3.4, 0],
        [4.3, -0.58],
        [5.6, -0.16],
        [6.5, 0.3],
        [9.3, -0.28],
        [10.1, 0.5],
        [12.1, 0.72],
        [12.9, 0],
        [14.9, 0.3],
        [15.9, 0],
        [22.0, 0],
        [23.3, 0.35],
        [25, 0.55],
    ],
    turn: [
        [15.9, 0],
        [20.4, 5.76],
        [21.4, 6.2832],
        [25, 6.2832],
    ],
    el: [
        [0, 0.14],
        [2.7, 0.08],
        [5.6, 0.1],
        [6.5, 0.32],
        [9.3, 0.28],
        [10.1, 0.12],
        [12.1, 0.1],
        [12.9, -0.75],
        [14.9, -0.66],
        [15.9, 0.12],
        [22.0, 0.12],
        [25, 0.14],
    ],
    ty: [
        [0, -0.15],
        [2.7, -0.18],
        [3.4, -0.18],
        [4.3, 0.35],
        [5.6, 0.35],
        [6.5, 0.68],
        [9.3, 0.68],
        [10.1, -0.2],
        [12.1, -0.2],
        [12.9, -0.25],
        [14.9, -0.25],
        [15.9, 0.12],
        [20.3, 0.12],
        [21.0, -0.15],
        [25, -0.15],
    ],
    tx: [
        [0, 0],
        [3.4, 0],
        [4.3, 0.28],
        [5.6, 0.28],
        [6.5, 0],
        [10.1, -0.55],
        [12.1, -0.55],
        [12.9, 0],
    ],
    optic: [
        [3.5, 0],
        [4.4, 1],
        [5.3, 1],
        [5.9, 0],
    ],
    petal: [
        [5.8, 0],
        [6.7, 0.92],
        [9.2, 0.92],
        [10.0, 0],
        [15.9, 0],
        [16.9, 0.6],
        [19.4, 0.6],
        [20.5, 0],
    ],
    pump: [
        [6.7, 0],
        [7.8, 1],
        [9.1, 1],
        [9.9, 0],
        [15.9, 0],
        [16.9, 1],
        [19.4, 1],
        [20.5, 0],
    ],
    apart: [
        [10.0, 0],
        [10.9, 1],
        [11.8, 1],
        [12.5, 0],
    ],
    siphon: [
        [12.9, 0],
        [13.7, 1],
        [14.7, 1],
        [15.4, 0],
    ],
    expl: [
        [15.9, 0],
        [17.3, 1],
        [19.2, 1],
        [20.6, 0],
    ],
}

const SECT = [
    { t: 0, m: 'JETTING', s: 'PULSE 1.8 HZ · WAKE ACTIVE', b: 'HERO', lab: null, on: ['WAKE'] },
    { t: 2.6, m: 'HOLDING', s: 'STATION KEEPING', b: 'HERO', lab: null },
    { t: 3.3, m: 'OPTICS OPEN', s: 'GEAR RING · SAPPHIRE LENS', b: 'OPTICS', lab: 'optic' },
    { t: 5.7, m: 'BELL OPEN', s: '8 PETALS · 92% OPEN', b: 'BELL', lab: 'bell' },
    { t: 7.5, m: 'PUMP OUT', s: 'REACTOR CORE · SPINNING', b: 'PUMP', lab: 'pump' },
    { t: 9.9, m: 'ARM R2 APART', s: '14 OF 28 LINKS SEPARATED', b: 'ARM R2', lab: 'arm' },
    { t: 12.7, m: 'SIPHON OPEN', s: '3 SLEEVES · 6 NOZZLE FLAPS', b: 'SIPHON', lab: 'siphon' },
    { t: 15.8, m: 'TEARDOWN', s: '224 LINKS · FULL EXPLODE', b: 'TEARDOWN', lab: 'all', det: true, on: ['LABELS', 'EXPLODED', 'TURNTABLE'] },
    { t: 19.3, m: 'REASSEMBLY', s: 'RETURNING TO LOCK', b: 'TEARDOWN', lab: null, on: ['TURNTABLE'] },
    { t: 21.0, m: 'HOLDING', s: 'SEALED HERO POSE', b: 'HERO', lab: null },
    { t: 22.0, m: 'THRUST PULSE', s: 'DOUBLE JET CYCLE', b: 'HERO', lab: null, on: ['WAKE'] },
]

const LABELS = {
    optic: [
        ['optRim', 'IR RIM', '18 LEDS · 840 NM', 15, -5],
        ['optIris', 'IRIS', '8 BLADES · OPENS', 16, 1],
        ['optLens', 'OUTER LENS', 'SAPPHIRE · 40M', 16, 7],
        ['petal', 'OPTIC SOCKET', 'Ø 44 MM · SEALED', -19, 5],
    ],
    bell: [
        ['petal', 'BELL PETAL', '8 OF 8 · FRESNEL', 16, -7],
        ['pump', 'PUMP CORE', 'REACTOR RING', -18, -5],
    ],
    pump: [
        ['pump', 'PUMP CORE', '7 PISTONS · SPIN', 16, -6],
        ['petal', 'GLASS PETAL', 'HINGED · 96°', -19, 2],
    ],
    arm: [['armLink', 'ARM LINK 14', 'SPLIT · 2.4× GAP', -12, -8]],
    siphon: [
        ['sipA', 'OUTER SLEEVE', '3 STAGE · TELESCOPE', -20, -4],
        ['sipB', 'NOZZLE', '6 FLAPS', -18, 5],
    ],
    all: [
        ['pump', 'PUMP CORE', 'SPINNING FREE', 18, -11],
        ['optLens', 'OPTICS', '1 × SAPPHIRE', 19, -1],
        ['armLink', '224 LINKS', 'EXPLODED', -22, 4],
        ['sipA', 'ARM HUB', '8 SOCKETS', 18, 9],
    ],
}

function sampleTrack(k, t) {
    if (t <= k[0][0]) return k[0][1]
    for (let i = 1; i < k.length; i++) {
        if (t <= k[i][0]) {
            const a = k[i - 1]
            const b = k[i]
            return b[0] === a[0] ? b[1] : mix(a[1], b[1], ease((t - a[0]) / (b[0] - a[0])))
        }
    }
    return k[k.length - 1][1]
}

function getSectionIndex(t) {
    let idx = 0
    for (let i = 0; i < SECT.length; i++) {
        if (t >= SECT[i].t) idx = i
    }
    return idx
}

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const nonIdx = (g) => {
    const x = g.index ? g.toNonIndexed() : g
    if (x.attributes.uv2) x.deleteAttribute('uv2')
    return x
}
const merge = (list) => mergeGeometries(list.map(nonIdx))
const place = (g, p, q, s) =>
    g.clone().applyMatrix4(
        new THREE.Matrix4().compose(p, q || new THREE.Quaternion(), s || new THREE.Vector3(1, 1, 1))
    )

export default function MedusaJellyfishCanvas({ scrollProgress }) {
    const stageRef = useRef(null)
    const canvasRef = useRef(null)
    const leadersRef = useRef(null)
    const tagsWrapRef = useRef(null)

    useEffect(() => {
        const container = stageRef.current
        const canvas = canvasRef.current
        const leaders = leadersRef.current
        const tagsWrap = tagsWrapRef.current
        if (!container || !canvas || !leaders || !tagsWrap) return

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

        let renderer
        try {
            renderer = new THREE.WebGLRenderer({
                canvas,
                antialias: true,
                alpha: true,
                powerPreference: 'high-performance',
            })
        } catch {
            return
        }

        renderer.setClearColor(0x000000, 0)
        renderer.outputColorSpace = THREE.SRGBColorSpace
        renderer.toneMapping = THREE.NeutralToneMapping
        renderer.toneMappingExposure = 1.08

        const scene = new THREE.Scene()
        const pmrem = new THREE.PMREMGenerator(renderer)
        const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04)
        scene.environment = envRT.texture
        scene.environmentIntensity = 0.72

        const camera = new THREE.PerspectiveCamera(25, 1, 0.1, 100)

        const keyLight = new THREE.DirectionalLight(0xffffff, 2.35)
        keyLight.position.set(5, 11, 8)
        const fillLight = new THREE.DirectionalLight(0x46c9bf, 0.9)
        fillLight.position.set(-7, -2, 5)
        const rimLight = new THREE.DirectionalLight(0xff5a3c, 0.75)
        rimLight.position.set(4, -3, -6)
        scene.add(keyLight, fillLight, rimLight)

        const disposables = []
        const trackGeo = (g) => {
            disposables.push(g)
            return g
        }
        const trackMat = (m) => {
            disposables.push(m)
            return m
        }

        // Materials
        const ceramic = trackMat(
            new THREE.MeshPhysicalMaterial({
                color: 0xf2f6f5,
                roughness: 0.32,
                metalness: 0.04,
                clearcoat: 0.72,
                clearcoatRoughness: 0.22,
            })
        )
        const dark = trackMat(
            new THREE.MeshStandardMaterial({
                color: 0x10211f,
                roughness: 0.34,
                metalness: 0.72,
            })
        )
        const steel = trackMat(
            new THREE.MeshStandardMaterial({
                color: 0x9db3b1,
                roughness: 0.28,
                metalness: 0.9,
            })
        )
        const coral = trackMat(
            new THREE.MeshPhysicalMaterial({
                color: 0xff5a3c,
                roughness: 0.3,
                clearcoat: 0.55,
                emissive: 0xff3d1a,
                emissiveIntensity: 0.24,
            })
        )
        const aqua = trackMat(
            new THREE.MeshPhysicalMaterial({
                color: 0x37cdbf,
                roughness: 0.24,
                clearcoat: 0.7,
                emissive: 0x17b5a6,
                emissiveIntensity: 0.2,
            })
        )
        const rivet = trackMat(
            new THREE.MeshStandardMaterial({
                color: 0x243836,
                roughness: 0.44,
                metalness: 0.55,
            })
        )
        const glass = trackMat(
            new THREE.MeshPhysicalMaterial({
                color: 0xc2f2ec,
                roughness: 0.06,
                metalness: 0,
                transparent: true,
                opacity: 0.22,
                depthWrite: false,
                side: THREE.DoubleSide,
                envMapIntensity: 1.6,
                specularIntensity: 1,
            })
        )
        glass.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace(
                '#include <opaque_fragment>',
                'float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.1);diffuseColor.a=mix(.12,.76,fr);outgoingLight+=vec3(.26,.78,.74)*fr*.36;\n#include <opaque_fragment>'
            )
        }
        const tealGlass = trackMat(
            new THREE.MeshPhysicalMaterial({
                color: 0x0f6a68,
                roughness: 0.16,
                clearcoat: 1,
            })
        )
        const lensMat = trackMat(
            new THREE.MeshPhysicalMaterial({
                color: 0x050e10,
                roughness: 0.05,
                metalness: 0.3,
                clearcoat: 1,
                envMapIntensity: 2,
            })
        )

        // ─── Bell & Internal Assemblies ─────────────────────────────────────
        const R = 1.34
        const H = 1.62
        const prof = (u) => {
            const a = (u * Math.PI) / 2
            return [R * Math.cos(a) ** 0.82, H * Math.sin(a)]
        }
        const shell = (off, u0 = 0, u1 = 1) => {
            const p = []
            for (let i = 0; i <= 26; i++) {
                const [r, y] = prof(mix(u0, u1, i / 26))
                p.push(new THREE.Vector2(r + off, y + off * 0.6))
            }
            return p
        }
        const sector = (off, a, b, u0, u1) =>
            new THREE.LatheGeometry(shell(off, u0, u1), Math.max(3, Math.round((b - a) * 16)), a, b - a)
        const onShell = (u, phi, off = 0) => {
            const [r, y] = prof(u)
            return V((r + off) * Math.sin(phi), y + off * 0.6, (r + off) * Math.cos(phi))
        }

        const jf = new THREE.Group()
        jf.scale.setScalar(0.76) // Crisp, jewel-like proportion floating cleanly with zero edge clipping
        scene.add(jf)

        const inner = new THREE.Group()
        jf.add(inner)

        const anchors = {}
        const addAnchor = (name, parent, x, y, z) => {
            const o = new THREE.Object3D()
            o.position.set(x, y, z)
            parent.add(o)
            anchors[name] = o
        }

        const petals = []
        const rivetG = new THREE.SphereGeometry(0.0105, 8, 6)
        for (let i = 0; i < 8; i++) {
            const w = Math.PI / 4
            const a = i * w - w / 2
            const b = a + w
            const mid = i * w
            const hinge = onShell(0, mid)
            const piv = new THREE.Group()
            piv.position.copy(hinge)
            const box = new THREE.Group()
            box.position.copy(hinge).multiplyScalar(-1)
            piv.add(box)

            const pane = new THREE.Mesh(trackGeo(sector(0, a + 0.03, b - 0.03, 0.02, 0.9)), glass)
            pane.renderOrder = 5
            box.add(pane)

            const white = [
                sector(0.016, a, a + 0.075, 0, 0.94),
                sector(0.016, b - 0.075, b, 0, 0.94),
                sector(0.02, a, b, 0, 0.16),
                sector(0.02, a + 0.1, b - 0.1, 0.72, 0.86),
            ]
            const dots = []
            for (let k = 0; k < 11; k++) {
                const u = 0.04 + k * 0.082
                dots.push(place(rivetG, onShell(u, a + 0.038, 0.03)), place(rivetG, onShell(u, b - 0.038, 0.03)))
            }
            for (let k = 0; k < 6; k++) {
                dots.push(place(rivetG, onShell(0.13, mix(a + 0.14, b - 0.14, k / 5), 0.036)))
            }
            box.add(
                new THREE.Mesh(trackGeo(merge(white)), ceramic),
                new THREE.Mesh(trackGeo(merge(dots)), rivet)
            )
            box.add(new THREE.Mesh(trackGeo(sector(0.026, a + 0.05, b - 0.05, 0.165, 0.178)), dark))
            const tagG =
                i % 2
                    ? sector(0.03, mid - 0.06, mid + 0.06, 0.06, 0.105)
                    : sector(0.03, mid - 0.14, mid - 0.05, 0.06, 0.105)
            box.add(new THREE.Mesh(trackGeo(tagG), i % 2 ? aqua : coral))
            inner.add(piv)
            petals.push({
                piv,
                tan: V(Math.cos(mid), 0, -Math.sin(mid)),
                rad: V(Math.sin(mid), 0, Math.cos(mid)),
                box,
            })
        }
        rivetG.dispose()
        addAnchor('petal', petals[1].box, ...onShell(0.45, Math.PI / 4, 0.05).toArray())

        // Dome Cap
        const capG = new THREE.Group()
        inner.add(capG)
        capG.add(
            new THREE.Mesh(
                trackGeo(
                    new THREE.LatheGeometry(
                        [
                            [0.001, 0.13],
                            [0.12, 0.125],
                            [0.27, 0.05],
                            [0.3, 0],
                            [0.27, -0.05],
                            [0.001, -0.05],
                        ].map((p) => new THREE.Vector2(...p)),
                        32
                    )
                ),
                ceramic
            ),
            new THREE.Mesh(
                trackGeo(new THREE.TorusGeometry(0.2, 0.016, 8, 40).rotateX(Math.PI / 2).translate(0, 0.075, 0)),
                coral
            )
        )
        capG.position.y = prof(0.92)[1]

        // Chassis
        const chassis = new THREE.Group()
        inner.add(chassis)
        {
            const list = [
                new THREE.TorusGeometry(R * 0.9, 0.05, 10, 72).rotateX(Math.PI / 2).translate(0, 0.02, 0),
                new THREE.LatheGeometry(
                    [
                        [0.15, 0.34],
                        [0.62, 0.3],
                        [0.92, 0.1],
                        [1.02, -0.04],
                        [0.9, -0.2],
                        [0.5, -0.3],
                        [0.2, -0.3],
                    ].map((p) => new THREE.Vector2(...p)),
                    48
                ),
            ]
            for (let i = 0; i < 8; i++) {
                const a = (i * Math.PI) / 4 + Math.PI / 8
                list.push(
                    place(
                        new THREE.CylinderGeometry(0.022, 0.022, 0.86, 8).rotateZ(Math.PI / 2),
                        V(Math.sin(a) * 0.7, 0.12, Math.cos(a) * 0.7),
                        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a - Math.PI / 2, 0))
                    )
                )
            }
            chassis.add(new THREE.Mesh(trackGeo(merge(list)), dark))
            chassis.add(
                new THREE.Mesh(
                    trackGeo(new THREE.TorusGeometry(1.03, 0.022, 8, 72).rotateX(Math.PI / 2).translate(0, -0.03, 0)),
                    aqua
                )
            )
            chassis.add(
                new THREE.Mesh(
                    trackGeo(new THREE.TorusGeometry(0.6, 0.016, 8, 60).rotateX(Math.PI / 2).translate(0, -0.285, 0)),
                    coral
                )
            )
        }

        const gearShape = (r0, r1, hole, teeth) => {
            const s = new THREE.Shape()
            const n = teeth * 4
            for (let i = 0; i <= n; i++) {
                const a = (i / n) * Math.PI * 2
                const r = i % 4 < 2 ? r1 : r0
                if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r)
                else s.moveTo(Math.cos(a) * r, Math.sin(a) * r)
            }
            const h = new THREE.Path()
            h.absarc(0, 0, hole, 0, Math.PI * 2, true)
            s.holes.push(h)
            return s
        }

        // Pump Core
        const pump = new THREE.Group()
        inner.add(pump)
        const pumpSpin = new THREE.Group()
        pump.add(pumpSpin)
        const pistons = []
        {
            pump.add(
                new THREE.Mesh(
                    trackGeo(
                        new THREE.LatheGeometry(
                            [
                                [0.001, -0.35],
                                [0.34, -0.35],
                                [0.38, -0.28],
                                [0.38, -0.1],
                                [0.5, -0.06],
                                [0.5, 0.04],
                                [0.36, 0.08],
                                [0.36, 0.46],
                                [0.42, 0.5],
                                [0.42, 0.58],
                                [0.26, 0.68],
                                [0.001, 0.7],
                            ].map((p) => new THREE.Vector2(...p)),
                            48
                        )
                    ),
                    dark
                )
            )
            const coils = []
            for (let i = 0; i < 6; i++) {
                coils.push(
                    new THREE.TorusGeometry(0.385, 0.017, 8, 48).rotateX(Math.PI / 2).translate(0, 0.13 + i * 0.055, 0)
                )
            }
            pump.add(new THREE.Mesh(trackGeo(merge(coils)), aqua))
            pumpSpin.add(
                new THREE.Mesh(
                    trackGeo(
                        new THREE.ExtrudeGeometry(gearShape(0.54, 0.62, 0.4, 20), {
                            depth: 0.06,
                            bevelEnabled: false,
                        })
                            .rotateX(Math.PI / 2)
                            .translate(0, 0.02, 0)
                    ),
                    coral
                )
            )
            const g = trackGeo(new THREE.CylinderGeometry(0.038, 0.038, 0.3, 10))
            const head = trackGeo(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 12))
            for (let i = 0; i < 7; i++) {
                const a = (i / 7) * Math.PI * 2
                const o = new THREE.Group()
                o.position.set(Math.cos(a) * 0.47, 0.22, Math.sin(a) * 0.47)
                o.add(new THREE.Mesh(g, steel))
                const h = new THREE.Mesh(head, ceramic)
                h.position.y = 0.17
                o.add(h)
                pumpSpin.add(o)
                pistons.push(o)
            }
            const fins = []
            for (let i = 0; i < 16; i++) {
                const a = (i / 16) * Math.PI * 2
                fins.push(
                    place(
                        new THREE.BoxGeometry(0.13, 0.22, 0.012),
                        V(Math.cos(a) * 0.45, -0.23, Math.sin(a) * 0.45),
                        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -a, 0))
                    )
                )
            }
            pumpSpin.add(new THREE.Mesh(trackGeo(merge(fins)), steel))
            pump.position.y = 0.35
        }
        addAnchor('pump', pump, 0.5, 0.35, 0.1)

        // Optic
        const optic = new THREE.Group()
        inner.add(optic)
        const opHousing = new THREE.Group()
        const opRing = new THREE.Group()
        const opLens = new THREE.Group()
        const iris = []
        {
            optic.position.set(0, 0.58, 0.66)
            optic.add(opHousing, opRing, opLens)
            opHousing.add(
                new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.34, 0.4, 0.36, 40).rotateX(Math.PI / 2)), dark)
            )
            opRing.add(
                new THREE.Mesh(
                    trackGeo(new THREE.ExtrudeGeometry(gearShape(0.4, 0.46, 0.3, 18), { depth: 0.07, bevelEnabled: false })),
                    coral
                ),
                new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.3, 0.022, 10, 48).translate(0, 0, 0.08)), aqua)
            )
            const blade = new THREE.Shape()
            blade.moveTo(0, 0)
            blade.lineTo(0.2, -0.05)
            blade.quadraticCurveTo(0.3, 0.1, 0.12, 0.22)
            blade.lineTo(0, 0)
            const bg = trackGeo(new THREE.ExtrudeGeometry(blade, { depth: 0.008, bevelEnabled: false }))
            for (let i = 0; i < 8; i++) {
                const piv = new THREE.Group()
                const a = (i / 8) * Math.PI * 2
                piv.position.set(Math.cos(a) * 0.25, Math.sin(a) * 0.25, 0.18)
                piv.rotation.z = a + 1.9
                piv.add(new THREE.Mesh(bg, steel))
                opHousing.add(piv)
                iris.push(piv)
            }
            opLens.add(
                new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.2, 0.23, 0.14, 40).rotateX(Math.PI / 2)), dark),
                new THREE.Mesh(
                    trackGeo(
                        new THREE.SphereGeometry(0.19, 36, 24, 0, Math.PI * 2, 0, Math.PI / 2)
                            .rotateX(Math.PI / 2)
                            .scale(1, 1, 0.7)
                            .translate(0, 0, 0.05)
                    ),
                    lensMat
                ),
                new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.2, 0.012, 8, 40).translate(0, 0, 0.07)), coral)
            )
        }
        addAnchor('optRim', opRing, 0.3, 0.2, 0.08)
        addAnchor('optIris', opHousing, -0.05, -0.2, 0.2)
        addAnchor('optLens', opLens, 0.1, -0.1, 0.15)

        // Siphon
        const siphon = new THREE.Group()
        siphon.position.y = -0.32
        inner.add(siphon)
        const slv = []
        const flaps = []
        {
            const mk = (r0, r1, m) => {
                const g = new THREE.Group()
                g.add(
                    new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(r0, r1, 0.24, 32, 1, true)), m),
                    new THREE.Mesh(
                        trackGeo(new THREE.TorusGeometry(r1, 0.016, 8, 36).rotateX(Math.PI / 2).translate(0, -0.12, 0)),
                        aqua
                    )
                )
                return g
            }
            ;[mk(0.3, 0.26, ceramic), mk(0.25, 0.21, dark), mk(0.2, 0.16, ceramic)].forEach((g) => {
                siphon.add(g)
                slv.push(g)
            })
            const s = new THREE.Shape()
            s.moveTo(-0.09, 0)
            s.lineTo(0.09, 0)
            s.lineTo(0.05, -0.24)
            s.lineTo(-0.05, -0.24)
            s.closePath()
            const g = trackGeo(
                new THREE.ExtrudeGeometry(s, { depth: 0.014, bevelEnabled: false }).translate(0, 0, 0.15)
            )
            for (let i = 0; i < 6; i++) {
                const y = new THREE.Group()
                y.rotation.y = (i / 6) * Math.PI * 2
                y.position.y = -0.12
                const x = new THREE.Group()
                x.add(new THREE.Mesh(g, i % 2 ? coral : ceramic))
                y.add(x)
                slv[2].add(y)
                flaps.push(x)
            }
        }
        addAnchor('sipA', siphon, 0.24, -0.2, 0.1)
        addAnchor('sipB', slv[2], -0.12, -0.2, 0.1)

        // ─── 8 Arms × 28 Links = 224 Instanced Links ────────────────────────
        const sleeveP = [
            [0, -0.41],
            [0.88, -0.41],
            [0.97, -0.37],
            [1, -0.31],
            [1, 0.31],
            [0.97, 0.37],
            [0.88, 0.41],
            [0, 0.41],
        ].map((p) => new THREE.Vector2(...p))

        const G = {
            sleeve: trackGeo(new THREE.LatheGeometry(sleeveP, 22)),
            collar: trackGeo(new THREE.CylinderGeometry(0.74, 0.74, 0.95, 16, 1, true)),
            ring: trackGeo(new THREE.TorusGeometry(1.0, 0.022, 6, 26).rotateX(Math.PI / 2).translate(0, 0.26, 0)),
            window: trackGeo(new THREE.BoxGeometry(0.3, 0.24, 0.06).translate(0, 0, 0.985)),
            tagb: trackGeo(new THREE.BoxGeometry(0.14, 0.5, 0.05).translate(0.56, 0, 0.84)),
            struts: trackGeo(
                merge(
                    [0, 1, 2, 3].map((i) => {
                        const a = (i * Math.PI) / 2 + 0.6
                        return new THREE.CylinderGeometry(0.05, 0.05, 1.1, 6).translate(
                            Math.cos(a) * 0.5,
                            0,
                            Math.sin(a) * 0.5
                        )
                    })
                )
            ),
            bolts: trackGeo(
                merge(
                    Array.from({ length: 12 }, (_, i) => {
                        const a = (i / 12) * Math.PI * 2
                        return new THREE.SphereGeometry(0.05, 6, 5).translate(
                            Math.sin(a) * 1,
                            i % 2 ? -0.22 : 0.22,
                            Math.cos(a) * 1
                        )
                    })
                )
            ),
        }

        const inst = (g, m) => {
            const x = new THREE.InstancedMesh(g, m, ARMS * LINKS_PER_ARM)
            x.frustumCulled = false
            x.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
            jf.add(x)
            return x
        }
        const P = {
            sleeve: inst(G.sleeve, ceramic),
            collar: inst(G.collar, dark),
            ring: inst(G.ring, aqua),
            window: inst(G.window, tealGlass),
            tagb: inst(G.tagb, coral),
            struts: inst(G.struts, steel),
            bolts: inst(G.bolts, rivet),
        }

        const armPt = V(0, 0, 0)
        const armMark = new THREE.Object3D()
        jf.add(armMark)
        anchors.armLink = armMark

        // ─── Wake Bubbles + 5 Orbital Stage Rings ───────────────────────────
        const bubMat = trackMat(
            new THREE.MeshPhysicalMaterial({
                color: 0xaef6ef,
                roughness: 0.1,
                transparent: true,
                opacity: 0.42,
                envMapIntensity: 1.6,
            })
        )
        const bubbles = new THREE.InstancedMesh(trackGeo(new THREE.SphereGeometry(1, 10, 8)), bubMat, BUBBLE_COUNT)
        bubbles.frustumCulled = false
        bubbles.renderOrder = 6
        scene.add(bubbles)

        const rings = new THREE.Group()
        scene.add(rings)
        const ringMat = trackMat(new THREE.LineBasicMaterial({ color: 0x46c9bf, transparent: true, opacity: 0.2 }))
        const dashMat = trackMat(
            new THREE.LineDashedMaterial({ color: 0x46c9bf, transparent: true, opacity: 0.16, dashSize: 0.16, gapSize: 0.12 })
        )
        const nodeG = trackGeo(new THREE.RingGeometry(0.04, 0.065, 20))
        const nodeM = trackMat(new THREE.MeshBasicMaterial({ color: 0x56d8ce, transparent: true, opacity: 0.35, side: THREE.DoubleSide }))
        const ringSpec = [
            [3.6, 0.22, 0.3, 0],
            [4.8, -0.5, 0.2, 1],
            [4.2, 1.28, -0.2, 0],
            [5.8, 0.55, -0.5, 1],
            [2.5, 1.46, 0.02, 0],
        ]
        const ringObjs = ringSpec.map(([r, rx, rz, dash], i) => {
            const pts = []
            for (let k = 0; k <= 160; k++) {
                const a = (k / 160) * Math.PI * 2
                pts.push(V(Math.cos(a) * r, Math.sin(a) * r, 0))
            }
            const g = trackGeo(new THREE.BufferGeometry().setFromPoints(pts))
            const l = new THREE.Line(g, dash ? dashMat : ringMat)
            if (dash) l.computeLineDistances()
            const o = new THREE.Group()
            o.rotation.set(rx, 0, rz)
            o.add(l)
            for (let k = 0; k < 3; k++) {
                const a = k * 2.1 + i
                const n = new THREE.Mesh(nodeG, nodeM)
                n.position.set(Math.cos(a) * r, Math.sin(a) * r, 0)
                o.add(n)
            }
            rings.add(o)
            return o
        })

        // ─── Leader Lines & Floating Tag Elements ───────────────────────────
        const MAXT = 4
        const tagEls = []
        leaders.innerHTML = ''
        tagsWrap.innerHTML = ''
        for (let i = 0; i < MAXT; i++) {
            const d = document.createElement('div')
            d.className = 'absolute left-0 top-0 pointer-events-none text-[10px] font-mono font-semibold tracking-[0.14em] text-white whitespace-nowrap will-change-transform transition-opacity duration-200'
            d.style.opacity = '0'
            tagsWrap.append(d)
            const l = document.createElementNS('http://www.w3.org/2000/svg', 'line')
            l.setAttribute('stroke', '#ff5a3c')
            l.setAttribute('stroke-width', '1')
            l.setAttribute('opacity', '0')
            const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
            c.setAttribute('r', '2.5')
            c.setAttribute('fill', '#ff5a3c')
            c.setAttribute('opacity', '0')
            leaders.append(l, c)
            tagEls.push({ d, l, c, key: '' })
        }

        // Reusable vectors
        const _p = V(0, 0, 0)
        const _d = V(0, 0, 0)
        const _q = new THREE.Quaternion()
        const _q0 = new THREE.Quaternion()
        const _qk = new THREE.Quaternion()
        const _s = V(1, 1, 1)
        const _o = V(0, 0, 0)
        const _m = new THREE.Matrix4()
        const _b = new THREE.Matrix4()
        const _x = V(0, 0, 0)
        const _y = V(0, 0, 0)
        const _z = V(0, 0, 0)
        const tmp = V(0, 0, 0)
        const tmp2 = V(0, 0, 0)
        const AX = { x: V(1, 0, 0), y: V(0, 1, 0), z: V(0, 0, 1) }

        const setPart = (mesh, idx, ox, oy, oz, sx, sy, sz, on = true) => {
            if (!on) {
                _m.makeScale(0, 0, 0)
                mesh.setMatrixAt(idx, _m)
                return
            }
            _o.set(ox, oy, oz).applyQuaternion(_q).add(_p)
            _s.set(sx, sy, sz)
            _m.compose(_o, _q, _s)
            mesh.setMatrixAt(idx, _m)
        }

        function poseArms(S, t) {
            for (let a = 0; a < ARMS; a++) {
                const phi = ((a + 0.5) * Math.PI) / 4
                const ev = a % 2 === 0
                const sn = Math.sin(phi)
                const cs = Math.cos(phi)
                const ap = a === 2 ? S.apart : 0
                const e = S.expl
                const a0 = mix(1.36, ev ? 0.34 : 0.9, S.curl)
                const c = Math.cos(a0)
                const s = Math.sin(a0)
                _y.set(sn * c, -s, cs * c)
                _z.set(-cs, 0, sn)
                _x.crossVectors(_y, _z)
                _b.makeBasis(_x, _y, _z)
                _q.setFromRotationMatrix(_b)
                _p.set(sn * 0.78, -0.24, cs * 0.78)
                const pulse = S.pulse
                const hair = (ev ? 1 : 0.8) * (0.92 + hash(a) * 0.18)
                const sp = ev ? 1 : -1

                for (let i = 0; i < LINKS_PER_ARM; i++) {
                    const u = i / (LINKS_PER_ARM - 1)
                    const f = mix(1, 0.26, u ** 1.15) * (ev ? 1 : 0.9)
                    const L = 0.33 * f
                    const r = 0.2 * f
                    const wave = 0.05 * Math.sin(5.5 * u - t * 1.5 + a * 1.7) * (0.35 + u)
                    const kHold =
                        (ev ? 0.07 : 0.04) +
                        0.78 * u ** 3.6 * hair +
                        0.075 * Math.sin(u * 8.2 + a * 2.1 + 0.8) * (1 - u * 0.6) -
                        (ev ? 0.13 : 0.06) * Math.exp(-(((u - 0.12) / 0.1) ** 2)) +
                        wave
                    const kTrail =
                        0.012 * Math.sin(a * 2.1) +
                        0.09 * Math.sin(6 * u - t * 6 + a) * (0.3 + u) * (1 + pulse * 0.5) +
                        (0.012 + 0.2 * u ** 5) * S.jet
                    let k = mix(kTrail, kHold, S.curl)
                    if (ap) k = mix(k, 0.012 * Math.sin(u * 7), ap)
                    if (i) {
                        _qk.setFromAxisAngle(AX.z, k)
                        _q.multiply(_qk)
                        _qk.setFromAxisAngle(AX.x, 0.018 * sp * Math.sin(u * 5 + t * 0.7 + a))
                        _q.multiply(_qk)
                        _qk.setFromAxisAngle(AX.y, 0.03 * u * sp)
                        _q.multiply(_qk)
                    }
                    _d.set(0, 1, 0).applyQuaternion(_q)
                    const gap = 1 + ap * 1.25 + e * (0.5 + hash(a * 31 + i) * 0.55)
                    _p.addScaledVector(_d, L * 0.5 * gap)
                    const hi = hash(a * 13 + i * 7)
                    const idx = a * LINKS_PER_ARM + i
                    let ex = 0
                    if (e) {
                        _x.set(_p.x, _p.y + 0.3, _p.z)
                        ex = e * (0.16 + hi * 0.24)
                    }
                    const px = _p.x
                    const py = _p.y
                    const pz = _p.z
                    if (e) _p.addScaledVector(_x, ex)
                    if (e) {
                        _qk.setFromAxisAngle(AX.x, e * (hi - 0.5) * 1.5)
                        _q0.copy(_q)
                        _q.multiply(_qk)
                    }
                    const pa = ap * L * 0.22 + e * L * 0.5
                    const pb = e * r * 1.2
                    setPart(P.sleeve, idx, 0, pa * 0.2, 0, r, L, r)
                    setPart(P.collar, idx, 0, -pa, 0, r, L, r)
                    setPart(P.ring, idx, 0, pa * 0.8, 0, r, L, r)
                    setPart(P.struts, idx, 0, -pa * 1.7, 0, r, L * (1 + e * 0.3), r)
                    setPart(P.bolts, idx, 0, pa * 0.2, 0, r, L, r)
                    setPart(P.window, idx, 0, 0, pb, r, L, r, i % 4 !== 1)
                    setPart(P.tagb, idx, pb * 0.6, 0, pb * 0.6, r, L, r, i % 5 === 2)
                    if (e) _q.copy(_q0)
                    _p.set(px, py, pz)
                    _p.addScaledVector(_d, L * 0.5 * gap)
                    if (a === 2 && i === 13) armPt.copy(_p)
                }
            }
            for (const k in P) P[k].instanceMatrix.needsUpdate = true
        }

        // Sizing
        let W = 1
        let H_ = 1
        const resize = () => {
            W = container.clientWidth || 1
            H_ = container.clientHeight || 1
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
            renderer.setSize(W, H_, false)
            camera.aspect = W / H_
            camera.updateProjectionMatrix()
            leaders.setAttribute('viewBox', `0 0 ${W} ${H_}`)
        }
        resize()
        const ro = new ResizeObserver(resize)
        ro.observe(container)

        // Pointer drag orbit
        let orbitX = 0
        let orbitY = 0
        let orbitXs = 0
        let orbitYs = 0
        let drag = null
        const onPointerDown = (e) => {
            drag = [e.clientX, e.clientY]
            canvas.style.cursor = 'grabbing'
            canvas.setPointerCapture?.(e.pointerId)
        }
        const onPointerMove = (e) => {
            if (!drag) return
            orbitX -= (e.clientX - drag[0]) * 0.006
            orbitY = clamp(orbitY + (e.clientY - drag[1]) * 0.004, -0.8, 0.8)
            drag = [e.clientX, e.clientY]
        }
        const onPointerUp = () => {
            drag = null
            canvas.style.cursor = 'grab'
        }
        canvas.addEventListener('pointerdown', onPointerDown)
        canvas.addEventListener('pointermove', onPointerMove)
        canvas.addEventListener('pointerup', onPointerUp)
        canvas.addEventListener('pointercancel', onPointerUp)

        let isVisible = true
        const io = new IntersectionObserver(
            ([entry]) => {
                isVisible = entry.isIntersecting
            },
            { rootMargin: '180px 0px' }
        )
        io.observe(container)

        const beat = (t) => {
            const x = (t * 1.8) % 1
            return x < 0.42 ? Math.sin((x / 0.42) * Math.PI) ** 2 : 0
        }

        const S = {}

        const applyFrame = (t, wallSec) => {
            for (const k in TR) S[k] = sampleTrack(TR[k], t)
            const sec = SECT[getSectionIndex(t)]

            S.pulse = beat(t) * Math.max(S.jet, 0.12)
            const idle = 1 - S.jet
            const scrollVal = scrollProgress ? scrollProgress.get() : 0

            // Body hover + pulse
            jf.position.set(0, S.py + idle * 0.06 * Math.sin(t * 1.1), 0)
            jf.rotation.set(
                S.tilt + idle * 0.02 * Math.sin(t * 0.8) + Math.sin(scrollVal * Math.PI) * 0.08,
                0,
                S.roll + idle * 0.02 * Math.sin(t * 0.6)
            )

            // Hinged bell petals
            const squeeze = S.pulse * (S.jet > 0.05 ? 0.14 : 0.03)
            petals.forEach((p, i) => {
                const open = S.petal * 1.25
                p.piv.quaternion.setFromAxisAngle(p.tan, open - squeeze)
                p.piv.position.copy(p.rad).multiplyScalar(prof(0)[0] * (1 - squeeze * 0.35) + S.expl * 0.72)
                p.piv.position.y = S.expl * 0.24 * (i % 2 ? 1 : 0.4)
            })

            // Pump core & cap
            capG.position.y = prof(0.92)[1] + S.pump * 1.0 + S.expl * 0.55
            pump.position.y = 0.35 + S.pump * 1.35 + S.expl * 0.38
            pumpSpin.rotation.y = t * (1.2 + S.jet * 5) + S.pump * 9
            pistons.forEach((o, i) => {
                o.position.y = 0.22 + 0.04 * Math.sin(t * 7 + i * 0.9) * (0.4 + S.pump)
            })

            // Optic unscrews
            const oe = Math.max(S.optic, S.expl)
            optic.position.z = 0.62 + S.expl * 1.1
            opRing.position.z = 0.16 + oe * 0.24
            opRing.rotation.z = oe * 3.4 + t * 0.05
            opLens.position.z = 0.2 + oe * 0.46
            opLens.rotation.z = -oe * 2
            iris.forEach((p, i) => {
                p.rotation.z = (i / 8) * Math.PI * 2 + 1.9 + oe * 0.95
                p.position.z = 0.18 + oe * 0.1
            })

            // Siphon telescopes
            const se = Math.max(S.siphon, S.expl * 0.7)
            slv[0].position.y = -0.12 - se * 0.12
            slv[1].position.y = -0.22 - se * 0.32
            slv[2].position.y = -0.28 - se * 0.56 - S.pulse * 0.03
            flaps.forEach((f) => {
                f.rotation.x = -0.7 + se * 1.45 + S.pulse * 0.25
            })
            siphon.position.y = -0.32 - S.expl * 0.8

            poseArms(S, t)
            armMark.position.copy(armPt)

            // Wake bubbles
            const wakeOn = (sec.on || []).includes('WAKE') ? 1 : 0
            jf.updateMatrixWorld()
            const nz = tmp.set(0, -1.0, 0).applyMatrix4(jf.matrixWorld)
            const dir = tmp2.set(0, -1, 0).applyQuaternion(jf.quaternion).clone()
            for (let i = 0; i < BUBBLE_COUNT; i++) {
                const h = hash(i + 3)
                const h2 = hash(i * 2 + 9)
                const life = (t * (0.55 + h * 0.4) + h2) % 1
                const s = wakeOn * (1 - life) * (0.015 + h * 0.038)
                _p.copy(nz).addScaledVector(dir, life * (2.2 + h * 3.2))
                const a = i * 2.4
                const rr = life * (0.24 + h2 * 0.65)
                _p.x += Math.cos(a) * rr
                _p.z += Math.sin(a) * rr
                _p.y -= life * life * 0.25
                _m.compose(_p, _q0.identity(), _s.setScalar(Math.max(s, 0.00001)))
                bubbles.setMatrixAt(i, _m)
            }
            bubbles.instanceMatrix.needsUpdate = true

            // Orbital stage rings
            rings.position.y = -0.2 + S.py * 0.12
            ringObjs.forEach((o, i) => {
                o.rotation.y = t * 0.03 * (i % 2 ? 1 : -1) + S.expl * 0.6 + i
            })

            // Camera orbit + gentle ambient rotation
            orbitXs += (orbitX - orbitXs) * 0.12
            orbitYs += (orbitY - orbitYs) * 0.12
            const turn = S.turn + wallSec * 0.12
            const az = S.az + turn + orbitXs
            const el = clamp(S.el + orbitYs, -1.1, 1.1)
            const portrait = clamp(1.35 / Math.max(camera.aspect, 0.65), 1, 1.65)
            const d = S.dist * portrait
            const tg = tmp.set(S.tx, S.ty, 0)
            camera.position.set(
                tg.x + Math.sin(az) * Math.cos(el) * d,
                tg.y + Math.sin(el) * d,
                tg.z + Math.cos(az) * Math.cos(el) * d
            )
            camera.lookAt(tg)

            renderer.render(scene, camera)

            // 3D floating anchor labels & leader lines (hidden on narrow mobile)
            const showLabels = W >= 640 && sec.lab
            const want = showLabels ? LABELS[sec.lab] || [] : []
            const unit = Math.min(W, H_) * 0.017
            tagEls.forEach((e, i) => {
                const l = want[i]
                if (!l || !anchors[l[0]]) {
                    e.d.style.opacity = '0'
                    e.l.setAttribute('opacity', '0')
                    e.c.setAttribute('opacity', '0')
                    return
                }
                if (e.key !== l[1]) {
                    e.key = l[1]
                    e.d.innerHTML = `<span class="inline-block w-1.5 h-1.5 bg-[#ff5a3c] mr-1.5 align-middle"></span><span>${l[1]}</span><span class="block text-[9px] font-normal text-gray-400 tracking-[0.12em] pl-3 mt-0.5">${l[2]}</span>`
                }
                anchors[l[0]].updateWorldMatrix(true, false)
                tmp.setFromMatrixPosition(anchors[l[0]].matrixWorld).project(camera)
                const x = ((tmp.x + 1) / 2) * W
                const y = ((1 - tmp.y) / 2) * H_
                const left = l[3] < 0
                const lx = clamp(W / 2 + l[3] * unit + (x - W / 2) * 0.18, 120, W - 120)
                const ly = clamp(H_ / 2 + l[4] * unit * 1.15, 28, H_ - 34)
                e.d.style.transform = `translate3d(${lx - (left ? e.d.offsetWidth : 0)}px, ${ly - 7}px, 0)`
                e.d.style.opacity = '0.92'
                const endx = left ? lx + 6 : lx - 6
                e.l.setAttribute('x1', x)
                e.l.setAttribute('y1', y)
                e.l.setAttribute('x2', endx)
                e.l.setAttribute('y2', ly)
                e.l.setAttribute('opacity', '0.75')
                e.c.setAttribute('cx', x)
                e.c.setAttribute('cy', y)
                e.c.setAttribute('opacity', '1')
            })
        }

        let rafId = null
        let playT = 0.8
        let last = performance.now()

        if (reducedMotion) {
            applyFrame(21.0, 0)
        } else {
            const loop = (now) => {
                const dt = Math.min(0.05, (now - last) / 1000)
                last = now
                if (isVisible && !document.hidden) {
                    playT = (playT + dt) % DUR
                    applyFrame(playT, now / 1000)
                }
                rafId = requestAnimationFrame(loop)
            }
            rafId = requestAnimationFrame(loop)
        }

        return () => {
            if (rafId !== null) cancelAnimationFrame(rafId)
            io.disconnect()
            ro.disconnect()
            canvas.removeEventListener('pointerdown', onPointerDown)
            canvas.removeEventListener('pointermove', onPointerMove)
            canvas.removeEventListener('pointerup', onPointerUp)
            canvas.removeEventListener('pointercancel', onPointerUp)
            disposables.forEach((d) => d.dispose?.())
            envRT.dispose()
            pmrem.dispose()
            renderer.dispose()
        }
    }, [scrollProgress])

    return (
        <div className="relative w-full mb-2">
            {/* Full-width Open Stage (zero box edges or tentacle clipping) */}
            <div ref={stageRef} className="relative w-full h-[360px] sm:h-[410px] lg:h-[450px]">
                {/* Ambient deep-sea glow melting cleanly into #000 */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[460px] h-[300px] rounded-full blur-[95px] opacity-30"
                    style={{
                        background:
                            'radial-gradient(circle, rgba(55,205,191,0.35) 0%, rgba(255,90,60,0.18) 55%, rgba(0,0,0,0) 78%)',
                    }}
                />
                <canvas
                    ref={canvasRef}
                    className="w-full h-full block cursor-grab active:cursor-grabbing touch-none"
                    aria-label="Interactive 3D Medusa JF-4 robotic jellyfish"
                />
                <svg
                    ref={leadersRef}
                    className="hidden sm:block absolute inset-0 w-full h-full pointer-events-none"
                />
                <div ref={tagsWrapRef} className="hidden sm:block absolute inset-0 pointer-events-none" />
            </div>
        </div>
    )
}
