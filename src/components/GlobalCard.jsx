import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone'

dayjs.extend(utc)
dayjs.extend(timezone)

const EARTH_VIDEO_URL =
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260613_180732_a54afbf6-b30d-470e-861f-669871f09f67.mp4'

const timezones = [
    { id: 'uk', code: 'GB', label: 'UK', country: 'United Kingdom', tz: 'Europe/London' },
    { id: 'india', code: 'IN', label: 'India', country: 'India', tz: 'Asia/Kolkata' },
    { id: 'usa', code: 'US', label: 'USA', country: 'United States', tz: 'America/New_York' },
]

const getTimezoneMap = () => {
    const updated = {}
    timezones.forEach((tz) => {
        updated[tz.id] = dayjs().tz(tz.tz).format('HH:mm')
    })
    return updated
}

export default function GlobalCard() {
    const [activeZone, setActiveZone] = useState(timezones[1]) // Default India
    const cardRef = useRef(null)
    const videoRef = useRef(null)
    const isVisibleRef = useRef(true)

    const [times, setTimes] = useState(getTimezoneMap)

    useEffect(() => {
        const video = videoRef.current
        const card = cardRef.current
        if (!video || !card) return

        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

        const observer = new IntersectionObserver(
            ([entry]) => {
                isVisibleRef.current = entry.isIntersecting
                if (entry.isIntersecting) {
                    setTimes(getTimezoneMap())
                    if (!reduced) video.play().catch(() => {})
                } else {
                    video.pause()
                }
            },
            { threshold: 0.1 }
        )

        if (reduced) video.pause()
        observer.observe(card)

        const interval = setInterval(() => {
            if (isVisibleRef.current && !document.hidden) setTimes(getTimezoneMap())
        }, 1000)

        return () => {
            observer.disconnect()
            clearInterval(interval)
        }
    }, [])

    return (
        <motion.div
            ref={cardRef}
            className="relative rounded-3xl overflow-hidden group select-none h-full"
            style={{
                background: 'linear-gradient(135deg, rgba(18, 18, 18, 0.95) 0%, rgba(10, 10, 10, 0.98) 100%)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
                minHeight: '340px',
            }}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
            viewport={{ once: true }}
        >
            {/* Cinematic Earth Video Background */}
            <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                <video
                    ref={videoRef}
                    src={EARTH_VIDEO_URL}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="auto"
                    aria-hidden="true"
                    className="w-full h-full object-cover object-center scale-[1.04] transition-transform duration-700 ease-out group-hover:scale-[1.07]"
                    style={{
                        WebkitMaskImage:
                            'radial-gradient(ellipse 95% 92% at 46% 56%, #000 62%, rgba(0,0,0,0.4) 84%, transparent 100%)',
                        maskImage:
                            'radial-gradient(ellipse 95% 92% at 46% 56%, #000 62%, rgba(0,0,0,0.4) 84%, transparent 100%)',
                    }}
                />
                {/* Targeted scrims behind top-left heading and right timezone pills, keeping Earth focal zone bright */}
                <div
                    className="absolute inset-0"
                    style={{
                        background:
                            'radial-gradient(circle at 42% 62%, rgba(10,10,10,0) 28%, rgba(10,10,10,0.45) 75%, rgba(10,10,10,0.82) 100%), linear-gradient(90deg, rgba(10,10,10,0.28) 0%, rgba(10,10,10,0) 48%, rgba(10,10,10,0.58) 100%)',
                    }}
                />
            </div>

            {/* Subtle Noise Texture Overlay */}
            <div className="absolute inset-0 noise-texture opacity-10 pointer-events-none z-10" />

            {/* Foreground Content */}
            <div className="relative z-20 p-6 sm:p-7 flex flex-col h-full justify-between" style={{ minHeight: '340px' }}>
                {/* Top Header */}
                <div className="max-w-[220px]">
                    <p className="text-[10px] uppercase tracking-[0.2em] font-semibold text-gray-400 mb-2">
                        AVAILABLE GLOBALLY
                    </p>
                    <h3 className="text-white text-xl sm:text-2xl font-bold leading-snug tracking-tight">
                        Adaptable across <br />
                        <span className="font-serif italic bg-gradient-to-r from-orange-400 to-amber-300 bg-clip-text text-transparent">
                            time zones
                        </span>
                    </h3>
                </div>

                {/* Right Side: Timezone Selector Buttons */}
                <div className="flex flex-col items-end gap-2.5 mt-auto">
                    {timezones.map((zone) => {
                        const isActive = zone.id === activeZone.id
                        return (
                            <motion.button
                                key={zone.id}
                                onClick={() => setActiveZone(zone)}
                                className={`flex items-center gap-2.5 px-4 py-2 rounded-full text-xs font-medium backdrop-blur-md transition-all duration-300 ${isActive
                                    ? 'border border-orange-500 text-white bg-orange-500/15 shadow-lg shadow-orange-500/10'
                                    : 'bg-black/35 border border-white/15 text-gray-300 hover:text-white hover:bg-black/50'
                                    }`}
                                whileHover={{ scale: 1.04 }}
                                whileTap={{ scale: 0.96 }}
                            >
                                <span className={`text-[10px] font-mono ${isActive ? 'text-orange-400' : 'text-gray-400'}`}>
                                    {zone.code}
                                </span>
                                <span>{zone.label}</span>
                                {times[zone.id] && (
                                    <span className={`text-[11px] font-mono ml-1 ${isActive ? 'text-white/90 font-bold' : 'text-gray-400'}`}>
                                        {times[zone.id]}
                                    </span>
                                )}
                            </motion.button>
                        )
                    })}

                    {/* Remote location badge */}
                    <div className="mt-3 text-right">
                        <div className="flex items-center justify-end gap-1.5 mb-0.5">
                            <svg className="w-3.5 h-3.5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <span className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold">REMOTE</span>
                        </div>
                        <p className="text-white font-bold text-lg">{activeZone.country}</p>
                    </div>
                </div>
            </div>
        </motion.div>
    )
}
