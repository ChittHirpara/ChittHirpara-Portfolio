import { useEffect, useRef } from 'react'
import {
    ACESFilmicToneMapping,
    CanvasTexture,
    Color,
    DataTexture,
    Group,
    LinearFilter,
    LinearMipmapLinearFilter,
    Mesh,
    PerspectiveCamera,
    PlaneGeometry,
    RepeatWrapping,
    RGBAFormat,
    Scene,
    ShaderMaterial,
    SRGBColorSpace,
    Vector2,
    WebGLRenderer,
} from 'three'

// ─── KIMI Hero Constants (clean portrait + contour field + hover reveal) ────
const HEAD_HEIGHT = 5.4
const HEAD_EXTEND = 0.14
const CAMERA_FOV = 35
const CAMERA_Y = 0.1
const BACKDROP_Z = -3
const STATIC_POSE = { x: 0.3, y: 0.1 }

const DEFAULT_PARAMS = {
    cameraZ: 6.5,
    subjectScale: 1.0,
    subjectX: 0,
    subjectY: 0,
    subjectParallax: 0.022,
    riseDistance: 160,
    riseDuration: 1.8,
    headScale: 0.68,
    headY: 0.34,
    headParallax: 0.008,
    headRelight: 0.42,
    trailRadius: 0.56,
    trailIdleScale: 0.45,
    trailTaper: 1.8,
    trailTaperIdle: 1.5,
    trailTaperFast: 1.2,
    trailLength: 0.72,
    revealThreshold: 0.08,
    revealEdge: 0.042,
    revealWarp: 1.02,
    revealWarpScale: 2.15,
    revealSpeed: 1.25,
    pointerLerp: 0.17,
    pacePeak: 0.011,
    paceAttack: 0.22,
    paceThreshold: 0.005,
    paceRamp: 0.06,
    bgLineScale: 3.8,
    bgLineCount: 2.5,
    bgLineThickness: 1.4,
    bgLineOpacity: 0.85,
    bgWaveAmount: 0.37,
    bgWaveSpeed: 1.66,
    bgRevealLightness: 0.76,
    bgRevealLightnessAlt: 0.62,
    bgRevealOpacity: 1,
    introDuration: 1.8,
}

function getSceneTier() {
    const coarse = window.matchMedia('(hover: none) and (pointer: coarse)').matches
    const width = window.innerWidth
    const name = width < 768 || (coarse && width < 1024) ? 'mobile' : coarse || width < 1280 ? 'tablet' : 'desktop'
    const mobile = name === 'mobile'
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    return {
        name,
        mobile,
        coarsePointer: coarse,
        reducedMotion,
        maxDpr: mobile ? 1 : name === 'tablet' ? 1.25 : 1.5,
        frameInterval: name === 'desktop' ? 0 : 1000 / 60 - 2,
        pointerEnabled: !coarse && !reducedMotion,
        antialias: name === 'desktop',
        trailSamples: mobile ? 28 : name === 'tablet' ? 44 : 72,
        outline: !mobile,
        reveal: !mobile,
        freeze: reducedMotion,
    }
}

// ─── Procedural Noise Texture (replaces external noise.webp) ────────
function createSeamlessNoiseTexture(size = 128) {
    const grid = new Float32Array(size * size)
    let seed = 1337
    const rand = () => {
        seed = (seed * 16807) % 2147483647
        return (seed - 1) / 2147483646
    }
    for (let i = 0; i < grid.length; i++) grid[i] = rand()

    const sample = (x, y) => grid[(((y % size) + size) % size) * size + (((x % size) + size) % size)]
    const octave = (fx, fy, freq) => {
        const x = fx * freq
        const y = fy * freq
        const x0 = Math.floor(x)
        const y0 = Math.floor(y)
        const sx = (x - x0) * (x - x0) * (3 - 2 * (x - x0))
        const sy = (y - y0) * (y - y0) * (3 - 2 * (y - y0))
        const nx0 = sample(x0, y0) + (sample(x0 + 1, y0) - sample(x0, y0)) * sx
        const nx1 = sample(x0, y0 + 1) + (sample(x0 + 1, y0 + 1) - sample(x0, y0 + 1)) * sx
        return nx0 + (nx1 - nx0) * sy
    }

    const data = new Uint8Array(size * size * 4)
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const val = octave(x / size, y / size, 8) * 0.55 + octave(x / size, y / size, 16) * 0.3 + octave(x / size, y / size, 32) * 0.15
            const b = Math.max(0, Math.min(255, Math.round(val * 255)))
            const idx = (y * size + x) * 4
            data[idx] = b
            data[idx + 1] = b
            data[idx + 2] = b
            data[idx + 3] = 255
        }
    }

    const tex = new DataTexture(data, size, size, RGBAFormat)
    tex.wrapS = RepeatWrapping
    tex.wrapT = RepeatWrapping
    tex.minFilter = LinearFilter
    tex.magFilter = LinearFilter
    tex.needsUpdate = true
    return tex
}

