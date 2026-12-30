import { ArrowUpRight } from 'lucide-react';

interface FooterProps {
  onOpenBooking: () => void;
  onOpenAddFilm: () => void;
}

export function Footer({ onOpenBooking, onOpenAddFilm }: FooterProps) {
  return (
    <footer className="border-t border-[#1D1D25] bg-[#0A0A0E] pt-16 pb-10">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-10 border-b border-[#1D1D25] pb-14 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-[0.06em] text-[#A6A4B0]">
              Commissions &amp; Collaborations
            </p>
            <h2
              className="mt-3 font-display font-bold leading-[0.98] tracking-[-0.03em] text-[#F4F2EE]"
              style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.75rem)', textWrap: 'balance' }}
            >
              Let&apos;s direct your next visual world.
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-[#A6A4B0]">
              Available for animated brand intros, stylized short films, music visualizers, and AI-assisted commercial direction.
            </p>
          </div>

          <div className="flex items-center">
            <button
              type="button"
              onClick={onOpenBooking}
              className="inline-flex items-center gap-2 rounded-sm bg-[#F5A524] px-6 py-3 text-sm font-semibold text-[#070709] whitespace-nowrap shrink-0 transition-colors hover:bg-[#FFB845] cursor-pointer"
            >
              <span>Book a Project</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between text-xs text-[#8E8B99]">
          <div className="flex items-center gap-6">
            <span className="font-display text-sm font-extrabold tracking-[0.14em] text-[#F4F2EE]">
              AREM
            </span>
            <span>© 2026 AREM. All rights reserved.</span>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <a href="#showreel" className="hover:text-[#F4F2EE] transition-colors">
              Showreel
            </a>
            <a href="#works" className="hover:text-[#F4F2EE] transition-colors">
              Works
            </a>
            <a href="#breakdown" className="hover:text-[#F4F2EE] transition-colors">
              Breakdown
            </a>
            <a href="#craft" className="hover:text-[#F4F2EE] transition-colors">
              Craft
            </a>
            <a href="https://arem.is-a.dev/" className="hover:text-[#F4F2EE] transition-colors">
              Developer Portfolio
            </a>
            <a href="mailto:arem.dehv@gmail.com" className="hover:text-[#F4F2EE] transition-colors">
              arem.dehv@gmail.com
            </a>
            <button
              type="button"
              onClick={onOpenAddFilm}
              className="text-[#6E6C7A] hover:text-[#D8D6DF] transition-colors cursor-pointer"
            >
              Add Film
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
