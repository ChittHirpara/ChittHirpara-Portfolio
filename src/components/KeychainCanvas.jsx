import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'
import helvetikerFontData from 'three/examples/fonts/helvetiker_bold.typeface.json'
import RAPIER from '@dimforge/rapier3d-compat'
import gsap from 'gsap'

const packGroups = (membership, filter) => ((membership & 0xffff) << 16) | (filter & 0xffff)
const GRP_NONE = 0
const GRP_TAGS = 1 << 1
const GRP_CHAIN = 1 << 2

const clamp = (x, a, b) => Math.min(b, Math.max(a, x))

// Singleton WASM loader so React StrictMode double-mounts never race RAPIER.init()
let rapierInitPromise = null
function loadRapier() {
    if (!rapierInitPromise) {
        rapierInitPromise = RAPIER.init().catch((err) => {
            rapierInitPromise = null
            throw err
        })
    }
    return rapierInitPromise
}

function createHoloLabelTexture() {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 320
    const ctx = c.getContext('2d')

    const grad = ctx.createLinearGradient(0, 0, 256, 320)
    const stops = ['#b8f1ff', '#c9b8ff', '#ffc2ec', '#fff1b8', '#b8ffd9', '#9fc4ff', '#e2b8ff']
    stops.forEach((col, i) => grad.addColorStop(i / (stops.length - 1), col))
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 256, 320)

    // Deterministic seeded iridescent ellipses
    let seed = 42
    const rand = () => {
        seed = (seed * 16807) % 2147483647
        return (seed - 1) / 2147483646
    }
    ctx.globalAlpha = 0.2
    for (let i = 0; i < 26; i++) {
        ctx.fillStyle = i % 2 ? '#ffffff' : '#8fa0ff'
        ctx.beginPath()
        ctx.ellipse(
            rand() * 256,
            rand() * 320,
            18 + rand() * 55,
            8 + rand() * 30,
            rand() * Math.PI,
            0,
            Math.PI * 2
        )
        ctx.fill()
    }
    ctx.globalAlpha = 1

    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
}

function createHouseKeyGeometry() {
    const s = new THREE.Shape()
    // Bow arc centered at (0, 0.36) radius 0.21
    s.absarc(0, 0.36, 0.21, -0.32 * Math.PI, 1.32 * Math.PI, false)
    s.lineTo(-0.06, 0.12)
    s.lineTo(-0.06, -0.62)
    s.lineTo(0.01, -0.7)
    s.lineTo(0.06, -0.66)

    // Seven key teeth along the right edge
    const teeth = [
        [0.11, -0.6],
        [0.065, -0.52],
        [0.11, -0.45],
        [0.065, -0.37],
        [0.11, -0.3],
        [0.065, -0.22],
        [0.11, -0.14],
    ]
    teeth.forEach(([tx, ty]) => s.lineTo(tx, ty))
    s.lineTo(0.06, -0.08)
    s.lineTo(0.06, 0.12)
    s.closePath()

    const hole = new THREE.Path()
    hole.absarc(0, 0.44, 0.055, 0, Math.PI * 2, true)
    s.holes.push(hole)

    const geom = new THREE.ExtrudeGeometry(s, {
        depth: 0.045,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.012,
        bevelSegments: 3,
        curveSegments: 28,
    })
    geom.translate(0, 0.065, -0.0225)
    return geom
}

const CHARM_SPECS = [
    {
        type: 'cassette',
        thetaDeg: -50,
        phiDeg: -64,
        z: -0.2,
        shape: 'cuboid',
        extents: [0.42, 0.52, 0.15],
        density: 1.4,
        offset: 0.64,
        links: 8,
        linkLen: 0.06,
        isBead: false,
    },
    {
        type: 'bead',
        thetaDeg: -18,
        phiDeg: -16,
        z: 0.4,
        shape: 'ball',
        radius: 0.12,
        density: 30,
        offset: 0.22,
        links: 9,
        linkLen: 0.135,
        isBead: true,
    },
    {
        type: 'pearl',
        thetaDeg: 14,
        phiDeg: 10,
        z: 0.8,
        shape: 'cuboid',
        extents: [0.5, 0.5, 0.12],
        density: 1.4,
        offset: 0.62,
        links: 9,
        linkLen: 0.06,
        isBead: false,
    },
    {
        type: 'letter',
        thetaDeg: 40,
        phiDeg: 46,
        z: 0.15,
        shape: 'cuboid',
        extents: [0.42, 0.48, 0.12],
        density: 1.4,
        offset: 0.6,
        links: 10,
        linkLen: 0.06,
        isBead: false,
    },
    {
        type: 'key',
        thetaDeg: 84,
        phiDeg: 88,
        z: -0.25,
        shape: 'cuboid',
        extents: [0.22, 0.64, 0.05],
        density: 4,
        offset: 0.7,
        links: 9,
        linkLen: 0.06,
        isBead: false,
    },
]

