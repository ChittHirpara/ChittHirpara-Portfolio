import { useRef, useState } from 'react'
import { motion, useInView, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Mail } from 'lucide-react'
import ContactModal from './ContactModal'

// Route mapping for internal & external links
const linkRoutes = {
    'Home': '/',
    'Labs': '/labs',
    'Guestbook': '/guestbook',
    'Uses': '/uses',
    'About Me': '/about',
    'Projects': '/experience',
    'Contact': '/book',
    'Resume': '/resume',
    'Noerax': 'https://noerax.com',
    'Revoot': 'https://app.revoot.in',
}

const navLinks = {
    General: ['Home', 'Labs', 'Guestbook', 'Uses'],
    About: ['About Me', 'Projects', 'Contact', 'Resume'],
    Ventures: ['Noerax', 'Revoot'],
    Legal: ['Privacy Policy', 'Terms & Conditions'],
}

function SocialIcon({ children, href, delay, label }) {
    const isExternal = href.startsWith('http')
    return (
        <motion.a
            href={href}
            aria-label={label}
            title={label}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay }}
            whileHover={{ y: -5, scale: 1.1, color: '#FFFFFF' }}
            className="w-9 h-9 flex items-center justify-center text-zinc-400 hover:text-[#ffffff] transition-all duration-300 relative group"
        >
            <div className="absolute inset-0 rounded-full bg-[#ffffff]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 scale-0 group-hover:scale-100" />
            <div className="relative z-10">{children}</div>
        </motion.a>
    )
}

