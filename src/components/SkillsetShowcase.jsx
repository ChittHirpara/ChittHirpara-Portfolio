import { lazy, Suspense, useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import ErrorBoundary from './ErrorBoundary'

const MedusaJellyfishCanvas = lazy(() => import('./MedusaJellyfishCanvas'))

const skills = [
    // Languages
    { name: 'JavaScript', logo: 'https://cdn.simpleicons.org/javascript/F7DF1E' },
    { name: 'Python', logo: 'https://cdn.simpleicons.org/python/3776AB' },
    { name: 'C++', logo: 'https://cdn.simpleicons.org/cplusplus/00599C' },
    { name: 'TypeScript', logo: 'https://cdn.simpleicons.org/typescript/3178C6' },
    // Frontend
    { name: 'HTML5', logo: 'https://cdn.simpleicons.org/html5/E34F26' },
    { name: 'CSS3', logo: 'https://cdn.simpleicons.org/css/1572B6' },
    { name: 'ReactJS', logo: 'https://cdn.simpleicons.org/react/61DAFB' },
    { name: 'Next.js', logo: 'https://cdn.simpleicons.org/nextdotjs/ffffff' },
    { name: 'Tailwind CSS', logo: 'https://cdn.simpleicons.org/tailwindcss/06B6D4' },
    { name: 'Motion', logo: 'https://cdn.simpleicons.org/framer/ffffff' },
    // Backend & APIs
    { name: 'Node.js', logo: 'https://cdn.simpleicons.org/nodedotjs/339933' },
    { name: 'Express.js', logo: 'https://cdn.simpleicons.org/express/ffffff' },
    { name: 'REST APIs', logo: 'https://cdn.simpleicons.org/fastapi/009688' },
    { name: 'JWT / OAuth', logo: 'https://cdn.simpleicons.org/jsonwebtokens/ffffff' },
    // Databases
    { name: 'MongoDB', logo: 'https://cdn.simpleicons.org/mongodb/47A248' },
    { name: 'MySQL', logo: 'https://cdn.simpleicons.org/mysql/4479A1' },
    { name: 'PostgreSQL', logo: 'https://cdn.simpleicons.org/postgresql/4169E1' },
    { name: 'Firebase', logo: 'https://cdn.simpleicons.org/firebase/FFCA28' },
    { name: 'Prisma', logo: 'https://cdn.simpleicons.org/prisma/ffffff' },
    // Tools & DevOps
    { name: 'Git', logo: 'https://cdn.simpleicons.org/git/F05032' },
    { name: 'GitHub', logo: 'https://cdn.simpleicons.org/github/ffffff' },
    { name: 'Docker', logo: 'https://cdn.simpleicons.org/docker/2496ED' },
    { name: 'Postman', logo: 'https://cdn.simpleicons.org/postman/FF6C37' },
    { name: 'VS Code', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vscode/vscode-original.svg' },
    { name: 'Figma', logo: 'https://cdn.simpleicons.org/figma/F24E1E' },
    { name: 'Linux', logo: 'https://cdn.simpleicons.org/linux/FCC624' },
    // Cloud & Deploy
    { name: 'Vercel', logo: 'https://cdn.simpleicons.org/vercel/ffffff' },
    { name: 'Netlify', logo: 'https://cdn.simpleicons.org/netlify/00C7B7' },
    { name: 'AWS', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/amazonwebservices/amazonwebservices-plain-wordmark.svg' },
    // Mobile Development
    { name: 'React Native', logo: 'https://cdn.simpleicons.org/react/61DAFB' },
    { name: 'Expo', logo: 'https://cdn.simpleicons.org/expo/ffffff' },
    {
        name: 'Mobile Development',
        logo: "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2338BDF8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='6' y='2' width='12' height='20' rx='2.5'/%3E%3Cline x1='12' y1='18' x2='12.01' y2='18'/%3E%3C/svg%3E",
    },
    // Other
    { name: 'Zustand', logo: 'https://cdn.simpleicons.org/react/8B5CF6' },
    { name: 'Clerk', logo: 'https://cdn.simpleicons.org/clerk/6C47FF' },
]

export default function SkillsetShowcase() {
    const sectionRef = useRef(null)
    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ['start end', 'end start'],
    })

    const opacity = useTransform(scrollYProgress, [0, 0.15, 0.85, 1], [0.3, 1, 1, 0.3])
    const y = useTransform(scrollYProgress, [0, 0.3], [30, 0])

    return (
        <motion.section
            ref={sectionRef}
            className="relative bg-black pt-8 pb-16 overflow-hidden z-10"
            style={{ opacity }}
        >
            {/* Noise & Vignette */}
            <div className="absolute inset-0 noise-texture opacity-5" />
            <div className="absolute inset-0 opacity-60" style={{ background: 'radial-gradient(circle, transparent 0%, transparent 50%, black 100%)' }} />

            {/* Open Full-Width Interactive 3D Medusa JF-4 Stage (no box clipping) */}
            <div className="relative z-10 w-full">
                <ErrorBoundary>
                    <Suspense fallback={<div className="w-full h-[360px] sm:h-[410px] lg:h-[450px]" />}>
                        <MedusaJellyfishCanvas scrollProgress={scrollYProgress} />
                    </Suspense>
                </ErrorBoundary>
            </div>

            <div className="relative max-w-7xl mx-auto px-6 lg:px-12">

                {/* Typography Block */}
                <motion.div
                    className="text-center mb-12 sm:mb-16 mt-2 relative z-20"
                    style={{ y }}
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    transition={{ duration: 1, delay: 0.2 }}
                    viewport={{ once: true }}
                >
                    {/* Small Label */}
                    <p className="text-[10px] font-bold tracking-[0.4em] text-gray-500 uppercase mb-4">
                        My Skillset
                    </p>

                    {/* Main Headline */}
                    <h2 className="text-5xl lg:text-7xl font-bold tracking-tight">
                        The Magic{' '}
                        <span className="font-serif italic bg-gradient-to-r from-pink-400 via-orange-400 to-orange-500 bg-clip-text text-transparent">
                            Behind
                        </span>
                    </h2>
                </motion.div>

                {/* Tech Pills Grid */}
                <div className="flex flex-wrap justify-center gap-3 max-w-5xl mx-auto">
                    {skills.map((skill, index) => (
                        <motion.div
                            key={skill.name}
                            className="group relative px-5 py-2.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm
                         hover:bg-white/10 hover:border-white/20 hover:shadow-[0_0_20px_rgba(255,255,255,0.1)]
                         transition-all duration-500 cursor-pointer"
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                                duration: 0.5,
                                delay: index * 0.03,
                                ease: [0.22, 1, 0.36, 1]
                            }}
                            whileHover={{
                                y: -5,
                                transition: { duration: 0.3 }
                            }}
                        >
                            <div className="flex items-center gap-2.5">
                                <img
                                    src={skill.logo}
                                    alt={skill.name}
                                    loading="lazy"
                                    decoding="async"
                                    className="w-5 h-5 object-contain flex-shrink-0"
                                    onError={(e) => { e.target.style.display = 'none' }}
                                />
                                <span className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors whitespace-nowrap">
                                    {skill.name}
                                </span>
                            </div>

                            {/* Inner glow on hover */}
                            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-pink-500/0 via-orange-500/0 to-orange-500/0 
                            group-hover:from-pink-500/10 group-hover:via-orange-500/10 group-hover:to-orange-500/10 
                            transition-all duration-500 pointer-events-none" />
                        </motion.div>
                    ))}
                </div>
            </div>
        </motion.section>
    )
}
