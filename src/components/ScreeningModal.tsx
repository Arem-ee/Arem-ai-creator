import { useEffect, useRef, useState } from 'react';
import {
  Maximize2,
  Pause,
  Play,
  Repeat,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { Film } from '../types/portfolio';
import { formatTimecode } from '../utils/portfolioLogic';

interface ScreeningModalProps {
  film: Film | null;
  initialTime?: number;
  onClose: () => void;
  onDeleteFilm: (film: Film) => void;
}

const SPEED_OPTIONS = [0.5, 1, 1.25, 1.5, 2];

export function ScreeningModal({
  film,
  initialTime = 0,
  onClose,
  onDeleteFilm,
}: ScreeningModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const playerFrameRef = useRef<HTMLDivElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isLooping, setIsLooping] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [currentTime, setCurrentTime] = useState(initialTime);
  const [duration, setDuration] = useState(film?.durationSeconds ?? 16);

  const isEmbed = film?.sourceType === 'youtube' || film?.sourceType === 'vimeo';

  useEffect(() => {
    if (!film) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (isEmbed) return;
      const video = videoRef.current;
      if (!video) return;

      if (event.key === ' ') {
        event.preventDefault();
        if (video.paused) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      } else if (event.key === 'm' || event.key === 'M') {
        video.muted = !video.muted;
        setIsMuted(video.muted);
      } else if (event.key === 'ArrowRight') {
        video.currentTime = Math.min(video.duration || 0, video.currentTime + 2);
      } else if (event.key === 'ArrowLeft') {
        video.currentTime = Math.max(0, video.currentTime - 2);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [film, isEmbed, onClose]);

  useEffect(() => {
    if (!film || isEmbed) return;
    const video = videoRef.current;
    if (!video) return;

    setCurrentTime(initialTime);
    setDuration(film.durationSeconds || 0);
    setSpeed(1);
    video.playbackRate = 1;
    video.muted = false;
    setIsMuted(false);

    const seekAndPlay = () => {
      if (initialTime > 0 && video.duration && initialTime < video.duration) {
        video.currentTime = initialTime;
      }
      video.play().catch(() => {
        // Fallback to muted autoplay if browser blocks audio start
        video.muted = true;
        setIsMuted(true);
        video.play().catch(() => setIsPlaying(false));
      });
    };

    if (video.readyState >= 1) {
      seekAndPlay();
    } else {
      video.addEventListener('loadedmetadata', seekAndPlay, { once: true });
    }
  }, [film, initialTime, isEmbed]);

  if (!film) return null;

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  const handleSeek = (value: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = value;
    setCurrentTime(value);
  };

  const cycleSpeed = () => {
    const video = videoRef.current;
    const nextIdx = (SPEED_OPTIONS.indexOf(speed) + 1) % SPEED_OPTIONS.length;
    const nextSpeed = SPEED_OPTIONS[nextIdx];
    setSpeed(nextSpeed);
    if (video) {
      video.playbackRate = nextSpeed;
    }
  };

  const toggleFullscreen = () => {
    const el = playerFrameRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${film.title} screening room`}
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[#050507]/96 backdrop-blur-md"
    >
      {/* Top Bar */}
      <div className="mx-auto flex w-full max-w-[1320px] items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#A6A4B0]">
            <span>{film.category}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{film.year}</span>
            <span aria-hidden="true">·</span>
            <span>{film.tools}</span>
          </div>
          <h2 className="mt-0.5 font-display text-xl font-bold text-[#F4F2EE] truncate">
            {film.title}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!film.isBuiltIn && (
            <button
              type="button"
              onClick={() => onDeleteFilm(film)}
              aria-label={`Delete '${film.title}'`}
              className="inline-flex h-10 items-center gap-1.5 rounded-md border border-[#2A2A35] px-3 text-xs font-medium text-[#A6A4B0] transition-colors hover:border-red-500/60 hover:text-red-400 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Delete</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close screening room"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#2A2A35] bg-[#101015] text-[#F4F2EE] transition-colors hover:border-[#F5A524] hover:text-[#F5A524] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Main Screening Stage */}
      <div className="mx-auto flex w-full max-w-[1320px] flex-1 flex-col px-5 pb-12 sm:px-8">
        <div
          ref={playerFrameRef}
          className="overflow-hidden rounded-xl border border-[#23232C] bg-[#070709]"
        >
          <div className="relative aspect-[16/9] w-full bg-black">
            {isEmbed ? (
              <iframe
                src={film.videoUrl}
                title={film.title}
                className="h-full w-full border-0"
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <video
                ref={videoRef}
                src={film.videoUrl}
                poster={film.posterUrl}
                loop={isLooping}
                playsInline
                onClick={togglePlay}
                onLoadedMetadata={(e) => {
                  const dur = e.currentTarget.duration;
                  if (Number.isFinite(dur) && dur > 0) setDuration(dur);
                }}
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                className="h-full w-full cursor-pointer object-contain"
              />
            )}
          </div>

          {!isEmbed && (
            <div className="flex flex-col gap-3 border-t border-[#23232C] bg-[#0B0B10] px-4 py-3 sm:px-5">
              {/* Scrubber */}
              <div className="flex items-center gap-3">
                <span className="w-11 font-mono text-xs text-[#D8D6DF] tabular-nums">
                  {formatTimecode(currentTime)}
                </span>
                <input
                  type="range"
                  aria-label="Seek video timeline"
                  min={0}
                  max={Math.max(duration, 1)}
                  step={0.05}
                  value={Math.min(currentTime, Math.max(duration, 1))}
                  onChange={(e) => handleSeek(Number.parseFloat(e.target.value))}
                  className="cinema-scrubber flex-1"
                />
                <span className="w-11 text-right font-mono text-xs text-[#A6A4B0] tabular-nums">
                  {formatTimecode(duration)}
                </span>
              </div>

              {/* Control Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? 'Pause film' : 'Play film'}
                    className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#F5A524] px-3 text-xs font-semibold text-[#070709] cursor-pointer hover:bg-[#FFB845]"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="h-3.5 w-3.5" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>Play</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#23232C] text-[#F4F2EE] hover:border-[#F5A524] cursor-pointer"
                  >
                    {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsLooping((prev) => !prev)}
                    aria-label={isLooping ? 'Disable loop' : 'Enable loop'}
                    aria-pressed={isLooping}
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-md border transition-colors cursor-pointer ${
                      isLooping
                        ? 'border-[#F5A524]/60 text-[#F5A524]'
                        : 'border-[#23232C] text-[#A6A4B0] hover:text-[#F4F2EE]'
                    }`}
                  >
                    <Repeat className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={cycleSpeed}
                    aria-label={`Playback speed ${speed}x`}
                    className="inline-flex h-9 items-center rounded-md border border-[#23232C] px-2.5 font-mono text-xs text-[#D8D6DF] tabular-nums hover:border-[#F5A524] cursor-pointer"
                  >
                    {speed}x
                  </button>

                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    aria-label="Toggle fullscreen"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#23232C] text-[#F4F2EE] hover:border-[#F5A524] cursor-pointer"
                  >
                    <Maximize2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Chapter Jump Strip */}
        {film.chapters && film.chapters.length > 0 && !isEmbed && (
          <div className="mt-6">
            <p className="mb-3 text-xs font-medium tracking-[0.06em] text-[#A6A4B0]">
              Jump to Sequence Frame
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {film.chapters.map((chapter) => {
                const isNear = Math.abs(currentTime - chapter.timestampSeconds) < 1.2;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() => {
                      handleSeek(chapter.timestampSeconds);
                      videoRef.current?.play().catch(() => {});
                    }}
                    className={`group overflow-hidden rounded-lg border text-left transition-colors cursor-pointer ${
                      isNear
                        ? 'border-[#F5A524] bg-[#14141D]'
                        : 'border-[#23232C] bg-[#0E0E14] hover:border-[#3A3A48]'
                    }`}
                  >
                    <img
                      src={chapter.imageUrl}
                      alt={chapter.title}
                      referrerPolicy="no-referrer"
                      className="aspect-[16/9] w-full object-cover"
                    />
                    <div className="p-2">
                      <p className="font-mono text-[10px] text-[#F5A524] tabular-nums">
                        {chapter.timecode}
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-[#F4F2EE] truncate">
                        {chapter.title}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Editorial Film Notes */}
        <div className="mt-8 grid grid-cols-1 gap-8 border-t border-[#23232C] pt-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h3 className="font-display text-lg font-bold text-[#F4F2EE]">Synopsis</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#A6A4B0]">{film.synopsis}</p>

            <h3 className="mt-6 font-display text-lg font-bold text-[#F4F2EE]">
              Direction Notes
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#A6A4B0]">
              {film.directionNote}
            </p>
          </div>

          <dl className="lg:col-span-5 grid grid-cols-2 gap-y-5 gap-x-6 text-sm self-start">
            <div>
              <dt className="text-xs text-[#8E8B99]">Client / Release</dt>
              <dd className="mt-1 font-medium text-[#F4F2EE]">{film.client}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#8E8B99]">Category</dt>
              <dd className="mt-1 font-medium text-[#F4F2EE]">{film.category}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#8E8B99]">Runtime</dt>
              <dd className="mt-1 font-mono text-[#F4F2EE] tabular-nums">
                {film.durationLabel}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#8E8B99]">Format</dt>
              <dd className="mt-1 font-mono text-[#F4F2EE] tabular-nums">
                {film.aspectRatio} · {film.fps}
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-xs text-[#8E8B99]">Primary Engine / Tools</dt>
              <dd className="mt-1 font-medium text-[#F4F2EE]">{film.tools}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
