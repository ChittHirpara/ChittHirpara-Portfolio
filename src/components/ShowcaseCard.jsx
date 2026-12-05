import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

function PhoneChrome({ children, floatDelay = 0, offsetClass = '', isActive, onSelect, label }) {
    return (
        <motion.div
            onClick={onSelect}
            role="button"
            tabIndex={0}
            aria-label={label}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onSelect()
                }
            }}
            animate={{
                y: isActive ? [-6, -11, -6] : [0, -5, 0],
                scale: isActive ? 1.03 : 1,
            }}
            transition={{
                y: { duration: 3.8, delay: floatDelay, repeat: Infinity, ease: 'easeInOut' },
                scale: { type: 'spring', stiffness: 260, damping: 22 },
            }}
            whileHover={{ y: -10, scale: 1.04 }}
            className={`relative w-[104px] sm:w-[130px] lg:w-[142px] h-[206px] sm:h-[244px] lg:h-[260px] rounded-[20px] sm:rounded-[24px] p-[3.5px] sm:p-[4.5px] bg-[#16181d] border transition-colors duration-300 cursor-pointer flex-shrink-0 focus:outline-none ${offsetClass} ${
                isActive
                    ? 'border-blue-400/70 shadow-[0_20px_45px_rgba(37,99,235,0.28)]'
                    : 'border-white/20 shadow-[0_16px_38px_rgba(0,0,0,0.75)] hover:border-white/40'
            }`}
        >
            {/* Outer Phone Frame Screen (Crisp Light Editorial iOS Canvas) */}
            <div className="relative w-full h-full rounded-[17px] sm:rounded-[20px] bg-[#fafafa] text-[#111318] overflow-hidden flex flex-col justify-between">
                {/* Status Bar + Dynamic Island */}
                <div className="relative flex items-center justify-between px-2.5 pt-1.5 text-[6px] font-bold text-[#111] shrink-0">
                    <span>9:41</span>
                    <div className="w-8 sm:w-10 h-[7px] sm:h-[8.5px] rounded-full bg-black mx-auto" />
                    <div className="flex items-center gap-[2px]">
                        <span className="w-1 h-1 rounded-full bg-[#111]" />
                        <span className="w-2.5 h-[5px] rounded-[1px] bg-[#111]" />
                    </div>
                </div>

                {/* Inner Screen Content */}
                <div className="flex-1 flex flex-col justify-between overflow-hidden px-2 pt-1.5 pb-1.5">
                    {children}
                </div>
            </div>
        </motion.div>
    )
}

function FloatingBottomDock({ activeDot = 0 }) {
    return (
        <div className="mt-auto mx-auto w-[92%] rounded-full bg-[#111317] px-2 py-1 flex items-center justify-between shadow-md">
            <span className={`w-1.5 h-1.5 rounded-full ${activeDot === 0 ? 'bg-white' : 'bg-white/40'}`} />
            <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
            <span className="w-4 h-4 rounded-full bg-[#2563eb] text-white text-[9px] font-bold grid place-items-center shadow">
                +
            </span>
            <span className={`w-1.5 h-1.5 rounded-full ${activeDot === 1 ? 'bg-white' : 'bg-white/40'}`} />
            <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
        </div>
    )
}

