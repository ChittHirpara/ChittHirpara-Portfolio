import { useEffect, useRef } from 'react'

const CELL = 24
const SOLID_UNTIL = 0.20
const LIFT = 1.02
const ACCENT_SHARE = 0.07
const DECAY_RATE = 3.2 // settles smoothly over ~1 second regardless of monitor Hz

const clamp01 = (v) => Math.min(1, Math.max(0, v))

const noise = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263)
    h = Math.imul(h ^ (h >>> 13), 1274126177)
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295
}

export default function ChequeredSeam() {
    const bandRef = useRef(null)
    const canvasRef = useRef(null)

    useEffect(() => {
        const band = bandRef.current
        const canvas = canvasRef.current
        if (!band || !canvas) return
        const ctx = canvas.getContext('2d')
        if (!ctx) return

        let rafId = null
        let inView = true
        let lastTime = performance.now()
        let smoothedProgress = clamp01(1 - band.getBoundingClientRect().top / (window.innerHeight || 1))

        const render = (now = performance.now()) => {
            const dtSec = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
            lastTime = now

            const rect = band.getBoundingClientRect()
            const w = Math.max(1, Math.round(rect.width))
            const h = Math.max(1, Math.round(rect.height))
            const ratio = Math.min(window.devicePixelRatio || 1, 2)

            if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
                canvas.width = Math.round(w * ratio)
                canvas.height = Math.round(h * ratio)
            }

            ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
            ctx.clearRect(0, 0, w, h)

            const vh = window.innerHeight || 1
            // 0 when band top is at bottom of viewport -> 1 when band top hits top of viewport
            const target = clamp01(1 - rect.top / vh)
            smoothedProgress += (target - smoothedProgress) * (1 - Math.exp(-DECAY_RATE * dtSec))
            if (Math.abs(target - smoothedProgress) < 0.0008) {
                smoothedProgress = target
            }

            const columns = Math.ceil(w / CELL)
            const rows = Math.ceil(h / CELL)
            const lift = smoothedProgress * LIFT

            for (let y = 0; y < rows; y += 1) {
                const depth = y / Math.max(1, rows - 1) + lift
                if (depth > 1) break
                const solid = depth <= SOLID_UNTIL
                const fade = clamp01(1 - (depth - SOLID_UNTIL) / (1 - SOLID_UNTIL))
                if (!solid && fade <= 0) break

                for (let x = 0; x < columns; x += 1) {
                    if (!solid) {
                        if ((x + y) % 2 !== 0) continue
                        if (noise(x, y) > fade) continue
                    }
                    ctx.fillStyle = !solid && noise(x + 101, y + 57) < ACCENT_SHARE ? '#02d2e3' : '#f7fafb'
                    ctx.fillRect(x * CELL, y * CELL, CELL, CELL)
                }
            }

            if (inView && Math.abs(target - smoothedProgress) > 0.0008) {
                rafId = requestAnimationFrame(render)
            } else {
                rafId = null
            }
        }

        const scheduleRender = () => {
            if (rafId) return
            rafId = requestAnimationFrame(render)
        }

        const io = new IntersectionObserver(
            ([entry]) => {
                inView = entry.isIntersecting
                if (inView) scheduleRender()
            },
            { threshold: 0 }
        )
        io.observe(band)

        const onScroll = () => {
            if (inView) scheduleRender()
        }

        render()
        window.addEventListener('scroll', onScroll, { passive: true })
        window.addEventListener('resize', scheduleRender, { passive: true })

        return () => {
            if (rafId) cancelAnimationFrame(rafId)
            io.disconnect()
            window.removeEventListener('scroll', onScroll)
            window.removeEventListener('resize', scheduleRender)
        }
    }, [])

    return (
        <div
            ref={bandRef}
            aria-hidden="true"
            className="relative w-full h-[36svh] sm:h-[42svh] -mb-[24svh] sm:-mb-[28svh] pointer-events-none z-20"
        >
            <canvas ref={canvasRef} className="w-full h-full block" />
        </div>
    )
}
