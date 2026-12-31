import { useEffect, useRef, useState } from 'react';
import { ArrowDown, Play, Volume2, VolumeX } from 'lucide-react';
import type { Film } from '../types/portfolio';
import { formatTimecode } from '../utils/portfolioLogic';

interface HeroScreeningProps {
  featuredFilm: Film;
  totalFilms: number;
  onWatchWithSound: (film: Film, startTime?: number) => void;
}

export function HeroScreening({
  featuredFilm,
  totalFilms,
  onWatchWithSound,
}: HeroScreeningProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const desktopCanvasRef = useRef<HTMLDivElement | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0, visible: false });

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      video.pause();
    } else {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    }
  }, [featuredFilm.videoUrl]);

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && video.paused) {
      video.play().catch(() => {});
    }
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || !video.duration) return;
    setCurrentTime(video.currentTime);
    setProgress((video.currentTime / video.duration) * 100);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const target = e.target as HTMLElement;
    if (target.closest('button, a')) {
      setCursorPos((prev) => ({ ...prev, visible: false }));
      return;
    }
    const rect = desktopCanvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    setCursorPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      visible: true,
    });
  };

  const handleOpenReel = () => {
    onWatchWithSound(featuredFilm, currentTime);
  };

  return (
    <section
      id="showreel"
      className="relative w-full overflow-hidden bg-[#070709]"
    >
      {/* Desktop: true edge-to-edge full-viewport director showreel canvas */}
      <div
        ref={desktopCanvasRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setCursorPos((prev) => ({ ...prev, visible: false }))}
        onClick={handleOpenReel}
        className="relative flex flex-col justify-end pt-16 md:pt-0 md:h-[100svh] md:min-h-[640px] md:max-h-[1020px] md:cursor-none"
      >
        {/* Uncropped crisp 16:9 reel on mobile; full-bleed viewport stage on desktop */}
        <div className="relative md:static aspect-[16/9] w-full md:aspect-auto md:h-full bg-[#0B0912]">
          <video
            ref={videoRef}
            src={featuredFilm.videoUrl}
            poster={featuredFilm.posterUrl}
            muted={isMuted}
            loop
            playsInline
            autoPlay
            preload="auto"
            onTimeUpdate={handleTimeUpdate}
            className="h-full w-full object-cover object-center"
            aria-label={`${featuredFilm.title} looping showreel`}
          />

          {/* Feather-soft edge vignette leaving the center picture pure and shielding corner marks */}
          <div className="pointer-events-none hidden md:block absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-[#070709]/92 via-[#070709]/30 to-transparent" />
          <div className="pointer-events-none hidden md:block absolute bottom-0 right-0 h-[34%] w-[46%] bg-[radial-gradient(ellipse_at_bottom_right,rgba(7,7,9,0.92)_0%,rgba(7,7,9,0.58)_42%,transparent_76%)]" />
          <div className="pointer-events-none hidden md:block absolute inset-x-0 top-0 h-[18%] bg-gradient-to-b from-[#070709]/45 to-transparent" />
        </div>

        {/* Custom magnetic pointer-tracking play affordance on desktop hover */}
        <div
          aria-hidden="true"
          className={`pointer-events-none hidden md:flex absolute left-0 top-0 z-30 h-20 w-20 -ml-10 -mt-10 items-center justify-center rounded-full border border-[#F4F2EE]/45 bg-[#070709]/45 backdrop-blur-sm text-[11px] font-medium tracking-[0.06em] text-[#F4F2EE] transition-opacity duration-200 ${
            cursorPos.visible ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            transform: `translate3d(${cursorPos.x}px, ${cursorPos.y}px, 0)`,
          }}
        >
          Play Reel
        </div>

        {/* Minimal Director Nameplate anchored cleanly to bottom edge */}
        <div className="relative z-20 mx-auto w-full max-w-[1440px] px-5 pt-6 pb-8 sm:px-8 md:pointer-events-none md:absolute md:inset-x-0 md:bottom-0 md:px-8 md:pt-0 md:pb-10 lg:px-12 lg:pb-12">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            {/* Left: Authoritative Director Nameplate */}
            <div className="min-w-0">
              <p className="text-xs font-medium tracking-[0.06em] text-[#C9C6D3]">
                AI Animation Director
              </p>
              <h1
                className="mt-1 font-display font-extrabold tracking-[-0.03em] text-[#F4F2EE] leading-[0.88]"
                style={{ fontSize: 'clamp(3.25rem, 6.8vw, 6rem)' }}
              >
                AREM
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#E8E5DE]">
                Director and visual storyteller working across film, motion, and generative media.
              </p>
              <p className="mt-2 text-xs text-[#B6B3C2]">
                AI commercials for brands: standard $350, premium $750 with cutdowns, 50% deposit to start. Spec work is labelled as spec.
              </p>
              <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#B6B3C2]">
                <span>Selected Reel {featuredFilm.year}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {formatTimecode(currentTime)} / {featuredFilm.durationLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {String(totalFilms).padStart(2, '0')} {totalFilms === 1 ? 'Work' : 'Works'}
                </span>
              </p>
            </div>

            {/* Right: Whisper-minimal pure typographic screening triggers */}
            <div className="pointer-events-auto flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenReel();
                }}
                className="group inline-flex items-center gap-3 text-sm font-medium text-[#F4F2EE] whitespace-nowrap shrink-0 transition-colors hover:text-[#F5A524] cursor-pointer"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F4F2EE]/40 bg-[#070709]/35 backdrop-blur-sm transition-colors group-hover:border-[#F5A524] group-hover:bg-[#F5A524] group-hover:text-[#070709]">
                  <Play className="h-3.5 w-3.5 fill-current translate-x-[1px]" />
                </span>
                <span>Watch with Sound</span>
              </button>

              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Unmute background reel' : 'Mute background reel'}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C9C6D3] whitespace-nowrap shrink-0 transition-colors hover:text-[#F4F2EE] cursor-pointer"
              >
                {isMuted ? (
                  <>
                    <VolumeX className="h-4 w-4" />
                    <span className="hidden sm:inline">Muted</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4 text-[#F5A524]" />
                    <span className="hidden sm:inline text-[#F5A524]">Audio On</span>
                  </>
                )}
              </button>

              <a
                href="#works"
                onClick={(e) => e.stopPropagation()}
                aria-label="Scroll to Selected Works"
                className="hidden lg:inline-flex items-center gap-1.5 text-xs font-medium text-[#C9C6D3] whitespace-nowrap shrink-0 transition-colors hover:text-[#F4F2EE]"
              >
                <span>Works</span>
                <ArrowDown className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Hairline progress rail along the bottom edge of the hero */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative md:absolute md:bottom-0 md:left-0 md:right-0 h-[2px] w-full bg-[#F4F2EE]/10"
        >
          <div
            className="h-full bg-[#F5A524] transition-[width] duration-150 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </section>
  );
}
