import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Navbar from '../components/Navbar'
import ClosingSection from '../components/ClosingSection'
import { db } from '../lib/firebase'
import SEO from '../components/SEO'
import {
    collection,
    addDoc,
    onSnapshot,
    orderBy,
    query,
    serverTimestamp,
} from 'firebase/firestore'

const GUESTBOOK_VIDEO_URL =
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260622_204103_f607742e-09da-4cf5-bb06-4e67b0a531de.mp4'

function timeAgo(date) {
    if (!date) return 'just now'
    const seconds = Math.floor((new Date() - date) / 1000)
    if (seconds < 60) return 'just now'
    const minutes = Math.floor(seconds / 60)
    if (minutes < 60) return `${minutes}m ago`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours}h ago`
    const days = Math.floor(hours / 24)
    if (days < 30) return `${days}d ago`
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function getInitials(name) {
    return (name || '?')
        .trim()
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
}

const avatarGradients = [
    'from-orange-500 to-pink-500',
    'from-violet-500 to-indigo-500',
    'from-cyan-400 to-teal-500',
    'from-emerald-400 to-lime-500',
    'from-amber-400 to-rose-500',
    'from-sky-400 to-blue-600',
]

function getGradient(name) {
    const code = name ? name.charCodeAt(0) : 0
    return avatarGradients[code % avatarGradients.length]
}

export default function Guestbook() {
    const [entries, setEntries] = useState([])
    const [name, setName] = useState('')
    const [message, setMessage] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const [submitted, setSubmitted] = useState(false)
    const [error, setError] = useState('')

    const heroRef = useRef(null)
    const videoRef = useRef(null)
    const nameInputRef = useRef(null)
    const successTimerRef = useRef(null)

    useEffect(() => {
        const q = query(collection(db, 'guestbook'), orderBy('createdAt', 'desc'))
        const unsub = onSnapshot(q, (snap) => {
            setEntries(snap.docs.map((doc) => ({ id: doc.id, ...doc.data() })))
        })
        return () => {
            unsub()
            if (successTimerRef.current) window.clearTimeout(successTimerRef.current)
        }
    }, [])

    useEffect(() => {
        const video = videoRef.current
        const hero = heroRef.current
        if (!video || !hero) return

        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        if (reduced) {
            video.pause()
            return
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    video.play().catch(() => {})
                } else {
                    video.pause()
                }
            },
            { threshold: 0.05 }
        )
        observer.observe(hero)
        return () => observer.disconnect()
    }, [])

    async function handleSubmit(e) {
        e.preventDefault()
        setError('')
        const n = name.trim()
        const m = message.trim()
        if (!n || !m) {
            setError('Please fill in both fields.')
            return
        }
        if (m.length > 280) {
            setError('Message must be 280 characters or less.')
            return
        }
        setSubmitting(true)
        try {
            await addDoc(collection(db, 'guestbook'), {
                name: n,
                message: m,
                createdAt: serverTimestamp(),
            })
            setName('')
            setMessage('')
            setSubmitted(true)
            if (successTimerRef.current) window.clearTimeout(successTimerRef.current)
            successTimerRef.current = window.setTimeout(() => setSubmitted(false), 3000)
        } catch {
            setError('Something went wrong. Please try again.')
        } finally {
            setSubmitting(false)
        }
    }

    const scrollToCompose = () => {
        document.getElementById('guestbook-compose')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        window.setTimeout(() => nameInputRef.current?.focus(), 450)
    }

    const scrollToWall = () => {
        document.getElementById('guestbook-wall')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }

    return (
        <div
            className="relative bg-black min-h-screen text-white"
            style={{ fontFamily: "'Inter', system-ui, -apple-system, sans-serif" }}
        >
            <SEO
                title="Guestbook"
                description="Sign Chitt Hirpara's guestbook — leave a note, a memory, or some feedback. A real-time community archive powered by Firebase."
            />

            <Navbar />

            {/* ═══ FULLSCREEN ATELIER-INSPIRED HERO ═══ */}
            <section
                ref={heroRef}
                className="relative w-full min-h-screen flex flex-col justify-between overflow-hidden"
            >
                {/* Fullscreen Looping Background Video */}
                <video
                    ref={videoRef}
                    src={GUESTBOOK_VIDEO_URL}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="auto"
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                />

                {/* Cinematic Dark Contrast Scrims + Seamless Dissolve into #000 */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                        background:
                            'linear-gradient(180deg, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.38) 44%, rgba(0,0,0,0.72) 82%, #000000 100%)',
                    }}
                />

                {/* Foreground Content */}
                <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-6 pt-28 pb-16">
                    <motion.p
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.1 }}
                        className="text-[11px] uppercase tracking-[0.34em] text-white/60 font-light mb-5"
                    >
                        Public Archive · Guestbook
                    </motion.p>

                    {/* Instrument Serif Centerpiece Headline */}
                    <motion.h1
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.95, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="text-white text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem] leading-[1.06] max-w-5xl font-normal tracking-tight"
                        style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
                    >
                        NOTES{' '}
                        <span className="italic" style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}>
                            and
                        </span>{' '}
                        MEMORIES
                        <br />
                        SHARED{' '}
                        <span className="italic" style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}>
                            by
                        </span>{' '}
                        VISITORS
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.38 }}
                        className="mt-5 md:mt-6 text-white/75 text-sm md:text-base font-light max-w-md leading-relaxed"
                    >
                        Every signature lives in this real-time wall
                        <br className="hidden sm:block" /> — leave a thought, feedback, or quick hello.
                    </motion.p>

                    {/* Atelier Dual CTA Row */}
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.52 }}
                        className="mt-7 md:mt-8 flex flex-col sm:flex-row items-center gap-4"
                    >
                        <button
                            type="button"
                            onClick={scrollToCompose}
                            className="inline-flex items-center gap-2.5 bg-white text-black rounded-full px-7 py-3 text-sm font-medium hover:bg-white/90 transition-all duration-200 group cursor-pointer"
                        >
                            <span>Sign the Wall</span>
                            <svg
                                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                viewBox="0 0 24 24"
                                aria-hidden="true"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
                            </svg>
                        </button>

                        <button
                            type="button"
                            onClick={scrollToWall}
                            className="inline-flex items-center gap-2.5 bg-transparent border border-white/40 text-white rounded-full px-7 py-3 text-sm font-medium hover:bg-white/10 hover:border-white/60 transition-all duration-200 cursor-pointer"
                        >
                            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M8 5v14l11-7z" />
                            </svg>
                            <span>Read Signatures ({entries.length})</span>
                        </button>
                    </motion.div>
                </div>

                {/* Subtle bottom cue */}
                <div className="relative z-10 pb-8 flex justify-center">
                    <span className="text-[10px] tracking-[0.35em] text-white/40 uppercase">Scroll to Sign</span>
                </div>
            </section>

            {/* ═══ SIGNATURE COMPOSER + COMMUNITY ARCHIVE ═══ */}
            <section className="relative z-10 bg-black px-6 sm:px-12 lg:px-20 pt-8 pb-28">
                <div className="max-w-7xl mx-auto">
                    {/* Smoked-Glass Composer Card */}
                    <motion.div
                        id="guestbook-compose"
                        initial={{ opacity: 0, y: 32 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                        className="max-w-3xl mx-auto mb-20 scroll-mt-28 rounded-[28px] border border-white/10 bg-[#090a0d]/95 backdrop-blur-xl p-7 sm:p-10 shadow-[0_30px_90px_rgba(0,0,0,0.75)] relative overflow-hidden"
                    >
                        <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-white/[0.04] blur-3xl pointer-events-none" />

                        <div className="relative z-10">
                            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7 pb-6 border-b border-white/[0.08]">
                                <div>
                                    <p className="text-[10px] uppercase tracking-[0.28em] text-gray-500 mb-2">
                                        Instant Entry · No Login
                                    </p>
                                    <h2
                                        className="text-3xl sm:text-4xl text-white font-normal leading-none"
                                        style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
                                    >
                                        Leave your <span className="italic text-white/75">Signature</span>
                                    </h2>
                                </div>
                                <span className="text-xs text-gray-500">
                                    {entries.length} {entries.length === 1 ? 'signature' : 'signatures'} logged
                                </span>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <input
                                        ref={nameInputRef}
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Your name"
                                        maxLength={50}
                                        className="w-full bg-white/[0.04] border border-white/10 rounded-2xl px-5 py-3.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-white/40 focus:bg-white/[0.07] transition-all duration-200"
                                    />
                                    <div className="flex items-center px-4 rounded-2xl border border-white/[0.06] bg-white/[0.02] text-xs text-gray-400">
                                        Appears live on the archive wall immediately after posting.
                                    </div>
                                </div>

                                <div>
                                    <textarea
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        placeholder="Write a note, feedback, or memory..."
                                        maxLength={280}
                                        rows={3}
                                        className="w-full bg-white/[0.04] border border-white/10 rounded-2xl px-5 py-3.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-white/40 focus:bg-white/[0.07] transition-all duration-200 resize-none"
                                    />
                                    <div className="flex items-center justify-between mt-1.5 px-1">
                                        <span className="text-xs text-red-400">{error}</span>
                                        <span className="text-gray-500 text-xs">{message.length}/280</span>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full py-3.5 rounded-full font-medium text-sm text-black bg-white hover:bg-white/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 group"
                                >
                                    {submitted ? (
                                        <span>✓ Signed the Guestbook</span>
                                    ) : submitting ? (
                                        <>
                                            <span className="w-4 h-4 border-2 border-black/25 border-t-black rounded-full animate-spin" />
                                            <span>Signing...</span>
                                        </>
                                    ) : (
                                        <>
                                            <span>Publish Signature</span>
                                            <svg
                                                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                viewBox="0 0 24 24"
                                                aria-hidden="true"
                                            >
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
                                            </svg>
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>
                    </motion.div>

                    {/* Recent Signatures Divider */}
                    <div id="guestbook-wall" className="scroll-mt-24 flex items-center gap-6 mb-10">
                        <div className="h-px flex-1 bg-white/10" />
                        <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-gray-400">
                            Recent Signatures
                        </p>
                        <div className="h-px flex-1 bg-white/10" />
                    </div>

                    {/* Grid of Live Signatures */}
                    <AnimatePresence>
                        {entries.length === 0 ? (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="text-center py-16 text-gray-500"
                            >
                                <p
                                    className="text-3xl italic text-white/60 mb-2"
                                    style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
                                >
                                    The wall awaits its first note.
                                </p>
                                <p className="text-sm text-gray-500">Be the first visitor to sign above!</p>
                            </motion.div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {entries.map((entry, i) => {
                                    const createdDate = entry.createdAt?.toDate ? entry.createdAt.toDate() : null
                                    return (
                                        <motion.article
                                            key={entry.id}
                                            initial={{ opacity: 0, y: 20, scale: 0.98 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            transition={{
                                                duration: 0.45,
                                                delay: Math.min(i * 0.04, 0.3),
                                                ease: [0.22, 1, 0.36, 1],
                                            }}
                                            className="group relative p-6 rounded-2xl overflow-hidden border border-white/[0.08] bg-[#0a0b0e] hover:border-white/20 transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between min-h-[168px]"
                                        >
                                            <div
                                                className={`absolute -top-10 -left-10 w-28 h-28 rounded-full blur-2xl opacity-15 bg-gradient-to-br ${getGradient(entry.name)} pointer-events-none`}
                                            />

                                            <div
                                                className="absolute top-3 right-5 text-5xl text-white/[0.05] leading-none select-none"
                                                style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
                                                aria-hidden="true"
                                            >
                                                &ldquo;
                                            </div>

                                            <p className="text-gray-200 text-sm leading-relaxed mb-6 relative z-10 font-light">
                                                &ldquo;{entry.message}&rdquo;
                                            </p>

                                            <div className="flex items-center gap-3 relative z-10 pt-3 border-t border-white/[0.06]">
                                                <div
                                                    className={`w-9 h-9 rounded-full bg-gradient-to-br ${getGradient(entry.name)} flex-shrink-0 flex items-center justify-center text-white text-xs font-bold shadow-md`}
                                                >
                                                    {getInitials(entry.name)}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-white font-medium text-sm leading-tight truncate">
                                                        {entry.name}
                                                    </p>
                                                    <p className="text-gray-500 text-xs mt-0.5">{timeAgo(createdDate)}</p>
                                                </div>
                                            </div>
                                        </motion.article>
                                    )
                                })}
                            </div>
                        )}
                    </AnimatePresence>
                </div>
            </section>

            <ClosingSection />
        </div>
    )
}
