import { Play } from 'lucide-react';
import type { Film, StoryboardFrame } from '../types/portfolio';
import { COLOR_SCRIPT_PALETTE } from '../data/films';

interface SequenceBreakdownProps {
  film: Film;
  frames: StoryboardFrame[];
  onJumpToFrame: (film: Film, timestampSeconds: number) => void;
}

export function SequenceBreakdown({
  film,
  frames,
  onJumpToFrame,
}: SequenceBreakdownProps) {
  return (
    <section id="breakdown" className="scroll-mt-16 border-t border-[#1D1D25] bg-[#070709] py-16 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-4 pb-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium tracking-[0.04em] text-[#8E8B99]">
              02. Frame Study
            </p>
            <h2
              className="mt-1.5 font-display font-bold leading-[1.02] tracking-[-0.025em] text-[#F4F2EE]"
              style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.75rem)', textWrap: 'balance' }}
            >
              Sequence Breakdown
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-relaxed text-[#9B99A6] sm:text-right">
            Six frames from the intro cut. Click any still to jump straight to that timecode.
          </p>
        </div>

        {/* Clean 6-frame editorial contact sheet */}
        <div className="grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {frames.map((frame) => (
            <article key={frame.id} className="group flex flex-col">
              <button
                type="button"
                onClick={() => onJumpToFrame(film, frame.timestampSeconds)}
                aria-label={`Jump to ${frame.title} at ${frame.timecode}`}
                className="relative aspect-[16/9] w-full overflow-hidden rounded-sm bg-[#0D0D13] text-left cursor-pointer"
              >
                <img
                  src={frame.imageUrl}
                  alt={`${frame.title} — ${frame.shotType}`}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-0 bg-[#070709]/45 opacity-0 transition-opacity duration-200 group-hover:opacity-100 flex items-center justify-center">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F4F2EE]">
                    <Play className="h-3.5 w-3.5 fill-current text-[#F5A524]" />
                    <span>Jump to {frame.timecode}</span>
                  </span>
                </div>
              </button>

              <div className="mt-3 flex items-baseline justify-between gap-3">
                <h3 className="text-sm font-semibold text-[#F4F2EE]">
                  {frame.indexLabel}. {frame.title}
                </h3>
                <span className="font-mono text-xs text-[#8E8B99] tabular-nums shrink-0">
                  {frame.timecode}
                </span>
              </div>

              <p className="mt-1 text-xs leading-relaxed text-[#9B99A6]">
                {frame.note}
              </p>
            </article>
          ))}
        </div>

        {/* Minimal Color Script Strip */}
        <div className="mt-16 border-t border-[#1D1D25] pt-8">
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
            {COLOR_SCRIPT_PALETTE.map((swatch) => (
              <div key={swatch.hex} className="space-y-2">
                <div
                  className="h-2.5 w-full rounded-full"
                  style={{ backgroundColor: swatch.hex }}
                  aria-hidden="true"
                />
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="font-medium text-[#D8D6DF]">{swatch.name}</span>
                  <span className="font-mono text-[11px] text-[#777583] tabular-nums">
                    {swatch.hex}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
