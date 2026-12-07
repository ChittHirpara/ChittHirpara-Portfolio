import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail } from 'lucide-react'
import Navbar from '../components/Navbar'
import SEO from '../components/SEO'

const BG_VIDEO_URL =
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260613_180732_a54afbf6-b30d-470e-861f-669871f09f67.mp4'

const FOOTER_COLUMNS = [
    {
        title: 'GENERAL',
        links: [
            { label: 'Home', to: '/' },
            { label: 'Labs', to: '/labs' },
            { label: 'Guestbook', to: '/guestbook' },
            { label: 'Uses', to: '/uses' },
        ],
    },
    {
        title: 'ABOUT',
        links: [
            { label: 'About Me', to: '/about' },
            { label: 'Projects', to: '/experience' },
            { label: 'Contact', to: '/book' },
            { label: 'Resume', to: '/resume' },
        ],
    },
    {
        title: 'VENTURES',
        links: [
            { label: 'Noerax', href: 'https://noerax.com' },
            { label: 'Revoot', href: 'https://app.revoot.in' },
        ],
    },
]

const SOCIAL_LINKS = [
    {
        label: 'Email via Gmail',
        href: 'https://mail.google.com/mail/?view=cm&fs=1&to=chitthirpara@gmail.com',
        icon: <Mail className="w-4 h-4" strokeWidth={1.8} />,
    },
    {
        label: 'GitHub',
        href: 'https://github.com/ChittHirpara',
        icon: (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
            </svg>
        ),
    },
    {
        label: 'LinkedIn',
        href: 'https://www.linkedin.com/in/chitt-hirpara-930b80384/',
        icon: (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
            </svg>
        ),
    },
    {
        label: 'LeetCode',
        href: 'https://leetcode.com/u/ChittHirpara/',
        icon: (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z" />
            </svg>
        ),
    },
    {
        label: 'X',
        href: 'https://x.com/ChittHirpara',
        icon: (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
        ),
    },
    {
        label: 'Instagram',
        href: 'https://www.instagram.com/thehirparahood/',
        icon: (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
            </svg>
        ),
    },
]