// ─── Generate Cutout Diffuse, Alpha, Depth & Normal Maps from Portrait ──
function loadPortraitMaps(src) {
    return new Promise((resolve, reject) => {
        const img = new Image()
        img.crossOrigin = 'anonymous'
        img.onload = () => {
            const size = 512
            const c = document.createElement('canvas')
            c.width = size
            c.height = size
            const ctx = c.getContext('2d')
            ctx.drawImage(img, 0, 0, size, size)
            const imgData = ctx.getImageData(0, 0, size, size)
            const px = imgData.data

            // Extract real alpha channel from transparent PNG cutout + build depth & Sobel normals
            const alphaArr = new Uint8Array(size * size * 4)
            const depthArr = new Uint8Array(size * size * 4)
            const normalArr = new Uint8Array(size * size * 4)
            const lum = new Float32Array(size * size)

            for (let y = 0; y < size; y++) {
                for (let x = 0; x < size; x++) {
                    const i = y * size + x
                    const p = i * 4
                    const byteA = px[p + 3]
                    const a = byteA / 255

                    alphaArr[p] = byteA
                    alphaArr[p + 1] = byteA
                    alphaArr[p + 2] = byteA
                    alphaArr[p + 3] = 255

                    // Smooth radial dome depth centered on face & upper torso
                    const nx = (x / size - 0.5) * 2
                    const ny = (y / size - 0.36) * 2
                    const dome = Math.max(0, 1 - (nx * nx * 0.9 + ny * ny * 0.5))
                    const l = (px[p] * 0.299 + px[p + 1] * 0.587 + px[p + 2] * 0.114) / 255
                    const d = Math.min(1, dome * 0.72 + l * 0.28) * a
                    lum[i] = d
                    const byteD = Math.round(d * 255)
                    depthArr[p] = byteD
                    depthArr[p + 1] = byteD
                    depthArr[p + 2] = byteD
                    depthArr[p + 3] = 255
                }
            }

            // Compute Sobel normal map from depth + luminance
            for (let y = 0; y < size; y++) {
                for (let x = 0; x < size; x++) {
                    const xm = Math.max(0, x - 2)
                    const xp = Math.min(size - 1, x + 2)
                    const ym = Math.max(0, y - 2)
                    const yp = Math.min(size - 1, y + 2)
                    const dx = (lum[y * size + xp] - lum[y * size + xm]) * 2.2
                    const dy = (lum[yp * size + x] - lum[ym * size + x]) * 2.2
                    const invLen = 1 / Math.hypot(-dx, dy, 1)
                    const p = (y * size + x) * 4
                    normalArr[p] = Math.round(((-dx * invLen) * 0.5 + 0.5) * 255)
                    normalArr[p + 1] = Math.round(((dy * invLen) * 0.5 + 0.5) * 255)
                    normalArr[p + 2] = Math.round(((1 * invLen) * 0.5 + 0.5) * 255)
                    normalArr[p + 3] = 255
                }
            }

            const diffuseTex = new CanvasTexture(c)
            diffuseTex.colorSpace = SRGBColorSpace
            diffuseTex.minFilter = LinearMipmapLinearFilter
            diffuseTex.generateMipmaps = true

            const alphaTex = new DataTexture(alphaArr, size, size, RGBAFormat)
            alphaTex.flipY = true
            alphaTex.minFilter = LinearFilter
            alphaTex.magFilter = LinearFilter
            alphaTex.needsUpdate = true

            const depthTex = new DataTexture(depthArr, size, size, RGBAFormat)
            depthTex.flipY = true
            depthTex.minFilter = LinearFilter
            depthTex.magFilter = LinearFilter
            depthTex.needsUpdate = true

            const normalTex = new DataTexture(normalArr, size, size, RGBAFormat)
            normalTex.flipY = true
            normalTex.minFilter = LinearFilter
            normalTex.magFilter = LinearFilter
            normalTex.needsUpdate = true

            resolve({ diffuseTex, alphaTex, depthTex, normalTex })
        }
        img.onerror = reject
        img.src = src
    })
}

