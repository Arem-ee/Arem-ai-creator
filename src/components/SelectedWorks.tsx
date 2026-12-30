import { useEffect, useRef, useState } from 'react';
import { LayoutGrid, List, Play, Plus, Trash2, Download, SlidersHorizontal } from 'lucide-react';
import type { Film, FilmCategory, ViewMode } from '../types/portfolio';
import { FILM_CATEGORIES } from '../data/films';
import {
  countFilmsByCategory,
  filterFilmsByCategory,
  formatIndexLabel,
} from '../utils/portfolioLogic';

interface SelectedWorksProps {
  films: Film[];
  onOpenFilm: (film: Film, startTime?: number) => void;
  onOpenAddFilm: (defaultCategory?: FilmCategory) => void;
  onDeleteFilm: (film: Film) => void;
  onExportArchive: () => void;
}

export function SelectedWorks({
  films,
  onOpenFilm,
  onOpenAddFilm,
  onDeleteFilm,
  onExportArchive,
}: SelectedWorksProps) {
  const [activeCategory, setActiveCategory] = useState<'All' | FilmCategory>('All');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [showManage, setShowManage] = useState(false);
  const hoverTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    if (!hoveredId || viewMode !== 'grid') {
      setPreviewId(null);
      return;
    }
    hoverTimerRef.current = window.setTimeout(() => {
      setPreviewId(hoveredId);
      hoverTimerRef.current = null;
    }, 150);

    return () => {
      if (hoverTimerRef.current !== null) {
        window.clearTimeout(hoverTimerRef.current);
        hoverTimerRef.current = null;
      }
    };
  }, [hoveredId, viewMode]);

  const counts = countFilmsByCategory(films);
  const filtered = filterFilmsByCategory(films, activeCategory);
  const previewFilm =
    filtered.find((f) => f.id === hoveredId) ?? filtered[0] ?? null;

  return (
    <section id="works" className="scroll-mt-16 border-t border-[#1D1D25] bg-[#070709] py-16 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Section Heading + Discreet Owner Controls */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium tracking-[0.04em] text-[#8E8B99]">
              01. Archive
            </p>
            <h2
              className="mt-1.5 font-display font-bold leading-[1.02] tracking-[-0.025em] text-[#F4F2EE]"
              style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.75rem)', textWrap: 'balance' }}
            >
              Selected Works
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {showManage && (
              <>
                <button
                  type="button"
                  onClick={onExportArchive}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A6A4B0] whitespace-nowrap shrink-0 transition-colors hover:text-[#F4F2EE] cursor-pointer px-2 py-2"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export JSON</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onOpenAddFilm(activeCategory === 'All' ? 'Short Film' : activeCategory)
                  }
                  className="inline-flex items-center gap-1.5 rounded-sm border border-[#2B2B36] bg-[#101016] px-3.5 py-1.5 text-xs font-semibold text-[#F4F2EE] whitespace-nowrap shrink-0 transition-colors hover:border-[#F5A524] hover:text-[#F5A524] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Film</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setShowManage((prev) => !prev)}
              aria-expanded={showManage}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#777583] whitespace-nowrap shrink-0 transition-colors hover:text-[#D8D6DF] cursor-pointer py-2"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>{showManage ? 'Done' : 'Manage Archive'}</span>
            </button>
          </div>
        </div>

        {/* Clean underline filter tabs + quiet Grid/Index switcher */}
        <div className="mt-8 flex flex-col gap-4 border-b border-[#1D1D25] sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="Filter films by category"
            className="flex flex-nowrap items-center gap-5 overflow-x-auto sm:gap-7"
          >
            {FILM_CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`relative inline-flex items-center gap-1.5 pb-3 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                    isActive
                      ? 'text-[#F4F2EE] border-b-2 border-[#F5A524]'
                      : 'text-[#8E8B99] border-b-2 border-transparent hover:text-[#D8D6DF]'
                  }`}
                >
                  <span>{category}</span>
                  <span className="font-mono text-[11px] text-[#777583] tabular-nums">
                    {counts[category]}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            aria-label="Archive layout mode"
            className="inline-flex items-center gap-4 self-start pb-3 sm:self-auto"
          >
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-pressed={viewMode === 'grid'}
              className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'text-[#F4F2EE]'
                  : 'text-[#777583] hover:text-[#D8D6DF]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('index')}
              aria-pressed={viewMode === 'index'}
              className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                viewMode === 'index'
                  ? 'text-[#F4F2EE]'
                  : 'text-[#777583] hover:text-[#D8D6DF]'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>Index</span>
            </button>
          </div>
        </div>

        {/* Empty State */}
        {filtered.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#2A2A35] bg-[#101015]/60 px-6 py-20 text-center">
            <p className="font-serif text-2xl italic text-[#F4F2EE]">
              No {activeCategory.toLowerCase()} entries published yet.
            </p>
            <p className="mt-2 max-w-md text-sm text-[#A6A4B0]">
              Upload an MP4/WebM master or paste a Vimeo or YouTube link to add your first{' '}
              {activeCategory.toLowerCase()} release to this reel.
            </p>
            <button
              type="button"
              onClick={() => onOpenAddFilm(activeCategory === 'All' ? 'Short Film' : activeCategory)}
              className="mt-6 inline-flex items-center gap-2 rounded-md bg-[#F5A524] px-5 py-2.5 text-xs font-semibold text-[#070709] transition-colors hover:bg-[#FFB845] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add First {activeCategory === 'All' ? 'Film' : activeCategory}</span>
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          /* Visual-Heavy Media Grid with Hover Video Preview */
          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {filtered.map((film, idx) => {
              const total = filtered.length;
              const isPortrait =
                film.aspectRatio === '9:16' ||
                film.aspectRatio === '4:5' ||
                film.aspectRatio === '3:4';
              const colSpan =
                total === 1
                  ? 'lg:col-span-8'
                  : total === 3
                    ? 'lg:col-span-4'
                    : total === 8
                      ? idx < 2
                        ? 'lg:col-span-6'
                        : 'lg:col-span-4'
                      : total === 7
                        ? idx < 4
                          ? 'lg:col-span-6'
                          : 'lg:col-span-4'
                        : total === 5
                          ? idx < 2
                            ? 'lg:col-span-6'
                            : 'lg:col-span-4'
                          : 'lg:col-span-6';
              const canHoverPreview =
                film.sourceType === 'local-static' ||
                film.sourceType === 'direct-url' ||
                film.sourceType === 'local-indexeddb';

              return (
                <article
                  key={film.id}
                  data-testid="film-card"
                  className={`${colSpan} group flex flex-col`}
                  onMouseEnter={() => setHoveredId(film.id)}
                  onMouseLeave={() => setHoveredId((prev) => (prev === film.id ? null : prev))}
                >
                  <button
                    type="button"
                    onClick={() => onOpenFilm(film, 0)}
                    aria-label={`Play ${film.title}`}
                    className="relative aspect-[16/9] w-full overflow-hidden rounded-sm bg-[#0D0D13] text-left cursor-pointer"
                  >
                    {isPortrait && (
                      <img
                        src={film.posterUrl}
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl"
                      />
                    )}

                    <img
                      src={film.posterUrl}
                      alt={`${film.title} still frame`}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className={`relative h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] ${
                        isPortrait ? 'object-contain' : 'object-cover'
                      }`}
                    />

                    {canHoverPreview && previewId === film.id && (
                      <video
                        src={film.videoUrl}
                        muted
                        loop
                        autoPlay
                        playsInline
                        preload="auto"
                        className={`absolute inset-0 h-full w-full ${
                          isPortrait ? 'object-contain bg-[#0D0D13]' : 'object-cover'
                        }`}
                      />
                    )}

                    <div className="pointer-events-none absolute inset-0 bg-[#070709]/35 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100" />

                    <span className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                      <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#F4F2EE]/60 bg-[#070709]/60 text-[#F4F2EE] backdrop-blur-sm">
                        <Play className="h-4 w-4 fill-current translate-x-[1px]" />
                      </span>
                    </span>
                  </button>

                  <div className="mt-4 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#A6A4B0]">
                        <span className="font-mono text-[#F5A524] tabular-nums">
                          {formatIndexLabel(idx + 1)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{film.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{film.durationLabel}</span>
                        {film.aspectRatio !== '16:9' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{film.aspectRatio}</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{film.year}</span>
                        <span aria-hidden="true">·</span>
                        <span>{film.tools}</span>
                      </div>

                      <h3 className="mt-1.5 font-display text-xl lg:text-2xl font-bold tracking-[-0.02em] text-[#F4F2EE]">
                        <button
                          type="button"
                          onClick={() => onOpenFilm(film, 0)}
                          className="text-left transition-colors hover:text-[#F5A524] cursor-pointer"
                        >
                          {film.title}
                        </button>
                      </h3>

                      <p className="mt-1 text-sm text-[#A6A4B0] leading-relaxed">
                        {film.subtitle}
                      </p>
                    </div>

                    {!film.isBuiltIn && (
                      <button
                        type="button"
                        onClick={() => onDeleteFilm(film)}
                        aria-label={`Delete '${film.title}'`}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#23232C] text-[#A6A4B0] transition-colors hover:border-red-500/60 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}

            {/* When starting with 1 intro film, provide a calm architectural next-release slot */}
            {filtered.length === 1 && (
              <div className="lg:col-span-4 flex flex-col">
                <button
                  type="button"
                  onClick={() =>
                    onOpenAddFilm(activeCategory === 'All' ? 'Short Film' : activeCategory)
                  }
                  className="group flex w-full flex-1 flex-col items-start justify-between rounded-xl border border-[#1E1E27] bg-[#0B0B10] p-7 text-left transition-colors duration-200 hover:border-[#F5A524]/60 hover:bg-[#0F0F16] cursor-pointer"
                >
                  <div className="flex w-full items-center justify-between text-xs text-[#8E8B99]">
                    <span className="font-mono tabular-nums">
                      {formatIndexLabel(filtered.length + 1)}
                    </span>
                    <span>Next Slot</span>
                  </div>

                  <div className="my-8">
                    <Plus className="h-6 w-6 text-[#F5A524] transition-transform duration-200 group-hover:scale-110" />
                    <h3 className="mt-4 font-display text-2xl font-bold tracking-[-0.02em] text-[#F4F2EE]">
                      Add Next Film
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#9B99A6]">
                      Upload an MP4 or WebM file, or link Vimeo or YouTube as your catalog grows.
                    </p>
                  </div>

                  <div className="flex w-full items-center justify-between border-t border-[#1E1E27] pt-4 text-xs font-medium text-[#D8D6DF] group-hover:text-[#F5A524] transition-colors">
                    <span>Open uploader</span>
                    <span aria-hidden="true">→</span>
                  </div>
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Minimal A24-style Text Index + Sticky Preview Frame */
          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
            <div className="lg:col-span-7 divide-y divide-[#23232C] border-y border-[#23232C]">
              {filtered.map((film, idx) => {
                const isSelected = previewFilm?.id === film.id;
                return (
                  <div
                    key={film.id}
                    data-testid="film-index-row"
                    onMouseEnter={() => setHoveredId(film.id)}
                    className={`flex items-center justify-between gap-4 py-5 transition-colors ${
                      isSelected ? 'text-[#F4F2EE]' : 'text-[#A6A4B0]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onOpenFilm(film, 0)}
                      className="flex min-w-0 flex-1 items-baseline gap-5 text-left cursor-pointer group"
                    >
                      <span className="font-mono text-xs text-[#F5A524] tabular-nums shrink-0">
                        {formatIndexLabel(idx + 1)}
                      </span>
                      <div className="min-w-0">
                        <span className="block font-display text-xl font-bold text-[#F4F2EE] transition-colors group-hover:text-[#F5A524] truncate">
                          {film.title}
                        </span>
                        <span className="mt-0.5 block text-xs text-[#A6A4B0] truncate">
                          {film.category} · {film.tools} · {film.client}
                        </span>
                      </div>
                    </button>

                    <div className="flex items-center gap-4 shrink-0">
                      <span className="font-mono text-xs text-[#A6A4B0] tabular-nums">
                        {film.durationLabel}
                      </span>
                      <span className="hidden sm:inline font-mono text-xs text-[#777583] tabular-nums">
                        {film.year}
                      </span>
                      {!film.isBuiltIn && (
                        <button
                          type="button"
                          onClick={() => onDeleteFilm(film)}
                          aria-label={`Delete '${film.title}'`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded text-[#A6A4B0] hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={() =>
                  onOpenAddFilm(activeCategory === 'All' ? 'Short Film' : activeCategory)
                }
                className="flex w-full items-center gap-5 py-5 text-left text-sm font-medium text-[#A6A4B0] transition-colors hover:text-[#F5A524] cursor-pointer"
              >
                <span className="font-mono text-xs text-[#777583] tabular-nums">
                  {formatIndexLabel(filtered.length + 1)}
                </span>
                <span className="inline-flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Add a new video to the index
                </span>
              </button>
            </div>

            {previewFilm && (
              <div className="lg:col-span-5 lg:sticky lg:top-24">
                <button
                  type="button"
                  onClick={() => onOpenFilm(previewFilm, 0)}
                  aria-label={`Preview and play ${previewFilm.title}`}
                  className="group block w-full text-left cursor-pointer"
                >
                  <div className="relative aspect-[16/9] overflow-hidden rounded-sm bg-[#0D0D13]">
                    {previewFilm.aspectRatio === '9:16' ||
                    previewFilm.aspectRatio === '4:5' ||
                    previewFilm.aspectRatio === '3:4' ? (
                      <>
                        <img
                          src={previewFilm.posterUrl}
                          alt=""
                          aria-hidden="true"
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl"
                        />
                        <img
                          src={previewFilm.posterUrl}
                          alt={`${previewFilm.title} preview still`}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="relative h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </>
                    ) : (
                      <img
                        src={previewFilm.posterUrl}
                        alt={`${previewFilm.title} preview still`}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    )}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709]/70 via-transparent to-transparent" />
                    <span className="absolute bottom-3.5 left-3.5 inline-flex items-center gap-2 rounded-sm bg-[#F5A524] px-3 py-1.5 text-xs font-semibold text-[#070709]">
                      <Play className="h-3 w-3 fill-current" />
                      Screen Film
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#A6A4B0]">
                    {previewFilm.synopsis}
                  </p>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
