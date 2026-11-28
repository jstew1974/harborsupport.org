import { useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';

const WHITE_PAPER_URL =
  'https://docs.google.com/document/d/13exbH8K-Pz6ry07wXc5RS9RnAzilF4--/edit?usp=drivesdk&ouid=100201622669659360085&rtpof=true&sd=true';
const INTERACTIVE_DEMO_URL = 'https://jstew1974.github.io/Harbor-support-app-/';

const NAV_LINKS = [
  { href: '#approach', label: 'Approach' },
  { href: '#care-finder', label: 'Care Finder' },
  { href: '#outcomes', label: 'Outcomes' },
  { href: '#contact', label: 'Contact' },
];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#F8FAFB]/95 backdrop-blur-sm border-b border-[#D9E3E8]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Single text element brand wordmark */}
        <a
          href="#top"
          className="font-display text-2xl font-medium tracking-tight text-[#11222C] whitespace-nowrap shrink-0"
        >
          Harbor
        </a>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-5 lg:gap-8 text-sm font-medium text-[#4C6270]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-[#11222C] hover:underline underline-offset-4 decoration-[#0E5A6D]/50 transition-colors whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: White Paper & Interactive Demo actions */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          <a
            href={WHITE_PAPER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#11222C] bg-white border border-[#CBD8DF] hover:border-[#0E5A6D] hover:text-[#0E5A6D] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <span>White Paper</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
          <a
            href={INTERACTIVE_DEMO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-medium text-white bg-[#0E5A6D] hover:bg-[#0A4655] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <span>Try Demo</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Mobile drawer button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#11222C] hover:bg-[#EEF3F5] transition-colors cursor-pointer"
        >
          {mobileMenuOpen ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile navigation panel */}
      {mobileMenuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile Navigation"
          className="md:hidden border-t border-[#D9E3E8] bg-white px-5 py-4 space-y-1"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block py-3 text-base font-medium text-[#11222C] hover:text-[#0E5A6D] border-b border-[#EEF3F5] last:border-b-0"
            >
              {link.label}
            </a>
          ))}
          <div className="pt-3 space-y-2.5">
            <a
              href={WHITE_PAPER_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full inline-flex items-center justify-center gap-1.5 py-3 px-5 text-sm font-medium text-[#11222C] bg-[#F8FAFB] border border-[#CBD8DF] hover:border-[#0E5A6D] hover:text-[#0E5A6D] rounded-lg transition-colors whitespace-nowrap"
            >
              <span>White Paper</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href={INTERACTIVE_DEMO_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full inline-flex items-center justify-center gap-1.5 py-3 px-5 text-sm font-medium text-white bg-[#0E5A6D] hover:bg-[#0A4655] rounded-lg transition-colors whitespace-nowrap"
            >
              <span>Try Interactive Demo</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