// ─── KIMI GLSL Shaders (backdrop contour waves & portrait relighting) ──

// ─── KIMI GLSL Shaders (verbatim math) ─────────────────────────────
const buildRevealDeclarations = (samples) => /* glsl */ `
  uniform vec2 uTrail[${samples}];
  uniform vec2 uTrailMin;
  uniform vec2 uTrailMax;
  uniform float uPace;
  uniform float uAspect;
  uniform float uRadius;
  uniform float uIdleScale;
  uniform float uTaper;
  uniform float uTaperIdle;
  uniform float uTaperFast;
  uniform float uLength;
  uniform float uGateStart;
  uniform float uGateWidth;
  uniform float uWarpScale;
  uniform float uTime;
  uniform float uEdge;
  uniform float uThreshold;
  uniform float uWarp;
  uniform float uRevealMix;
  uniform sampler2D uNoiseTex;

  float revealSegment(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a;
    vec2 ba = b - a;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
    return length(pa - ba * h);
  }

  float revealTrail(vec2 ndc) {
    float gate = smoothstep(uGateStart, uGateStart + uGateWidth, uPace);
    if (gate <= 0.0) return 0.0;

    vec2 bounded = vec2(ndc.x * uAspect, ndc.y);
    if (any(lessThan(bounded, uTrailMin)) || any(greaterThan(bounded, uTrailMax))) {
      return 0.0;
    }

    vec2 point = bounded;
    if (uWarp > 0.001) {
      vec2 noiseUv = ndc * 0.5 + 0.5;
      float nx = texture2D(uNoiseTex, noiseUv * uWarpScale + vec2(uTime * 0.07, uTime * 0.05)).r;
      float ny = texture2D(uNoiseTex, noiseUv * uWarpScale * 1.4 - vec2(uTime * 0.06, uTime * 0.09)).r;
      point += (vec2(nx, ny) - 0.5) * uWarp * 0.22;
    }

    float radius = uRadius * mix(uIdleScale, 1.0, uPace);
    float taper = uTaper * mix(uTaperIdle, uTaperFast, uPace);
    float span = max(uLength * float(${samples} - 1), 1.0);
    float ceiling = uThreshold + uEdge;
    float trail = 0.0;

    for (int i = 0; i < ${samples} - 1; i++) {
      if (float(i) >= span) break;
      float weight = pow(1.0 - float(i) / span, taper);
      if (weight <= trail) break;

      vec2 a = vec2(uTrail[i].x * uAspect, uTrail[i].y);
      vec2 b = vec2(uTrail[i + 1].x * uAspect, uTrail[i + 1].y);
      float r = radius * weight;
      trail = max(trail, weight * smoothstep(r, r * 0.35, revealSegment(point, a, b)));
      if (trail >= ceiling) break;
    }

    return smoothstep(uThreshold - uEdge, uThreshold + uEdge, trail) * gate;
  }
`

const backdropVertex = /* glsl */ `
  varying vec4 vBackdropClip;
  void main() {
    vec4 clip = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    vBackdropClip = clip;
    gl_Position = clip;
  }
`