export default function NotFound() {
    const [legalModal, setLegalModal] = useState(null)

    return (
        <div
            className="relative min-h-screen flex flex-col bg-black overflow-x-hidden"
            style={{ fontFamily: '"Helvetica Now Var", Helvetica, Arial, sans-serif' }}
        >
            <SEO
                title="404 - Page Not Found"
                description="This page seems to have slipped beyond our reach. Return to Chitt Hirpara's portfolio."
            />

            {/* Portfolio Navbar */}
            <Navbar />

            {/* Background looping video */}
            <video
                src={BG_VIDEO_URL}
                autoPlay
                muted
                loop
                playsInline
                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                aria-hidden="true"
            />

            {/* Content Wrapper */}
            <div className="relative z-10 flex flex-col min-h-screen pt-24 sm:pt-28">
                {/* ═══ HERO / 404 SECTION ═══ */}
                <main className="flex-1 flex flex-col items-center justify-center text-center px-4 sm:px-6 py-10 sm:py-14 md:py-0">
                    <h1 className="text-white/80 text-lg sm:text-3xl md:text-5xl font-light leading-snug tracking-tight mb-1 sm:mb-2">
                        This page seems to have
                    </h1>
                    <h1 className="text-white/80 text-lg sm:text-3xl md:text-5xl font-light leading-snug tracking-tight mb-8 sm:mb-12">
                        slipped beyond our reach :/
                    </h1>

                    <div className="relative mb-8 sm:mb-12 w-full flex justify-center overflow-visible">
                        <span className="four-oh-four text-[80px] sm:text-[140px] md:text-[200px] lg:text-[260px] font-black text-white leading-none tracking-tighter select-none">
                            404
                        </span>
                    </div>

                    <Link
                        to="/"
                        className="liquid-glass inline-flex items-center justify-center text-white text-xs sm:text-sm tracking-[0.15em] sm:tracking-[0.2em] font-medium px-6 sm:px-8 py-3 sm:py-3.5 rounded-full uppercase hover:scale-105 transition-transform duration-300"
                    >
                        Return to Main Page
                    </Link>
                </main>

                {/* ═══ PORTFOLIO FOOTER INFO OVERLAY ═══ */}
                <footer className="relative z-10 px-4 sm:px-6 md:px-12 lg:px-16 pb-8 sm:pb-10 pt-10 sm:pt-16">
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6 sm:gap-8 lg:gap-6">
                        {FOOTER_COLUMNS.map((col) => (
                            <div key={col.title}>
                                <h2 className="text-white text-[10px] sm:text-xs font-bold tracking-[0.15em] mb-3 sm:mb-4">
                                    {col.title}
                                </h2>
                                <ul className="space-y-2 sm:space-y-2.5">
                                    {col.links.map((item) => (
                                        <li key={item.label}>
                                            {item.href ? (
                                                <a
                                                    href={item.href}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-white/55 hover:text-white text-[10px] sm:text-xs transition-colors duration-200 inline-flex items-center gap-1"
                                                >
                                                    <span>{item.label}</span>
                                                    <span className="text-[9px] opacity-70">↗</span>
                                                </a>
                                            ) : (
                                                <Link
                                                    to={item.to}
                                                    className="text-white/55 hover:text-white text-[10px] sm:text-xs transition-colors duration-200"
                                                >
                                                    {item.label}
                                                </Link>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}

                        {/* Legal column */}
                        <div>
                            <h2 className="text-white text-[10px] sm:text-xs font-bold tracking-[0.15em] mb-3 sm:mb-4">
                                LEGAL
                            </h2>
                            <ul className="space-y-2 sm:space-y-2.5">
                                {['Privacy Policy', 'Terms & Conditions'].map((title) => (
                                    <li key={title}>
                                        <button
                                            type="button"
                                            onClick={() => setLegalModal(title)}
                                            className="text-white/55 hover:text-white text-[10px] sm:text-xs transition-colors duration-200 text-left cursor-pointer"
                                        >
                                            {title}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Portfolio Info + Socials */}
                        <div className="col-span-2 lg:col-span-2 flex flex-col justify-between">
                            <div>
                                <h2 className="text-white text-[10px] sm:text-xs font-bold tracking-[0.15em] mb-3 sm:mb-4">
                                    CHITT HIRPARA
                                </h2>
                                <p className="text-white/60 text-xs leading-relaxed max-w-sm">
                                    Full Stack Developer &amp; AI Engineer based in Ahmedabad, India.
                                </p>

                                <h2 className="text-white text-[10px] sm:text-xs font-bold tracking-[0.15em] mt-5 sm:mt-6 mb-3">
                                    CONNECT
                                </h2>
                                <div className="flex items-center gap-3.5">
                                    {SOCIAL_LINKS.map((item) => (
                                        <a
                                            key={item.label}
                                            href={item.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={item.label}
                                            title={item.label}
                                            className="text-white/60 hover:text-white transition-colors duration-200"
                                        >
                                            {item.icon}
                                        </a>
                                    ))}
                                </div>
                            </div>

                            <p className="text-white/45 text-[11px] mt-6">
                                © 2026 Chitt Hirpara. All rights reserved.
                            </p>
                        </div>
                    </div>
                </footer>
            </div>

            {/* Legal Info Modal */}
            {legalModal && (
                <div
                    onClick={() => setLegalModal(null)}
                    className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="bg-[#121216] border border-white/10 p-6 sm:p-8 rounded-3xl max-w-lg w-full relative shadow-2xl"
                    >
                        <button
                            type="button"
                            onClick={() => setLegalModal(null)}
                            aria-label="Close dialog"
                            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-colors cursor-pointer"
                        >
                            ✕
                        </button>
                        <h3 className="text-xl font-bold text-white mb-4">{legalModal}</h3>
                        <p className="text-sm text-gray-300 leading-relaxed">
                            {legalModal === 'Privacy Policy'
                                ? 'This portfolio collects zero invasive tracking cookies. Contact form submissions and guestbook entries are used solely to respond to inquiries and display signed messages.'
                                : 'All original code, case studies, and interactive experiences on this site belong to Chitt Hirpara unless explicitly noted as open-source or collaborative hackathon builds.'}
                        </p>
                    </div>
                </div>
            )}

            {/* Scoped glow + liquid-glass styles */}
            <style>{`
                .four-oh-four {
                    text-shadow: 0 0 80px rgba(255, 255, 255, 0.3), 0 0 160px rgba(255, 255, 255, 0.1);
                }
                .liquid-glass {
                    background: rgba(255, 255, 255, 0.01);
                    background-blend-mode: luminosity;
                    backdrop-filter: blur(4px);
                    -webkit-backdrop-filter: blur(4px);
                    border: none;
                    box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.1);
                    position: relative;
                    overflow: hidden;
                }
                .liquid-glass::before {
                    content: '';
                    position: absolute;
                    inset: 0;
                    border-radius: inherit;
                    padding: 1.4px;
                    background: linear-gradient(180deg,
                        rgba(255, 255, 255, 0.45) 0%, rgba(255, 255, 255, 0.15) 20%,
                        rgba(255, 255, 255, 0) 40%, rgba(255, 255, 255, 0) 60%,
                        rgba(255, 255, 255, 0.15) 80%, rgba(255, 255, 255, 0.45) 100%);
                    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
                    -webkit-mask-composite: xor;
                    mask-composite: exclude;
                    pointer-events: none;
                }
            `}</style>
        </div>
    )
}