export default function ShowcaseCard() {
    const [activePhone, setActivePhone] = useState(1)
    const [selectedPlan, setSelectedPlan] = useState(0)
    const [isHovered, setIsHovered] = useState(false)

    // Subtle idle rotation of active spotlight + plan micro-toggle
    useEffect(() => {
        if (isHovered) return
        const interval = setInterval(() => {
            if (!document.hidden) {
                setActivePhone((prev) => (prev + 1) % 3)
            }
        }, 3800)
        return () => clearInterval(interval)
    }, [isHovered])

    return (
        <div
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className="p-6 sm:p-8 min-h-[440px] relative overflow-hidden flex flex-col justify-between select-none"
        >
            {/* Ambient Lighting */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-blue-500/12 via-indigo-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-1/4 w-72 h-72 bg-gradient-to-tr from-violet-500/10 via-amber-400/5 to-transparent rounded-full blur-3xl pointer-events-none" />
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />

            {/* Top Header Row — Right aligned so top-left center clock never collides */}
            <div className="relative z-20 text-right self-end max-w-full pl-0 sm:pl-24 lg:pl-36 mb-3">
                <div className="flex items-center justify-end mb-2">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] backdrop-blur-md">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-400" />
                        </span>
                        <span className="text-[10px] font-mono font-bold tracking-[0.22em] text-blue-300 uppercase">
                            MOBILE APPLICATIONS
                        </span>
                    </div>
                </div>

                <h3 className="text-2xl sm:text-[28px] lg:text-[30px] font-extrabold text-white tracking-tight leading-tight">
                    Native Apps{' '}
                    <span className="font-serif italic bg-gradient-to-r from-blue-300 via-sky-300 to-violet-300 bg-clip-text text-transparent">
                        Built Smooth
                    </span>
                </h3>

                <p className="text-xs text-gray-400 mt-1 font-medium">
                    React Native • Expo • Cross-Platform iOS &amp; Android UI
                </p>
            </div>

            {/* 3 Staggered-Elevation Editorial iPhone Mockups */}
            <div className="relative z-10 flex items-end justify-center gap-2.5 sm:gap-4 pt-3 pb-2 my-auto">
                {/* PHONE 1 (Left, lower stagger): Cloud Hub & File Cards */}
                <PhoneChrome
                    floatDelay={0}
                    offsetClass="translate-y-2 sm:translate-y-3"
                    isActive={activePhone === 0}
                    onSelect={() => setActivePhone(0)}
                    label="Workspace Mobile App"
                >
                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <div className="flex items-center gap-1">
                                <span className="w-3.5 h-3.5 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-500 inline-block" />
                                <div className="leading-none">
                                    <p className="text-[6.5px] font-bold text-[#111]">Hi, Chitt</p>
                                    <p className="text-[5px] text-gray-400">Cloud Sync 75%</p>
                                </div>
                            </div>
                            <span className="w-3.5 h-3.5 rounded-full border border-gray-200 grid place-items-center text-[6px]">
                                🔔
                            </span>
                        </div>

                        <p className="text-[9.5px] font-extrabold tracking-tight text-[#111] mb-1.5">
                            Build With Expo
                        </p>

                        {/* Search pill */}
                        <div className="rounded-lg bg-white border border-gray-200/80 px-2 py-1 text-[5.5px] text-gray-400 mb-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                            🔍 Search screens...
                        </div>

                        {/* Signature Lilac Purple Card */}
                        <div className="rounded-xl bg-[#d8c4f8] p-1.5 mb-1.5">
                            <p className="text-[6px] font-bold text-[#24163d] mb-1">Recent Modules</p>
                            <div className="grid grid-cols-4 gap-1">
                                {['#f97316', '#2563eb', '#ef4444', '#10b981'].map((bg, i) => (
                                    <div key={i} className="rounded-md bg-white/90 py-1 grid place-items-center">
                                        <span
                                            className="w-2.5 h-2.5 rounded-full inline-block"
                                            style={{ backgroundColor: bg }}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Signature Butter Yellow Card */}
                        <div className="rounded-xl bg-[#fef08a] p-1.5">
                            <p className="text-[6.5px] font-bold text-[#3f3206]">Quick Links</p>
                            <p className="text-[5px] text-[#5e4d12] leading-tight mt-0.5 mb-1">
                                Live builds &amp; synced prototypes.
                            </p>
                            <div className="rounded-full bg-white px-2 py-0.5 flex items-center justify-between text-[5.5px] font-bold text-[#111]">
                                <span>See All</span>
                                <span className="w-2.5 h-2.5 rounded-full bg-[#111] text-white grid place-items-center text-[6px]">
                                    →
                                </span>
                            </div>
                        </div>
                    </div>

                    <FloatingBottomDock activeDot={0} />
                </PhoneChrome>

                {/* PHONE 2 (Center, mid height): Media / Albums & App Showcase */}
                <PhoneChrome
                    floatDelay={0.45}
                    offsetClass="-translate-y-1 sm:-translate-y-1.5"
                    isActive={activePhone === 1}
                    onSelect={() => setActivePhone(1)}
                    label="App Gallery Screen"
                >
                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[7px] text-gray-500">←</span>
                            <span className="text-[7.5px] font-bold text-[#111]">Apps Showcase</span>
                            <span className="w-3" />
                        </div>

                        <div className="rounded-lg bg-gray-100 px-2 py-1 text-[5.5px] text-gray-400 mb-1.5">
                            🔍 Search UI
                        </div>

                        {/* Blue / White Segmented Toggle */}
                        <div className="grid grid-cols-2 gap-1 mb-1.5">
                            <span className="rounded-full bg-[#2563eb] text-white text-[5.5px] font-bold py-0.5 text-center">
                                Native
                            </span>
                            <span className="rounded-full bg-white border border-gray-200 text-gray-600 text-[5.5px] font-semibold py-0.5 text-center">
                                Timeline
                            </span>
                        </div>

                        {/* 2x2 Vibrant Card Grid */}
                        <div className="grid grid-cols-2 gap-1.5">
                            {[
                                { title: 'FleetFlow', count: '60fps', grad: 'from-sky-400 to-blue-600' },
                                { title: 'VaultPay', count: 'v2.1', grad: 'from-amber-400 to-orange-500' },
                                { title: 'AgriTrace', count: 'Web3', grad: 'from-emerald-400 to-teal-600' },
                                { title: 'PulseAI', count: 'Live', grad: 'from-violet-400 to-indigo-600' },
                            ].map((tile) => (
                                <div key={tile.title} className="space-y-0.5">
                                    <div
                                        className={`relative h-12 sm:h-14 rounded-lg bg-gradient-to-br ${tile.grad} p-1 flex items-start justify-end`}
                                    >
                                        <span className="px-1 py-[1px] rounded bg-white/90 text-[4.5px] font-bold text-[#111]">
                                            {tile.count}
                                        </span>
                                    </div>
                                    <p className="text-[5.5px] font-bold text-[#111] truncate">{tile.title}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <FloatingBottomDock activeDot={1} />
                </PhoneChrome>

                {/* PHONE 3 (Right, highest elevation): Interactive Plan / Deploy Flow */}
                <PhoneChrome
                    floatDelay={0.9}
                    offsetClass="-translate-y-4 sm:-translate-y-6"
                    isActive={activePhone === 2}
                    onSelect={() => setActivePhone(2)}
                    label="Checkout & Plan UI"
                >
                    <div>
                        <div className="flex items-center justify-between mb-1">
                            <span className="text-[7px] text-gray-500">←</span>
                            <span className="text-[7px] font-bold text-[#111]">Deployment</span>
                            <span className="w-3" />
                        </div>

                        {/* Stepper */}
                        <p className="text-[5px] text-center text-gray-400 mb-1">1 of 3</p>
                        <div className="flex items-center justify-center gap-2 mb-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#111] text-white text-[5px] grid place-items-center">
                                ✓
                            </span>
                            <span className="h-[1px] w-4 bg-gray-300" />
                            <span className="w-2.5 h-2.5 rounded-full border border-gray-400 bg-white" />
                            <span className="h-[1px] w-4 bg-gray-300" />
                            <span className="w-2.5 h-2.5 rounded-full border border-gray-300 bg-white" />
                        </div>

                        <p className="text-[8px] font-extrabold text-center text-[#111] leading-tight mb-2">
                            Choose build target
                        </p>

                        {/* Interactive Plan Option Cards */}
                        <div className="space-y-1">
                            {[
                                { label: 'Production', price: 'iOS + Android', badge: '60 FPS' },
                                { label: 'Expo Go', price: 'Live OTA', badge: null },
                                { label: 'SDK 52', price: 'Native API', badge: null },
                            ].map((opt, idx) => {
                                const picked = selectedPlan === idx
                                return (
                                    <div
                                        key={opt.label}
                                        onClick={(e) => {
                                            e.stopPropagation()
                                            setSelectedPlan(idx)
                                        }}
                                        className={`relative rounded-lg px-2 py-1 border text-left transition-colors ${
                                            picked
                                                ? 'border-[#2563eb] bg-blue-50/70'
                                                : 'border-gray-200 bg-white'
                                        }`}
                                    >
                                        {opt.badge && (
                                            <span className="absolute -top-1.5 right-1.5 px-1.5 py-[1px] rounded-full bg-[#2563eb] text-white text-[4.5px] font-bold">
                                                {opt.badge}
                                            </span>
                                        )}
                                        <div className="flex items-center gap-1.5">
                                            <span
                                                className={`w-2 h-2 rounded-full border grid place-items-center ${
                                                    picked ? 'border-[#2563eb]' : 'border-gray-300'
                                                }`}
                                            >
                                                {picked && <span className="w-1 h-1 rounded-full bg-[#2563eb]" />}
                                            </span>
                                            <span className="text-[6px] font-bold text-[#111]">{opt.label}</span>
                                        </div>
                                        <p className="text-[5px] text-gray-500 pl-3.5">{opt.price}</p>
                                    </div>
                                )
                            })}
                        </div>
                    </div>

                    {/* Cobalt Blue Bottom CTA */}
                    <div className="mt-auto rounded-lg bg-[#2563eb] py-1.5 text-center text-[6px] font-bold text-white shadow-sm">
                        Ship to App Stores
                    </div>
                </PhoneChrome>
            </div>

            {/* Bottom Interactive Bar */}
            <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 pt-3 text-[11px] text-gray-500 border-t border-white/[0.06]">
                <div className="flex items-center gap-1.5">
                    {['Workspace', 'Showcase', 'Deploy'].map((label, idx) => (
                        <button
                            key={label}
                            type="button"
                            onClick={() => setActivePhone(idx)}
                            className={`px-3 py-1 rounded-full text-[10px] font-medium transition-all cursor-pointer ${
                                idx === activePhone
                                    ? 'bg-white text-black font-semibold shadow-sm'
                                    : 'bg-white/[0.04] text-gray-400 hover:text-white hover:bg-white/[0.08]'
                            }`}
                        >
                            {label}
                        </button>
                    ))}
                </div>
                <div className="flex items-center gap-2 text-[10px] font-mono text-gray-400 uppercase tracking-widest">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                    <span>React Native • Expo</span>
                </div>
            </div>
        </div>
    )
}
