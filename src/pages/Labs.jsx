import Navbar from '../components/Navbar'
import LabHero from '../components/LabHero'
import LabSection from '../components/LabSection'
import ClosingSection from '../components/ClosingSection'
import SEO from '../components/SEO'

export default function Labs() {
    return (
        <div className="relative bg-black min-h-screen">
            <SEO
                title="Labs"
                description="Chitt Hirpara's experimental playground — creative experiments, interactive demos, and proof-of-concept builds that push the limits of the web."
            />
            {/* Noise Texture Overlay */}
            <div className="fixed inset-0 noise-texture pointer-events-none z-0" />

            {/* Navbar */}
            <Navbar />

            {/* Spacer for fixed floating navbar */}
            <div className="h-24" />

            {/* Interactive Isometric Core Hero */}
            <LabHero />

            {/* Active Experiments, Failure Notes & Micro-Tools */}
            <LabSection />

            {/* Closing / Footer */}
            <ClosingSection />
        </div>
    )
}
