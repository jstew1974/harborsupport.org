import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { EcosystemRoadmapSection } from './components/EcosystemRoadmapSection';
import { CapabilitiesSection } from './components/CapabilitiesSection';
import { OutcomesSection } from './components/OutcomesSection';
import { Footer } from './components/Footer';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFB] text-[#11222C]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#0E5A6D] focus:text-white focus:rounded-lg focus:text-sm"
      >
        Skip to main content
      </a>

      <Header />

      <main id="main-content" className="flex-1">
        <HeroSection />
        <EcosystemRoadmapSection />
        <CapabilitiesSection />
        <OutcomesSection />
      </main>

      <Footer />
    </div>
  );
}