const buildBackdropFragment = (samples) => /* glsl */ `
  varying vec4 vBackdropClip;
  uniform vec3 uBackground;
  uniform vec3 uLineColor;
  uniform vec3 uRevealColor;
  uniform vec3 uRevealColorAlt;
  uniform float uLineScale;
  uniform float uLineCount;
  uniform float uLineThickness;
  uniform float uLineOpacity;
  uniform float uWaveAmount;
  uniform float uWaveSpeed;
  uniform float uRevealOpacity;
  ${buildRevealDeclarations(samples)}

  float backdropField(vec2 p, float t) {
    float f = sin(p.x * 1.00 + t * 0.60) * 0.50;
    f += sin(p.y * 0.85 - t * 0.45) * 0.45;
    f += sin((p.x + p.y) * 0.65 + t * 0.35) * 0.35;
    f += sin((p.x - p.y) * 0.95 - t * 0.55) * 0.25;
    return f * 0.5 + 0.5;
  }

  void main() {
    vec2 ndc = vBackdropClip.xy / vBackdropClip.w;
    vec2 p = vec2(ndc.x * uAspect, ndc.y) * uLineScale;

    float t = uTime * uWaveSpeed;
    vec2 q = p;
    q.x += sin(p.y * 0.8 + t * 0.7) * uWaveAmount;
    q.y += cos(p.x * 0.7 - t * 0.6) * uWaveAmount;

    float scaled = backdropField(q, t) * uLineCount;
    float w = max(fwidth(scaled) * uLineThickness, 1e-5);
    float line = 1.0 - smoothstep(0.0, w, abs(fract(scaled) - 0.5));

    vec3 color = mix(uBackground, uLineColor, line * uLineOpacity * uRevealMix);

    float parity = mod(floor(scaled + 0.5), 2.0);
    vec3 revealShade = mix(uRevealColor, uRevealColorAlt, parity);

    if (uRevealOpacity > 0.001) {
      color = mix(
        color,
        revealShade,
        revealTrail(ndc) * uRevealMix * uRevealOpacity
      );
    }

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`

const headVertex = /* glsl */ `
  uniform float uExtend;
  varying vec2 vUv;
  void main() {
    vUv = vec2(uv.x, 1.0 - (1.0 - uv.y) * (1.0 + uExtend));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const headFragment = /* glsl */ `
  uniform sampler2D uDiffuse;
  uniform sampler2D uDepth;
  uniform sampler2D uAlpha;
  uniform sampler2D uNormal;
  uniform vec2 uParallax;
  uniform float uReveal;
  uniform float uDepthScale;
  uniform float uRelight;
  varying vec2 vUv;
  void main() {
    float depth = texture2D(uDepth, vUv).r;
    vec2 offset = uParallax * (depth - 0.5) * uDepthScale;
    vec2 uv = vUv + offset;
    vec4 color = texture2D(uDiffuse, uv);
    float alpha = texture2D(uAlpha, uv).r;

    vec3 normal = normalize(texture2D(uNormal, uv).rgb * 2.0 - 1.0);
    vec3 lightDir = normalize(vec3(uParallax * 1.6, 1.0));
    float lambert = max(dot(normal, lightDir), 0.0) - 0.72;
    vec3 lit = color.rgb * (1.0 + lambert * uRelight);

    gl_FragColor = vec4(clamp(lit, 0.0, 1.0), alpha * uReveal);
    #include <colorspace_fragment>
  }
