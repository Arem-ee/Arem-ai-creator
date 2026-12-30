import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  onOpenBooking: () => void;
}

const NAV_LINKS = [
  { href: '#showreel', label: 'Reel' },
  { href: '#works', label: 'Works' },
  { href: '#breakdown', label: 'Frames' },
  { href: '#craft', label: 'Craft' },
  { href: 'https://arem.is-a.dev/', label: 'Portfolio' },
];

export function Header({ onOpenBooking }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 ${
        scrolled || mobileOpen
          ? 'border-b border-[#1D1D25] bg-[#070709]/92 backdrop-blur-md'
          : 'border-b border-transparent bg-gradient-to-b from-[#070709]/70 to-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-5 sm:px-8 lg:px-12">
        {/* Zone 1: Single wordmark */}
        <a
          href="#showreel"
          className="font-display text-base font-extrabold tracking-[0.2em] text-[#F4F2EE] whitespace-nowrap shrink-0 transition-opacity hover:opacity-75"
        >
          AREM
        </a>

        {/* Zone 2: 4 concise single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-9 text-[13px] font-medium text-[#D8D6DF]/85"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 py-1 transition-colors duration-150 hover:text-[#F4F2EE]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 restrained primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenBooking}
            className="hidden sm:inline-flex items-center justify-center border-b border-[#F4F2EE]/55 pb-0.5 text-[13px] font-medium text-[#F4F2EE] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#F5A524] hover:text-[#F5A524] cursor-pointer"
          >
            Book a Project
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#F4F2EE] md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#1D1D25] bg-[#070709] px-5 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center text-base font-medium text-[#F4F2EE] border-b border-[#1D1D25] last:border-b-0"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenBooking();
              }}
              className="mt-3 flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#F4F2EE] px-4 py-2.5 text-sm font-semibold text-[#070709] hover:bg-[#F5A524] cursor-pointer"
            >
              Book a Project
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