export default function KeychainCanvas() {
    const stageRef = useRef(null)
    const [failed, setFailed] = useState(false)

    useEffect(() => {
        const stage = stageRef.current
        if (!stage) return

        // Create a dedicated canvas element per mount so React StrictMode cleanup never taints a reused WebGL canvas
        const canvas = document.createElement('canvas')
        canvas.className = 'relative z-[1] w-full h-full block cursor-pointer touch-pan-y'
        canvas.setAttribute(
            'aria-label',
            'Interactive 3D physics keychain — move cursor over charms to swing them'
        )
        stage.appendChild(canvas)

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        let destroyed = false

        let renderer
        try {
            renderer = new THREE.WebGLRenderer({
                canvas,
                antialias: true,
                alpha: true,
                powerPreference: 'high-performance',
            })
        } catch {
            canvas.remove()
            queueMicrotask(() => {
                if (!destroyed) setFailed(true)
            })
            return () => {
                destroyed = true
            }
        }

        renderer.setClearColor(0x000000, 0)
        renderer.outputColorSpace = THREE.SRGBColorSpace
        renderer.toneMapping = THREE.ACESFilmicToneMapping
        renderer.toneMappingExposure = 1.15

        const scene = new THREE.Scene()
        const roomEnv = new RoomEnvironment()
        const pmrem = new THREE.PMREMGenerator(renderer)
        const envRT = pmrem.fromScene(roomEnv, 0.04)
        scene.environment = envRT.texture
        scene.environmentIntensity = 1.45

        // Studio lights tuned so glossy charms, brushed steel & iridescent acrylic gleam clearly on #000000
        const keyLight = new THREE.DirectionalLight(0xffffff, 1.9)
        keyLight.position.set(5, 9, 10)
        const fillLight = new THREE.DirectionalLight(0x93c5fd, 1.1)
        fillLight.position.set(-7, 1, 9)
        const rimLight = new THREE.DirectionalLight(0xffedd5, 1.4)
        rimLight.position.set(-8, -4, -10)
        scene.add(keyLight, fillLight, rimLight)

        const LOOK_TARGET = new THREE.Vector3(0.08, 1.9, 0)
        const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 120)

        // Group holding all keychain parts so it drops cleanly from above without tilting the camera
        const keychainGroup = new THREE.Group()
        keychainGroup.position.y = reducedMotion ? 0 : 3.6
        scene.add(keychainGroup)

        const disposables = []
        const track = (item) => {
            disposables.push(item)
            return item
        }

        // Shared Materials
        const ringMat = track(
            new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.96, roughness: 0.14 })
        )
        const linkMat = track(
            new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.94, roughness: 0.18 })
        )
        const loopMat = track(
            new THREE.MeshStandardMaterial({ color: 0xdbeafe, metalness: 0.95, roughness: 0.16 })
        )
        const cobaltBeadMat = track(
            new THREE.MeshPhysicalMaterial({
                color: 0x2563eb,
                roughness: 0.1,
                clearcoat: 1,
                clearcoatRoughness: 0.04,
            })
        )
        const holoGlassMat = track(
            new THREE.MeshPhysicalMaterial({
                color: 0xe0e7ff,
                emissive: 0x3b4d8f,
                emissiveIntensity: 0.18,
                roughness: 0.06,
                metalness: 0.15,
                transparent: true,
                opacity: 0.44,
                depthWrite: false,
                iridescence: 1,
                iridescenceIOR: 1.75,
                iridescenceThicknessRange: [180, 820],
                clearcoat: 1,
                clearcoatRoughness: 0.04,
            })
        )
        const holoLabelTex = track(createHoloLabelTexture())
        const holoLabelMat = track(
            new THREE.MeshPhysicalMaterial({
                map: holoLabelTex,
                emissiveMap: holoLabelTex,
                emissive: 0xffffff,
                emissiveIntensity: 0.25,
                metalness: 0.35,
                roughness: 0.18,
                iridescence: 1,
                iridescenceIOR: 1.9,
                iridescenceThicknessRange: [250, 900],
                clearcoat: 1,
            })
        )
        const tapeWinMat = track(
            new THREE.MeshPhysicalMaterial({
                color: 0x1d4ed8,
                metalness: 0.35,
                roughness: 0.2,
                clearcoat: 1,
            })
        )
        const pearlMat = track(
            new THREE.MeshPhysicalMaterial({
                color: 0xfaf7f5,
                metalness: 0.05,
                roughness: 0.18,
                iridescence: 0.95,
                iridescenceIOR: 1.38,
                iridescenceThicknessRange: [300, 700],
                sheen: 1,
                sheenColor: new THREE.Color(0xffe6f6),
                sheenRoughness: 0.35,
                clearcoat: 1,
                clearcoatRoughness: 0.08,
            })
        )
        const enamelMat = track(
            new THREE.MeshPhysicalMaterial({
                color: 0xff5a1f,
                roughness: 0.16,
                clearcoat: 1,
                clearcoatRoughness: 0.05,
            })
        )
        const keySteelMat = track(
            new THREE.MeshPhysicalMaterial({
                color: 0xe5e7eb,
                metalness: 0.96,
                roughness: 0.15,
                clearcoat: 0.45,
            })
        )

        // Main steel keyring
        const RING_CENTER = new THREE.Vector3(0, 2.85, 0)
        const RING_RADIUS = 0.5
        const mainRing = new THREE.Mesh(
            track(new THREE.TorusGeometry(RING_RADIUS, 0.045, 22, 68)),
            ringMat
        )
        mainRing.position.copy(RING_CENTER)
        keychainGroup.add(mainRing)

        // Shared tiny geometries
        const startRingGeo = track(new THREE.TorusGeometry(0.12, 0.015, 12, 32).rotateY(Math.PI / 2))
        const endRingGeo = track(new THREE.TorusGeometry(0.08, 0.015, 10, 28).rotateY(Math.PI / 2))
        const loopGeo = track(new THREE.TorusGeometry(0.075, 0.0225, 12, 28).rotateY(Math.PI / 2))
        const metalLinkGeo = track(new THREE.TorusGeometry(0.062, 0.02, 10, 24).scale(1, 1.5, 1))
        const beadLinkGeo = track(new THREE.SphereGeometry(0.068, 18, 14))

        const helvetikerFont = new FontLoader().parse(helvetikerFontData)

        const buildCharmVisual = (type) => {
            const g = new THREE.Group()
            if (type === 'cassette') {
                const shell = new THREE.Mesh(
                    track(new RoundedBoxGeometry(0.8, 1.02, 0.15, 5, 0.06)),
                    holoGlassMat
                )
                shell.renderOrder = 2
                const label = new THREE.Mesh(
                    track(new RoundedBoxGeometry(0.58, 0.8, 0.05, 4, 0.04)),
                    holoLabelMat
                )
                const win = new THREE.Mesh(
                    track(new RoundedBoxGeometry(0.2, 0.5, 0.07, 3, 0.03)),
                    tapeWinMat
                )
                const reelGeo = track(new THREE.TorusGeometry(0.07, 0.026, 12, 24))
                const reelA = new THREE.Mesh(reelGeo, loopMat)
                reelA.position.set(0, 0.17, 0.03)
                const reelB = new THREE.Mesh(reelGeo, loopMat)
                reelB.position.set(0, -0.17, 0.03)
                const loop = new THREE.Mesh(loopGeo, loopMat)
                loop.position.y = 0.59
                g.add(label, win, reelA, reelB, loop, shell)
            } else if (type === 'bead') {
                g.add(new THREE.Mesh(track(new THREE.SphereGeometry(0.088, 22, 18)), cobaltBeadMat))
            } else if (type === 'pearl') {
                const torus = new THREE.Mesh(track(new THREE.TorusGeometry(0.33, 0.15, 36, 72)), pearlMat)
                const loop = new THREE.Mesh(loopGeo, loopMat)
                loop.position.y = 0.56
                g.add(torus, loop)
            } else if (type === 'letter') {
                const textGeo = track(
                    new TextGeometry('C', {
                        font: helvetikerFont,
                        size: 0.74,
                        depth: 0.1,
                        curveSegments: 10,
                        bevelEnabled: true,
                        bevelThickness: 0.1,
                        bevelSize: 0.055,
                        bevelSegments: 8,
                    })
                )
                textGeo.center()
                const letterMesh = new THREE.Mesh(textGeo, enamelMat)
                const loop = new THREE.Mesh(loopGeo, loopMat)
                loop.position.y = 0.54
                g.add(letterMesh, loop)
            } else if (type === 'key') {
                const keyMesh = new THREE.Mesh(track(createHouseKeyGeometry()), keySteelMat)
                const keyLoop = new THREE.Mesh(
                    track(new THREE.TorusGeometry(0.07, 0.02, 12, 24).rotateY(Math.PI / 2)),
                    loopMat
                )
                keyLoop.position.y = 0.6
                g.add(keyMesh, keyLoop)
            }
            return g
        }

        // Camera & Resize
        const resize = () => {
            const w = stage.clientWidth || 1
            const h = stage.clientHeight || 1
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
            renderer.setSize(w, h, false)
            camera.aspect = w / h
            camera.updateProjectionMatrix()

            // Frame full height (y = 0.4..3.4) comfortably ~17% larger without clipping
            const aspectScale = clamp(1.02 / Math.max(camera.aspect, 0.72), 1, 1.38)
            camera.position.set(LOOK_TARGET.x, LOOK_TARGET.y, 5.45 * aspectScale)
            camera.lookAt(LOOK_TARGET)
            renderer.render(scene, camera)
        }
        resize()
        const ro = new ResizeObserver(resize)
        ro.observe(stage)

        let world = null
        let rafId = null
        let io = null
        let entranceTl = null

        const raycaster = new THREE.Raycaster()
        const pointerNdc = new THREE.Vector2()
        const planeZ = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
        const hitPoint = new THREE.Vector3()
        let pointerInside = false
        let pulseBoost = 0

        const updatePointer = (e) => {
            const rect = canvas.getBoundingClientRect()
            if (rect.width <= 0 || rect.height <= 0) return
            const inX = e.clientX >= rect.left && e.clientX <= rect.right
            const inY = e.clientY >= rect.top && e.clientY <= rect.bottom
            pointerInside = inX && inY
            if (!pointerInside) return
            pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
            pointerNdc.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1)
        }
        const onPointerDown = (e) => {
            updatePointer(e)
            pulseBoost = 0.25
        }
        const onPointerLeave = () => {
            pointerInside = false
        }

        loadRapier()
            .then(() => {
                if (destroyed) return

                world = new RAPIER.World({ x: 0, y: -9.81, z: 0 })
                const chainData = []

                CHARM_SPECS.forEach((spec) => {
                    const rad = THREE.MathUtils.degToRad(spec.thetaDeg - 90)
                    const base = new THREE.Vector3(
                        RING_CENTER.x + RING_RADIUS * Math.cos(rad),
                        RING_CENTER.y + RING_RADIUS * Math.sin(rad),
                        0
                    )

                    // 1. Fixed Anchor on keyring
                    const anchor = world.createRigidBody(
                        RAPIER.RigidBodyDesc.fixed().setTranslation(base.x, base.y, 0)
                    )

                    // 2. Start Ring
                    const startRing = world.createRigidBody(
                        RAPIER.RigidBodyDesc.dynamic()
                            .setTranslation(base.x, base.y, 0)
                            .setLinearDamping(2.3)
                            .setAngularDamping(2.9)
                    )
                    world.createCollider(
                        RAPIER.ColliderDesc.cuboid(0.015, 0.12, 0.12)
                            .setDensity(5)
                            .setCollisionGroups(packGroups(GRP_CHAIN, GRP_TAGS | GRP_CHAIN)),
                        startRing
                    )
                    world.createImpulseJoint(
                        RAPIER.JointData.spherical({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }),
                        anchor,
                        startRing,
                        true
                    )
                    const startRingMesh = new THREE.Mesh(startRingGeo, ringMat)
                    keychainGroup.add(startRingMesh)

                    // 3. Chain Links hanging vertically beneath anchor
                    const linkBodies = []
                    let prevBody = startRing
                    const firstAnchor = { x: 0, y: -0.12, z: 0 }

                    for (let i = 0; i < spec.links; i++) {
                        const lb = world.createRigidBody(
                            RAPIER.RigidBodyDesc.dynamic()
                                .setTranslation(base.x, base.y - (i + 1) * spec.linkLen, 0)
                                .setLinearDamping(2.3)
                                .setAngularDamping(2.9)
                        )
                        world.createCollider(
                            RAPIER.ColliderDesc.ball(0.1)
                                .setDensity(1)
                                .setCollisionGroups(packGroups(GRP_CHAIN, GRP_NONE)),
                            lb
                        )
                        if (i === 0) {
                            world.createImpulseJoint(
                                RAPIER.JointData.spherical(firstAnchor, { x: 0, y: 0, z: 0 }),
                                prevBody,
                                lb,
                                true
                            )
                        } else {
                            world.createImpulseJoint(
                                RAPIER.JointData.rope(spec.linkLen, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }),
                                prevBody,
                                lb,
                                true
                            )
                        }
                        linkBodies.push(lb)
                        prevBody = lb
                    }

                    // 4. End Ring
                    const endY = base.y - spec.links * spec.linkLen - 0.08
                    const endRing = world.createRigidBody(
                        RAPIER.RigidBodyDesc.dynamic()
                            .setTranslation(base.x, endY, 0)
                            .setLinearDamping(2.3)
                            .setAngularDamping(2.9)
                    )
                    world.createCollider(
                        RAPIER.ColliderDesc.cuboid(0.015, 0.08, 0.08)
                            .setDensity(5)
                            .setCollisionGroups(packGroups(GRP_CHAIN, GRP_TAGS | GRP_CHAIN)),
                        endRing
                    )
                    world.createImpulseJoint(
                        RAPIER.JointData.spherical({ x: 0, y: -0.08, z: 0 }, { x: 0, y: 0, z: 0 }),
                        prevBody,
                        endRing,
                        true
                    )
                    const endRingMesh = new THREE.Mesh(endRingGeo, ringMat)
                    keychainGroup.add(endRingMesh)

                    // 5. Charm Body
                    const charm = world.createRigidBody(
                        RAPIER.RigidBodyDesc.dynamic()
                            .setTranslation(base.x, endY - spec.offset, spec.z)
                            .setLinearDamping(2.3)
                            .setAngularDamping(2.9)
                    )
                    const colDesc =
                        spec.shape === 'ball'
                            ? RAPIER.ColliderDesc.ball(spec.radius)
                            : RAPIER.ColliderDesc.cuboid(...spec.extents)
                    world.createCollider(
                        colDesc.setDensity(spec.density).setCollisionGroups(packGroups(GRP_TAGS, GRP_TAGS)),
                        charm
                    )
                    world.createImpulseJoint(
                        RAPIER.JointData.fixed(
                            { x: 0, y: 0, z: 0 },
                            { x: 0, y: 0, z: 0, w: 1 },
                            { x: 0, y: spec.offset, z: 0 },
                            { x: 0, y: 0, z: 0, w: 1 }
                        ),
                        endRing,
                        charm,
                        true
                    )
                    const phiRad = THREE.MathUtils.degToRad(spec.phiDeg - 90)
                    charm.addForce({ x: 0.75 * Math.cos(phiRad), y: 0.75 * Math.sin(phiRad), z: spec.z }, true)

                    const charmMesh = buildCharmVisual(spec.type)
                    keychainGroup.add(charmMesh)

                    const linksInstanced = new THREE.InstancedMesh(
                        spec.isBead ? beadLinkGeo : metalLinkGeo,
                        spec.isBead ? cobaltBeadMat : linkMat,
                        spec.links
                    )
                    linksInstanced.frustumCulled = false
                    linksInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
                    keychainGroup.add(linksInstanced)

                    const linkDirs = linkBodies.map(() => new THREE.Vector3(0, -1, 0))
                    chainData.push({
                        spec,
                        startRing,
                        startRingMesh,
                        linkBodies,
                        linksInstanced,
                        linkDirs,
                        endRing,
                        endRingMesh,
                        charm,
                        charmMesh,
                    })
                })

                const _v1 = new THREE.Vector3()
                const _v2 = new THREE.Vector3()
                const _dir = new THREE.Vector3()
                const _up = new THREE.Vector3(0, 1, 0)
                const _q = new THREE.Quaternion()
                const _twist = new THREE.Quaternion()
                const _m = new THREE.Matrix4()
                const _s = new THREE.Vector3(1, 1, 1)
                const _zAxis = new THREE.Vector3(0, 0, 1)
                const _yAxis = new THREE.Vector3(0, 1, 0)
                const _idQ = new THREE.Quaternion()

                const clampYaw = (body, limitRad) => {
                    if (body.isSleeping()) return
                    const rot = body.rotation()
                    _q.set(rot.x, rot.y, rot.z, rot.w)
                    _dir.copy(_zAxis).applyQuaternion(_q)
                    const yaw = Math.atan2(_dir.x, _dir.z)
                    if (Math.abs(yaw) > limitRad) {
                        const correction = Math.sign(yaw) * limitRad - yaw
                        _twist.setFromAxisAngle(_yAxis, correction)
                        _q.premultiply(_twist)
                        body.setRotation({ x: _q.x, y: _q.y, z: _q.z, w: _q.w }, false)
                        const av = body.angvel()
                        body.setAngvel({ x: av.x, y: 0, z: av.z }, false)
                    }
                }

                const syncVisuals = (dt) => {
                    const lerpAlpha = Math.min(1, 12 * dt)
                    chainData.forEach((c) => {
                        const srp = c.startRing.translation()
                        const srr = c.startRing.rotation()
                        c.startRingMesh.position.set(srp.x, srp.y, srp.z)
                        c.startRingMesh.quaternion.set(srr.x, srr.y, srr.z, srr.w)

                        const erp = c.endRing.translation()
                        const err = c.endRing.rotation()
                        c.endRingMesh.position.set(erp.x, erp.y, erp.z)
                        c.endRingMesh.quaternion.set(err.x, err.y, err.z, err.w)

                        const cp = c.charm.translation()
                        const cr = c.charm.rotation()
                        c.charmMesh.position.set(cp.x, cp.y, cp.z)
                        c.charmMesh.quaternion.set(cr.x, cr.y, cr.z, cr.w)

                        const len = c.linkBodies.length
                        for (let i = 0; i < len; i++) {
                            const p = c.linkBodies[i].translation()
                            _v1.set(p.x, p.y, p.z)
                            if (i < len - 1) {
                                const np = c.linkBodies[i + 1].translation()
                                _v2.set(np.x, np.y, np.z).sub(_v1)
                            } else {
                                const pp = c.linkBodies[i - 1].translation()
                                _v2.copy(_v1).sub(_dir.set(pp.x, pp.y, pp.z))
                            }
                            if (_v2.lengthSq() > 1e-6) _v2.normalize()
                            else _v2.set(0, -1, 0)

                            c.linkDirs[i].lerp(_v2, lerpAlpha).normalize()
                            _q.setFromUnitVectors(_up, c.linkDirs[i])
                            if (!c.spec.isBead) {
                                const twistRad = THREE.MathUtils.degToRad(i * 16 + (i % 2) * 90)
                                _twist.setFromAxisAngle(_up, twistRad)
                                _q.multiply(_twist)
                            }
                            _m.compose(_v1, _q, _s)
                            c.linksInstanced.setMatrixAt(i, _m)
                        }
                        c.linksInstanced.instanceMatrix.needsUpdate = true
                    })
                }

                // Pre-settle physics gently so charms hang organically from frame 1
                const warmupSteps = reducedMotion ? 200 : 48
                for (let i = 0; i < warmupSteps; i++) world.step()

                if (!reducedMotion) {
                    // Drop the whole keychain cleanly from above with elastic bounce + subtle chain sway
                    entranceTl = gsap.to(keychainGroup.position, {
                        y: 0,
                        duration: 1.35,
                        delay: 0.08,
                        ease: 'elastic.out(1, 0.78)',
                        onStart: () => {
                            chainData.forEach(({ charm }, idx) => {
                                charm.applyImpulse(
                                    {
                                        x: (idx - 2) * 0.14,
                                        y: 0.32,
                                        z: (idx % 2 === 0 ? 1 : -1) * 0.1,
                                    },
                                    true
                                )
                            })
                        },
                    })
                }

                syncVisuals(0.16)
                renderer.render(scene, camera)

                if (reducedMotion) return

                window.addEventListener('pointermove', updatePointer, { passive: true })
                canvas.addEventListener('pointerdown', onPointerDown)
                canvas.addEventListener('pointerleave', onPointerLeave)

                let isVisible = true
                io = new IntersectionObserver(
                    ([entry]) => {
                        isVisible = entry.isIntersecting
                    },
                    { rootMargin: '140px 0px' }
                )
                io.observe(stage)

                let lastTime = performance.now()
                let accumulator = 0
                const FIXED_DT = 1 / 60

                const loop = (now) => {
                    const rawDt = Math.min(0.1, (now - lastTime) / 1000)
                    lastTime = now

                    if (isVisible && !document.hidden) {
                        accumulator += rawDt
                        const applyTap = pulseBoost > 0
                        while (accumulator >= FIXED_DT) {
                            if (pointerInside || applyTap) {
                                raycaster.setFromCamera(pointerNdc, camera)
                                if (raycaster.ray.intersectPlane(planeZ, hitPoint)) {
                                    const strength = applyTap ? 7.5 : 4.6
                                    chainData.forEach(({ charm }) => {
                                        const p = charm.translation()
                                        const dx = p.x - hitPoint.x
                                        const dy = p.y + keychainGroup.position.y - hitPoint.y
                                        const dz = p.z - hitPoint.z
                                        const d = Math.hypot(dx, dy, dz)
                                        if (d > 0.001 && d < 2.15) {
                                            const mag =
                                                (strength * Math.pow(1 - d / 2.15, 2) * FIXED_DT) / d
                                            charm.applyImpulse({ x: dx * mag, y: dy * mag, z: dz * mag }, true)
                                        }
                                    })
                                }
                            }

                            world.step()
                            accumulator -= FIXED_DT
                        }
                        if (pulseBoost > 0) pulseBoost = Math.max(0, pulseBoost - rawDt)

                        chainData.forEach(({ startRing, endRing, charm }) => {
                            clampYaw(startRing, THREE.MathUtils.degToRad(15))
                            clampYaw(endRing, THREE.MathUtils.degToRad(12))
                            clampYaw(charm, THREE.MathUtils.degToRad(12))
                            if (!charm.isSleeping()) {
                                const r = charm.rotation()
                                _q.set(r.x, r.y, r.z, r.w).slerp(_idQ, 0.001)
                                charm.setRotation({ x: _q.x, y: _q.y, z: _q.z, w: _q.w }, false)
                            }
                        })

                        syncVisuals(rawDt)
                        renderer.render(scene, camera)
                    }

                    rafId = requestAnimationFrame(loop)
                }
                rafId = requestAnimationFrame(loop)
            })
            .catch(() => {
                if (!destroyed) setFailed(true)
            })

        return () => {
            destroyed = true
            if (rafId !== null) cancelAnimationFrame(rafId)
            if (entranceTl) entranceTl.kill()
            if (io) io.disconnect()
            ro.disconnect()
            window.removeEventListener('pointermove', updatePointer)
            canvas.removeEventListener('pointerdown', onPointerDown)
            canvas.removeEventListener('pointerleave', onPointerLeave)
            if (world) {
                try {
                    world.free()
                } catch {
                    // ignore if already freed
                }
            }
            disposables.forEach((d) => d.dispose?.())
            roomEnv.dispose()
            envRT.dispose()
            pmrem.dispose()
            renderer.dispose()
            canvas.remove()
        }
    }, [])

    if (failed) {
        return (
            <div className="relative w-full h-[400px] sm:h-[460px] lg:h-[540px] flex items-center justify-center rounded-2xl border border-white/10 bg-white/[0.02] text-gray-500 text-sm">
                Interactive 3D keychain unavailable
            </div>
        )
    }

    return (
        <div
            ref={stageRef}
            className="relative w-full h-[400px] sm:h-[460px] lg:h-[540px] select-none overflow-visible"
        >
            {/* Soft dark studio spotlight behind the hanging keychain */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[360px] h-[360px] rounded-full blur-[95px] opacity-60"
                style={{
                    background:
                        'radial-gradient(circle, rgba(59,130,246,0.34) 0%, rgba(255,90,31,0.22) 52%, rgba(0,0,0,0) 78%)',
                }}
            />
            <p className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] font-mono tracking-[0.22em] text-gray-400 uppercase whitespace-nowrap z-10">
                Hover to swing charms
            </p>
        </div>
    )
}