`

class KimiHeroScene {
    constructor(canvas, onReady) {
        this.tier = getSceneTier()
        this.samples = this.tier.trailSamples
        this.trail = Array.from({ length: this.samples }, () => new Vector2(STATIC_POSE.x, -STATIC_POSE.y))
        this.onReady = onReady
        this.ready = false
        this.disposed = false
        this.settled = false
        this.startTime = null
        this.readyAt = null
        this.riseStarted = false
        this.riseAt = null
        this.intro = 0
        this.reveal = 0
        this.pace = 0
        this.aspect = 1
        this.viewportHeight = 1
        this.viewportWidth = 1
        this.pointerSeen = false
        this.pointer = { x: 0, y: 0 }
        this.smoothed = { x: 0, y: 0 }
        this.lastSmoothed = { x: 0, y: 0 }

        if (!this.tier.pointerEnabled) this.parkPointer()

        this.renderer = new WebGLRenderer({
            canvas,
            alpha: false,
            antialias: this.tier.antialias,
            stencil: false,
            powerPreference: this.tier.mobile ? 'default' : 'high-performance',
        })
        this.renderer.setClearColor(new Color('#f7fafb'))
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.tier.maxDpr))
        this.renderer.toneMapping = ACESFilmicToneMapping

        this.scene = new Scene()
        this.camera = new PerspectiveCamera(CAMERA_FOV, 1, 0.1, 50)
        this.camera.position.set(0, CAMERA_Y, DEFAULT_PARAMS.cameraZ)

        this.subjectGroup = new Group()
        this.scene.add(this.subjectGroup)

        void this.load()
    }

    beginRise() {
        this.riseStarted = true
    }

    parkPointer() {
        this.pointer = { ...STATIC_POSE }
        this.smoothed = { ...STATIC_POSE }
        this.lastSmoothed = { ...STATIC_POSE }
        this.pointerSeen = false
    }

    setPointer(x, y) {
        const dx = x - this.pointer.x
        const dy = y - this.pointer.y
        this.pointer.x = x
        this.pointer.y = y
        if (!this.pointerSeen) {
            this.pointerSeen = true
            this.smoothed.x = x
            this.smoothed.y = y
            this.lastSmoothed.x = x
            this.lastSmoothed.y = y
        } else if (this.tier.pointerEnabled) {
            const moveDist = Math.hypot(dx, dy)
            if (moveDist > 0.001) {
                this.pace = Math.max(this.pace, Math.min(1, 0.34 + moveDist * 14))
            }
        }
    }

    retune() {
        const fresh = getSceneTier()
        const prev = this.tier
        this.tier = {
            ...fresh,
            antialias: prev.antialias,
            trailSamples: prev.trailSamples,
        }
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.tier.maxDpr))
        if (!this.tier.pointerEnabled) this.parkPointer()
        else if (!prev.pointerEnabled) this.pointerSeen = false
        if (!this.tier.freeze) this.settled = false
        return this.tier
    }

    resize(width, height) {
        const w = Math.max(width, 1)
        const h = Math.max(height, 1)
        this.renderer.setSize(w, h, false)
        this.viewportHeight = h
        this.viewportWidth = w
        this.aspect = w / h
        this.camera.aspect = this.aspect
        this.camera.updateProjectionMatrix()
        if (this.revealUniforms) this.revealUniforms.uAspect.value = this.aspect
    }

    async load() {
        try {
            const portraitMaps = await loadPortraitMaps('/images/chitt-hero-cutout.png')
            if (this.disposed) return

            this.noiseTex = createSeamlessNoiseTexture(128)

            this.revealUniforms = {
                uTrail: { value: this.trail },
                uTrailMin: { value: new Vector2(-1e3, -1e3) },
                uTrailMax: { value: new Vector2(1e3, 1e3) },
                uPace: { value: 0 },
                uAspect: { value: this.aspect },
                uRadius: { value: DEFAULT_PARAMS.trailRadius },
                uIdleScale: { value: DEFAULT_PARAMS.trailIdleScale },
                uTaper: { value: DEFAULT_PARAMS.trailTaper },
                uTaperIdle: { value: DEFAULT_PARAMS.trailTaperIdle },
                uTaperFast: { value: DEFAULT_PARAMS.trailTaperFast },
                uLength: { value: DEFAULT_PARAMS.trailLength },
                uGateStart: { value: DEFAULT_PARAMS.paceThreshold },
                uGateWidth: { value: DEFAULT_PARAMS.paceRamp },
                uWarpScale: { value: DEFAULT_PARAMS.revealWarpScale },
                uTime: { value: 0 },
                uThreshold: { value: DEFAULT_PARAMS.revealThreshold },
                uEdge: { value: DEFAULT_PARAMS.revealEdge },
                uWarp: { value: DEFAULT_PARAMS.revealWarp },
                uRevealMix: { value: 0 },
                uNoiseTex: { value: this.noiseTex },
            }

            this.buildHead(portraitMaps)
            this.buildBackdrop()

            this.reveal = 1
            this.portraitTextures = [
                portraitMaps.diffuseTex,
                portraitMaps.depthTex,
                portraitMaps.alphaTex,
                portraitMaps.normalTex,
            ]
            for (const tex of [...this.portraitTextures, this.noiseTex]) {
                this.renderer.initTexture(tex)
            }
            await this.renderer.compileAsync(this.scene, this.camera)
            if (this.disposed) return
            this.renderer.render(this.scene, this.camera)

            this.ready = true
            this.onReady?.()
        } catch (err) {
            console.error('Hero scene load error:', err)
            this.ready = true
            this.onReady?.()
        }
    }

    buildHead({ diffuseTex, depthTex, alphaTex, normalTex }) {
        this.headMaterial = new ShaderMaterial({
            vertexShader: headVertex,
            fragmentShader: headFragment,
            uniforms: {
                uDiffuse: { value: diffuseTex },
                uDepth: { value: depthTex },
                uAlpha: { value: alphaTex },
                uNormal: { value: normalTex },
                uParallax: { value: new Vector2() },
                uReveal: { value: 1 },
                uDepthScale: { value: DEFAULT_PARAMS.headParallax },
                uRelight: { value: DEFAULT_PARAMS.headRelight },
                uExtend: { value: HEAD_EXTEND },
            },
            transparent: true,
        })
        const geometry = new PlaneGeometry(HEAD_HEIGHT, HEAD_HEIGHT * (1 + HEAD_EXTEND))
        const head = new Mesh(geometry, this.headMaterial)
        head.position.set(0, -0.55, 0)
        this.headMesh = head
        this.subjectGroup.add(head)
    }

    buildBackdrop() {
        this.backdropMaterial = new ShaderMaterial({
            vertexShader: backdropVertex,
            fragmentShader: buildBackdropFragment(this.samples),
            depthWrite: false,
            uniforms: {
                ...this.revealUniforms,
                uBackground: { value: new Color('#f7fafb') },
                uLineColor: { value: new Color('#dfe5e9') },
                uRevealColor: { value: new Color().setScalar(DEFAULT_PARAMS.bgRevealLightness) },
                uRevealColorAlt: { value: new Color().setScalar(DEFAULT_PARAMS.bgRevealLightnessAlt) },
                uLineScale: { value: DEFAULT_PARAMS.bgLineScale },
                uLineCount: { value: DEFAULT_PARAMS.bgLineCount },
                uLineThickness: { value: DEFAULT_PARAMS.bgLineThickness },
                uLineOpacity: { value: DEFAULT_PARAMS.bgLineOpacity },
                uWaveAmount: { value: DEFAULT_PARAMS.bgWaveAmount },
                uWaveSpeed: { value: DEFAULT_PARAMS.bgWaveSpeed },
                uRevealOpacity: { value: DEFAULT_PARAMS.bgRevealOpacity },
            },
        })
        const backdrop = new Mesh(new PlaneGeometry(1, 1), this.backdropMaterial)
        backdrop.position.z = BACKDROP_Z
        backdrop.renderOrder = -1
        this.backdropMesh = backdrop
        this.scene.add(backdrop)
    }

    writeTrailBounds() {
        const active = Math.min(this.trail.length, Math.ceil(DEFAULT_PARAMS.trailLength * (this.samples - 1)) + 1)
        const margin = DEFAULT_PARAMS.trailRadius + DEFAULT_PARAMS.revealWarp * 0.22 + 0.05
        let minX = Infinity
        let minY = Infinity
        let maxX = -Infinity
        let maxY = -Infinity
        for (let i = 0; i < active; i++) {
            const s = this.trail[i]
            const x = s.x * this.aspect
            if (x < minX) minX = x
            if (x > maxX) maxX = x
            if (s.y < minY) minY = s.y
            if (s.y > maxY) maxY = s.y
        }
        this.revealUniforms.uTrailMin.value.set(minX - margin, minY - margin)
        this.revealUniforms.uTrailMax.value.set(maxX + margin, maxY + margin)
    }

    update(time) {
        if (this.disposed || this.settled || !this.ready) return
        if (this.startTime === null) this.startTime = time
        const t = (time - this.startTime) / 1000
        const p = DEFAULT_PARAMS

        if (this.tier.freeze && this.reveal > 0.995 && this.intro >= 1) {
            this.settled = true
        }

        this.smoothed.x += (this.pointer.x - this.smoothed.x) * p.pointerLerp
        this.smoothed.y += (this.pointer.y - this.smoothed.y) * p.pointerLerp

        if (this.readyAt === null) this.readyAt = t
        this.intro = this.tier.freeze ? 1 : Math.min(1, (t - this.readyAt) / p.introDuration)

        // 200px rise (starts on beginRise)
        let remaining = 1
        if (this.tier.freeze) remaining = 0
        else if (this.riseStarted) {
            if (this.riseAt === null) this.riseAt = t
            const u = Math.min(1, (t - this.riseAt) / p.riseDuration)
            remaining = (1 - u) * (1 - u)
        }
        const visible = 2 * p.cameraZ * Math.tan((CAMERA_FOV * Math.PI) / 360)
        const riseOffset = remaining * p.riseDistance * (visible / this.viewportHeight)

        // Responsive subject scale on portrait screens
        const narrowFit =
            this.viewportWidth >= 1440 || this.aspect < 1.2
                ? 1
                : Math.max(0.9, Math.min(1, this.aspect / 1.778))

        this.subjectGroup.scale.setScalar(p.subjectScale * narrowFit)
        this.subjectGroup.position.x = p.subjectX + this.smoothed.x * p.subjectParallax
        this.subjectGroup.position.y = p.subjectY - this.smoothed.y * p.subjectParallax - riseOffset

        if (this.headMaterial) {
            this.headMaterial.uniforms.uParallax.value.set(this.smoothed.x, -this.smoothed.y)
            this.headMaterial.uniforms.uReveal.value = this.reveal
        }
        if (this.headMesh) {
            this.headMesh.scale.setScalar(p.headScale)
            this.headMesh.position.y = -0.55 + p.headY - (HEAD_HEIGHT * HEAD_EXTEND * p.headScale) / 2
        }

        const dtSec = Math.min(0.05, Math.max(0.001, (time - (this.prevTime ?? time)) / 1000))
        this.prevTime = time
        const step = Math.hypot(this.smoothed.x - this.lastSmoothed.x, this.smoothed.y - this.lastSmoothed.y)
        if (this.tier.pointerEnabled) {
            const target = Math.min(1, step / p.pacePeak)
            if (target > this.pace) {
                this.pace += (target - this.pace) * Math.min(1, p.paceAttack * (dtSec * 60))
            } else {
                this.pace += (target - this.pace) * (1 - Math.exp(-2.8 * dtSec))
            }
        }
        this.lastSmoothed.x = this.smoothed.x
        this.lastSmoothed.y = this.smoothed.y

        const oldest = this.trail.pop()
        if (oldest) {
            oldest.set(this.smoothed.x, -this.smoothed.y)
            this.trail.unshift(oldest)
        }

        if (this.revealUniforms) {
            this.revealUniforms.uTime.value = t * p.revealSpeed
            this.revealUniforms.uPace.value = this.pace
            this.revealUniforms.uRevealMix.value = this.reveal
            this.writeTrailBounds()
        }

        if (this.backdropMesh) {
            const distance = this.camera.position.z - BACKDROP_Z
            const height = 2 * distance * Math.tan((this.camera.fov * Math.PI) / 360) * 1.06
            this.backdropMesh.scale.set(height * this.aspect, height, 1)
        }

        this.renderer.render(this.scene, this.camera)
    }

    dispose() {
        this.disposed = true
        this.noiseTex?.dispose()
        if (this.portraitTextures) {
            this.portraitTextures.forEach((t) => t.dispose())
            this.portraitTextures = null
        }
        this.scene.traverse((obj) => {
            if (obj.geometry) obj.geometry.dispose()
            if (obj.material) {
                const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
                mats.forEach((m) => m.dispose())
            }
        })
        this.renderer.dispose()
    }
}

export default function HeroSceneCanvas({ onReady }) {
    const containerRef = useRef(null)
    const canvasRef = useRef(null)
    const sceneRef = useRef(null)
    const onReadyRef = useRef(onReady)
    useEffect(() => {
        onReadyRef.current = onReady
    }, [onReady])

    useEffect(() => {
        const container = containerRef.current
        const canvas = canvasRef.current
        if (!container || !canvas) return

        const heroScene = new KimiHeroScene(canvas, () => {
            heroScene.beginRise()
            onReadyRef.current?.()
        })
        sceneRef.current = heroScene
        heroScene.resize(container.clientWidth, container.clientHeight)

        let tier = heroScene.tier
        let inView = true
        let tailFrames = 10
        let lastRender = 0
        let rafId = null
        let resizeRaf = null
        let prevWidth = container.clientWidth
        let winW = window.innerWidth || 1
        let winH = window.innerHeight || 1

        const shouldRun = () =>
            !document.hidden &&
            window.scrollY <= winH * 1.15 &&
            (inView || tailFrames > 0)

        const ensureLoop = () => {
            if (!rafId && shouldRun()) {
                rafId = requestAnimationFrame(tick)
            }
        }

        const onPointerMove = (e) => {
            if (window.scrollY > winH * 1.15) return
            heroScene.setPointer((e.clientX / winW) * 2 - 1, (e.clientY / winH) * 2 - 1)
        }

        const syncPointer = (enabled) => {
            window.removeEventListener('pointermove', onPointerMove)
            if (enabled) window.addEventListener('pointermove', onPointerMove, { passive: true })
        }
        syncPointer(tier.pointerEnabled)

        const ro = new ResizeObserver(() => {
            if (resizeRaf) cancelAnimationFrame(resizeRaf)
            resizeRaf = requestAnimationFrame(() => {
                winW = window.innerWidth || 1
                winH = window.innerHeight || 1
                const w = container.clientWidth
                const h = container.clientHeight
                const coarse = window.matchMedia('(hover: none) and (pointer: coarse)').matches
                if (w !== prevWidth || coarse !== tier.coarsePointer) {
                    prevWidth = w
                    tier = heroScene.retune()
                    syncPointer(tier.pointerEnabled)
                } else if (coarse) {
                    return
                }
                heroScene.resize(w, h)
                ensureLoop()
            })
        })
        ro.observe(container)

        const io = new IntersectionObserver(
            ([entry]) => {
                inView = entry.isIntersecting
                if (inView) {
                    tailFrames = 10
                    ensureLoop()
                }
            },
            { threshold: 0.01 }
        )
        io.observe(container)

        const onScrollWake = () => ensureLoop()
        const onVisibilityWake = () => ensureLoop()
        window.addEventListener('scroll', onScrollWake, { passive: true })
        document.addEventListener('visibilitychange', onVisibilityWake)

        const tick = (time) => {
            if (!shouldRun()) {
                rafId = null
                return
            }
            rafId = requestAnimationFrame(tick)
            if (!inView && tailFrames > 0) {
                tailFrames -= 1
            }
            if (tier.frameInterval > 0 && time - lastRender <= tier.frameInterval) return
            lastRender = time
            heroScene.update(time)
        }
        ensureLoop()

        return () => {
            if (rafId) cancelAnimationFrame(rafId)
            if (resizeRaf) cancelAnimationFrame(resizeRaf)
            ro.disconnect()
            io.disconnect()
            window.removeEventListener('scroll', onScrollWake)
            document.removeEventListener('visibilitychange', onVisibilityWake)
            window.removeEventListener('pointermove', onPointerMove)
            heroScene.dispose()
            sceneRef.current = null
        }
    }, [])

    return (
        <div
            ref={containerRef}
            className="absolute inset-0 z-0 pointer-events-none"
            style={{
                transform: 'translateZ(0)',
                backfaceVisibility: 'hidden',
                willChange: 'transform',
            }}
        >
            <canvas ref={canvasRef} className="w-full h-full block" aria-hidden="true" />
        </div>
    )
}
