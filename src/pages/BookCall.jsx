import { lazy, Suspense, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Navbar from '../components/Navbar'
import ClosingSection from '../components/ClosingSection'
import ContactModal from '../components/ContactModal'
import ErrorBoundary from '../components/ErrorBoundary'
import SEO from '../components/SEO'

const KeychainCanvas = lazy(() => import('../components/KeychainCanvas'))

export default function BookCall() {
    const [modalOpen, setModalOpen] = useState(false)

    const scrollToCalendar = () => {
        document.getElementById('calendar')?.scrollIntoView({ behavior: 'smooth' })
    }

    return (
        <div className="relative bg-black min-h-screen">
            <SEO title="Book a Call" description="Schedule a call with Chitt Hirpara \u2014 discuss a project, collaboration, or just have a conversation about tech, design, and building great products." />
            {/* Noise Texture Overlay */}
            <div className="fixed inset-0 noise-texture pointer-events-none z-0" />

            {/* Navbar */}
            <Navbar />

            {/* Hero Section */}
            <section className="relative min-h-screen flex items-center px-6 sm:px-12 lg:px-20 pt-24">
                <div className="max-w-7xl mx-auto w-full">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

                        {/* Left - Text Content */}
                        <div>
                            {/* Label */}
                            <motion.p
                                className="text-[11px] uppercase tracking-[0.3em] text-gray-500 mb-8"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6 }}
                            >
                                Schedule / Connect / Collaborate
                            </motion.p>

                            {/* Giant Headline */}
                            <motion.h1
                                className="text-[15vw] lg:text-[8vw] font-black tracking-tighter leading-[0.9] mb-12"
                                style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
                            >
                                <motion.span
                                    className="block text-white"
                                    initial={{ opacity: 0, y: 50 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.8, delay: 0.1 }}
                                >
                                    BOOK A
                                </motion.span>
                                <motion.span
                                    className="block text-gray-500 italic font-light"
                                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                                    initial={{ opacity: 0, y: 50 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.8, delay: 0.2 }}
                                >
                                    CALL
                                </motion.span>
                                <motion.span
                                    className="block text-white"
                                    initial={{ opacity: 0, y: 50 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.8, delay: 0.3 }}
                                >
                                    WITH ME
                                </motion.span>
                            </motion.h1>

                            {/* CTA Buttons */}
                            <motion.div
                                className="flex flex-wrap gap-4"
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.5 }}
                            >
                                <motion.button
                                    onClick={scrollToCalendar}
                                    className="px-8 py-4 rounded-full bg-white text-black font-semibold flex items-center gap-3 hover:bg-gray-100 transition-colors"
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                    </svg>
                                    Book a Call
                                </motion.button>

                                <motion.button
                                    onClick={() => setModalOpen(true)}
                                    className="px-8 py-4 rounded-full bg-transparent border border-white/20 text-white font-semibold flex items-center gap-3 hover:bg-white/5 transition-colors cursor-pointer"
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                    </svg>
                                    Send a Message
                                </motion.button>
                            </motion.div>
                        </div>

                        {/* Right - Interactive 3D Physics Keychain */}
                        <motion.div
                            className="w-full flex justify-center lg:justify-end"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.4, delay: 0.05 }}
                        >
                            <div className="w-full max-w-[580px] mx-auto lg:ml-auto">
                                <ErrorBoundary
                                    fallback={
                                        <div className="w-full h-[400px] sm:h-[460px] lg:h-[540px] flex items-center justify-center rounded-2xl border border-white/10 bg-white/[0.02] text-gray-500 text-sm">
                                            Interactive 3D keychain unavailable
                                        </div>
                                    }
                                >
                                    <Suspense
                                        fallback={
                                            <div
                                                className="w-full h-[400px] sm:h-[460px] lg:h-[540px] flex items-center justify-center text-xs uppercase tracking-[0.2em] text-gray-500"
                                                aria-hidden="true"
                                            >
                                                Loading charms…
                                            </div>
                                        }
                                    >
                                        <KeychainCanvas />
                                    </Suspense>
                                </ErrorBoundary>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Calendar Section */}
            <section id="calendar" className="relative py-20 px-6 sm:px-12 lg:px-20">
                <div className="max-w-6xl mx-auto w-full">
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                    >
                        <div className="rounded-3xl bg-[#1a1a1a] border border-white/10 overflow-hidden shadow-2xl">
                            <iframe
                                src="https://cal.com/chitt-hirpara-mv44gz/30min?embed=true&theme=dark&layout=month_view"
                                width="100%"
                                height="650"
                                frameBorder="0"
                                style={{
                                    minHeight: '650px',
                                    background: '#1a1a1a'
                                }}
                            />
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Footer */}
            <ClosingSection />

            {/* Interactive Contact Message Modal */}
            <AnimatePresence>
                {modalOpen && <ContactModal onClose={() => setModalOpen(false)} />}
            </AnimatePresence>
        </div>
    )
}