// ── Main Section ───────────────────────────────────────────────────
export default function ClosingSection() {
    const sectionRef = useRef(null)
    const isInView = useInView(sectionRef, { once: true, amount: 0.05 })
    const [modalOpen, setModalOpen] = useState(false)
    const [legalModal, setLegalModal] = useState(null)

    return (
        <footer ref={sectionRef} className="relative pt-24 sm:pt-32 pb-14 px-6 sm:px-12 lg:px-20 bg-[#050505] overflow-hidden">
            {/* Skylight Fish Swarm Looping Background Video */}
            <div className="absolute inset-0 pointer-events-none select-none overflow-hidden" aria-hidden="true">
                {/* Ambient underwater teal/cyan glow so wide screens never feel blank on the sides */}
                <div
                    className="absolute inset-0"
                    style={{
                        background:
                            'radial-gradient(ellipse 45% 75% at 15% 60%, rgba(13, 148, 136, 0.16) 0%, transparent 70%), radial-gradient(ellipse 45% 75% at 85% 55%, rgba(14, 165, 233, 0.14) 0%, transparent 70%)',
                    }}
                />

                <video
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    poster="/videos/skylight-fish-swarm.webp"
                    className="relative w-full h-full object-cover object-[50%_48%] opacity-95 brightness-110 contrast-105"
                >
                    <source src="/videos/skylight-fish-swarm.mp4" type="video/mp4" />
                </video>

                {/* Top seamless blend from the preceding section */}
                <div
                    className="absolute inset-x-0 top-0 h-28 sm:h-32"
                    style={{ background: 'linear-gradient(to bottom, var(--bg-primary) 0%, rgba(5,5,5,0.45) 50%, transparent 100%)' }}
                />

                {/* Subtle edge softening without hiding the fish swarm */}
                <div
                    className="absolute inset-0"
                    style={{
                        background: 'radial-gradient(ellipse 85% 78% at 50% 48%, transparent 45%, rgba(5,5,5,0.48) 85%, rgba(5,5,5,0.78) 100%)',
                    }}
                />

                {/* Bottom edge fade */}
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#050505] via-[#050505]/40 to-transparent" />
            </div>

            {/* Noise grain texture */}
            <div className="absolute inset-0 noise-texture opacity-[0.04] pointer-events-none" />

            <div className="relative z-10 max-w-7xl mx-auto">
                {/* Top CTA Area */}
                <div className="relative mb-14 sm:mb-20">
                    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-10 lg:gap-12">
                        {/* Left - Avatar + Headline */}
                        <motion.div
                            initial={{ opacity: 0, y: 40 }}
                            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
                            transition={{ duration: 0.9, ease: [0.25, 0.1, 0.25, 1] }}
                            className="flex items-center gap-5 sm:gap-6"
                        >
                            {/* Avatar */}
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
                                transition={{ duration: 0.6, delay: 0.12 }}
                                whileHover={{ scale: 1.05, y: -2 }}
                                className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full overflow-hidden border-2 border-[#ffffff]/25 flex-shrink-0"
                                style={{ boxShadow: '0 0 32px rgba(56, 189, 248, 0.28)' }}
                            >
                                <img
                                    src="/images/chitt-4.jpg"
                                    alt="Chitt Hirpara"
                                    className="w-full h-full object-cover"
                                />
                            </motion.div>

                            {/* Headline */}
                            <div className="drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)]">
                                <h2 className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight leading-[1.06]">
                                    <span className="text-[#ffffff]">Let's create</span>
                                    <br />
                                    <span className="text-zinc-200/90">something real.</span>
                                </h2>
                            </div>
                        </motion.div>

                        {/* Right — Let's Connect Button */}
                        <motion.div
                            initial={{ opacity: 0, x: 30 }}
                            animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: 30 }}
                            transition={{ duration: 0.9, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
                            className="flex flex-col items-start lg:items-end gap-3.5"
                        >
                            {/* Rainbow border wrapper as the interactive button */}
                            <motion.button
                                onClick={() => setModalOpen(true)}
                                whileHover={{ scale: 1.03 }}
                                whileTap={{ scale: 0.97 }}
                                className="relative p-[2px] rounded-full outline-none group cursor-pointer shadow-[0_12px_40px_rgba(0,0,0,0.65)]"
                                style={{
                                    background: 'conic-gradient(from 0deg, #ff0000, #ff7700, #ffff00, #00ff00, #0099ff, #9900ff, #ff0099, #ff0000)',
                                    animation: 'spin 3s linear infinite',
                                    willChange: 'transform'
                                }}
                            >
                                <style>{`
                                    @keyframes spin {
                                        from { filter: hue-rotate(0deg); }
                                        to   { filter: hue-rotate(360deg); }
                                    }
                                `}</style>
                                {/* Inner black fill */}
                                <div className="relative flex items-center gap-3 px-7 sm:px-9 py-3.5 sm:py-4 rounded-full bg-[#050505]/85 backdrop-blur-md text-[#ffffff] font-bold text-base sm:text-lg tracking-wide">
                                    <span className="w-2 h-2 rounded-full bg-[#ffffff] animate-pulse" />
                                    LET'S CONNECT
                                    <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                    </svg>
                                </div>
                            </motion.button>
                            <p className="text-zinc-200/85 text-xs sm:text-sm font-medium tracking-wider uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                                I'll reply within 24 hours ✦
                            </p>
                        </motion.div>
                    </div>
                </div>

                {/* Footer Container Card — Sheer transparent glass so the swimming fish stay clearly visible */}
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
                    transition={{ duration: 0.8, delay: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
                    className="rounded-[28px] bg-gradient-to-b from-[#05070a]/25 via-[#05070a]/35 to-[#050505]/65 border border-[#ffffff]/15 p-8 lg:p-12"
                    style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.12)' }}
                >
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
                        {/* Left - Brand Block */}
                        <div className="drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]">
                            <h3 className="text-3xl font-bold text-[#ffffff] mb-6 tracking-tight">CHITT</h3>
                            <p className="text-zinc-200/90 leading-relaxed max-w-md text-sm">
                                Building digital experiences that matter, one line of code at a time.
                                Crafting interfaces that feel alive, solving problems that make a difference,
                                and turning ideas into reality. Every pixel has a purpose.
                                Every interaction tells a story.
                            </p>
                        </div>

                        {/* Right - Navigation Columns */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
                            {Object.entries(navLinks).map(([category, links], catIndex) => (
                                <div key={category}>
                                    <h4 className="text-zinc-200 text-xs font-semibold uppercase tracking-wider mb-4">
                                        {category}
                                    </h4>
                                    <ul className="space-y-3">
                                        {links.map((link, linkIndex) => (
                                            <motion.li
                                                key={link}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -10 }}
                                                transition={{ duration: 0.4, delay: 0.5 + catIndex * 0.1 + linkIndex * 0.05 }}
                                            >
                                                {(() => {
                                                    const target = linkRoutes[link]
                                                    const isExternal = target?.startsWith('http')
                                                    const isLegal = link === 'Privacy Policy' || link === 'Terms & Conditions'

                                                    if (isExternal) {
                                                        return (
                                                            <a
                                                                href={target}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="text-zinc-300/90 text-sm hover:text-[#ffffff] transition-colors duration-300 relative group inline-flex items-center gap-1"
                                                            >
                                                                {link}
                                                                <span className="text-[10px] opacity-70">↗</span>
                                                                <span className="absolute bottom-0 left-0 w-0 h-px bg-[#ffffff]/40 group-hover:w-full transition-all duration-300" />
                                                            </a>
                                                        )
                                                    }

                                                    if (target) {
                                                        return (
                                                            <Link
                                                                to={target}
                                                                className="text-zinc-300/90 text-sm hover:text-[#ffffff] transition-colors duration-300 relative group inline-block"
                                                            >
                                                                {link}
                                                                <span className="absolute bottom-0 left-0 w-0 h-px bg-[#ffffff]/40 group-hover:w-full transition-all duration-300" />
                                                            </Link>
                                                        )
                                                    }

                                                    if (isLegal) {
                                                        return (
                                                            <button
                                                                onClick={() => setLegalModal(link)}
                                                                className="text-zinc-300/90 text-sm hover:text-[#ffffff] transition-colors duration-300 relative group inline-block text-left cursor-pointer"
                                                            >
                                                                {link}
                                                                <span className="absolute bottom-0 left-0 w-0 h-px bg-[#ffffff]/40 group-hover:w-full transition-all duration-300" />
                                                            </button>
                                                        )
                                                    }

                                                    return (
                                                        <span className="text-zinc-300/90 text-sm">{link}</span>
                                                    )
                                                })()}
                                            </motion.li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="h-px bg-[#ffffff]/15 my-8 lg:my-10" />

                    {/* Bottom Bar */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                        {/* Copyright */}
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={isInView ? { opacity: 1 } : { opacity: 0 }}
                            transition={{ duration: 0.5, delay: 0.7 }}
                            className="text-zinc-300/80 text-xs drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]"
                        >
                            © 2026 Chitt Hirpara. All rights reserved.
                        </motion.p>

                        {/* Social Icons */}
                        <div className="flex items-center gap-1">
                            <SocialIcon href="https://mail.google.com/mail/?view=cm&fs=1&to=chitthirpara@gmail.com" delay={0.7} label="Email via Gmail">
                                <Mail className="w-4 h-4" strokeWidth={1.8} />
                            </SocialIcon>
                            <SocialIcon href="https://github.com/ChittHirpara" delay={0.75} label="GitHub">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                                </svg>
                            </SocialIcon>
                            <SocialIcon href="https://www.linkedin.com/in/chitt-hirpara-930b80384/" delay={0.8} label="LinkedIn">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                                </svg>
                            </SocialIcon>
                            <SocialIcon href="https://leetcode.com/u/ChittHirpara/" delay={0.85} label="LeetCode">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z" />
                                </svg>
                            </SocialIcon>
                            <SocialIcon href="https://x.com/ChittHirpara" delay={0.9} label="X">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                                </svg>
                            </SocialIcon>
                            <SocialIcon href="https://www.instagram.com/thehirparahood/" delay={0.95} label="Instagram">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                                </svg>
                            </SocialIcon>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Contact Modal */}
            <AnimatePresence>
                {modalOpen && <ContactModal onClose={() => setModalOpen(false)} />}
            </AnimatePresence>

            {/* Legal Information Modal (Privacy Policy & Terms) */}
            <AnimatePresence>
                {legalModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setLegalModal(null)}
                        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-[#121216] border border-white/10 p-6 sm:p-8 rounded-3xl max-w-lg w-full relative shadow-2xl"
                        >
                            <button
                                onClick={() => setLegalModal(null)}
                                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
                            >
                                ✕
                            </button>
                            <h3 className="text-xl font-bold text-white mb-3">{legalModal}</h3>
                            <div className="text-gray-400 text-xs leading-relaxed space-y-3 max-h-[60vh] overflow-y-auto pr-2">
                                {legalModal === 'Privacy Policy' ? (
                                    <>
                                        <p>Your privacy is important to us. It is Chitt Hirpara's policy to respect your privacy regarding any information we may collect across our website.</p>
                                        <p>We only request personal information when we truly need it to provide a service to you (such as contact inquiries or guestbook messages). We collect it by fair and lawful means, with your knowledge and consent.</p>
                                        <p>We don't share any personally identifying information publicly or with third parties, except when required to by law.</p>
                                    </>
                                ) : (
                                    <>
                                        <p>By accessing this portfolio website, you agree to be bound by these Terms and Conditions of Use and agree that you are responsible for compliance with any applicable local laws.</p>
                                        <p>All materials contained in this portfolio (designs, codebase, projects) are protected by applicable copyright and trademark law unless stated otherwise.</p>
                                        <p>Permission is granted to temporarily view the materials on Chitt Hirpara's website for personal, non-commercial transitory viewing only.</p>
                                    </>
                                )}
                            </div>
                            <button
                                onClick={() => setLegalModal(null)}
                                className="mt-6 w-full py-2.5 rounded-full bg-white text-black font-semibold text-xs hover:bg-gray-200 transition-colors"
                            >
                                Close
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </footer>
    )
}
