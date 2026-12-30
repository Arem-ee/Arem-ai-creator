import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Header } from './components/Header';
import { HeroScreening } from './components/HeroScreening';
import { SelectedWorks } from './components/SelectedWorks';
import { SequenceBreakdown } from './components/SequenceBreakdown';
import { ProcessSection } from './components/ProcessSection';
import { Footer } from './components/Footer';

const ScreeningModal = lazy(() =>
  import('./components/ScreeningModal').then((m) => ({ default: m.ScreeningModal }))
);
const AddFilmDrawer = lazy(() =>
  import('./components/AddFilmDrawer').then((m) => ({ default: m.AddFilmDrawer }))
);
const BookingModal = lazy(() =>
  import('./components/BookingModal').then((m) => ({ default: m.BookingModal }))
);
import { INITIAL_FILMS, INTRO_STORYBOARD_FRAMES } from './data/films';
import type { BookingInquiry, Film, FilmCategory } from './types/portfolio';
import { deleteVideoBlob, getVideoBlob } from './utils/mediaStore';
import { serializeArchiveExport } from './utils/portfolioLogic';

const FILMS_STORAGE_KEY = 'arem_custom_films_v1';
const INQUIRIES_STORAGE_KEY = 'arem_booking_inquiries_v1';

export default function App() {
  const [films, setFilms] = useState<Film[]>(INITIAL_FILMS);
  const [activeScreening, setActiveScreening] = useState<{
    film: Film;
    startTime: number;
  } | null>(null);
  const [addDrawerOpen, setAddDrawerOpen] = useState(false);
  const [addDefaultCategory, setAddDefaultCategory] = useState<FilmCategory>('Short Film');
  const [bookingOpen, setBookingOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const showNotice = useCallback((message: string) => {
    setNotice(message);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  // Hydrate user-added films from localStorage + IndexedDB media blobs
  useEffect(() => {
    let active = true;
    const createdObjectUrls: string[] = [];

    async function hydrateCustomFilms() {
      try {
        const raw = localStorage.getItem(FILMS_STORAGE_KEY);
        if (!raw) return;
        const stored = JSON.parse(raw) as Film[];
        if (!Array.isArray(stored) || stored.length === 0) return;

        const hydrated = await Promise.all(
          stored.map(async (film) => {
            if (film.sourceType === 'local-indexeddb') {
              const blob = await getVideoBlob(film.id);
              if (blob) {
                const url = URL.createObjectURL(blob);
                createdObjectUrls.push(url);
                return { ...film, videoUrl: url };
              }
            }
            return film;
          })
        );

        if (active) {
          setFilms([...INITIAL_FILMS, ...hydrated]);
        }
      } catch {
        // Ignore malformed local storage
      }
    }

    hydrateCustomFilms();
    return () => {
      active = false;
      for (const url of createdObjectUrls) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  const persistCustomFilms = (nextAllFilms: Film[]) => {
    const customOnly = nextAllFilms
      .filter((f) => !f.isBuiltIn)
      .map((f) =>
        f.sourceType === 'local-indexeddb' ? { ...f, videoUrl: '' } : f
      );
    try {
      localStorage.setItem(FILMS_STORAGE_KEY, JSON.stringify(customOnly));
    } catch {
      // Ignore quota exceeded
    }
  };

  const handleOpenFilm = useCallback((film: Film, startTime = 0) => {
    setActiveScreening({ film, startTime });
  }, []);

  const handleOpenAddFilm = useCallback((defaultCategory: FilmCategory = 'Short Film') => {
    setAddDefaultCategory(defaultCategory);
    setAddDrawerOpen(true);
  }, []);

  const handleFilmAdded = useCallback(
    (newFilm: Film) => {
      setFilms((prev) => {
        const next = [...prev, newFilm];
        persistCustomFilms(next);
        return next;
      });
      showNotice(`Added "${newFilm.title}" to Selected Works.`);
    },
    [showNotice]
  );

  const handleDeleteFilm = useCallback(
    (film: Film) => {
      if (film.isBuiltIn) return;
      if (film.sourceType === 'local-indexeddb') {
        deleteVideoBlob(film.id).catch(() => {});
        if (film.videoUrl.startsWith('blob:')) {
          URL.revokeObjectURL(film.videoUrl);
        }
      }
      setFilms((prev) => {
        const next = prev.filter((item) => item.id !== film.id);
        persistCustomFilms(next);
        return next;
      });
      setActiveScreening((prev) => (prev?.film.id === film.id ? null : prev));
      showNotice(`Removed "${film.title}" from archive.`);
    },
    [showNotice]
  );

  const handleExportArchive = useCallback(() => {
    const json = serializeArchiveExport(films);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'arem-films-archive.json';
    anchor.click();
    URL.revokeObjectURL(url);
    showNotice('Exported archive JSON.');
  }, [films, showNotice]);

  const handleInquirySubmitted = useCallback(
    (record: BookingInquiry) => {
      try {
        const existingRaw = localStorage.getItem(INQUIRIES_STORAGE_KEY);
        const existing = existingRaw ? (JSON.parse(existingRaw) as BookingInquiry[]) : [];
        localStorage.setItem(INQUIRIES_STORAGE_KEY, JSON.stringify([record, ...existing]));
      } catch {
        // ignore storage failures
      }
      showNotice('Project brief saved.');
    },
    [showNotice]
  );

  const featuredFilm = films[0];

  return (
    <div className="min-h-screen bg-[#070709] text-[#F4F2EE]">
      <Header onOpenBooking={() => setBookingOpen(true)} />

      <main>
        <HeroScreening
          featuredFilm={featuredFilm}
          totalFilms={films.length}
          onWatchWithSound={handleOpenFilm}
        />

        <SelectedWorks
          films={films}
          onOpenFilm={handleOpenFilm}
          onOpenAddFilm={handleOpenAddFilm}
          onDeleteFilm={handleDeleteFilm}
          onExportArchive={handleExportArchive}
        />

        <SequenceBreakdown
          film={featuredFilm}
          frames={INTRO_STORYBOARD_FRAMES}
          onJumpToFrame={handleOpenFilm}
        />

        <ProcessSection />
      </main>

      <Footer
        onOpenBooking={() => setBookingOpen(true)}
        onOpenAddFilm={() => handleOpenAddFilm('Short Film')}
      />

      <Suspense fallback={null}>
        {activeScreening && (
          <ScreeningModal
            film={activeScreening.film}
            initialTime={activeScreening.startTime}
            onClose={() => setActiveScreening(null)}
            onDeleteFilm={handleDeleteFilm}
          />
        )}

        {addDrawerOpen && (
          <AddFilmDrawer
            isOpen={addDrawerOpen}
            defaultCategory={addDefaultCategory}
            onClose={() => setAddDrawerOpen(false)}
            onFilmAdded={handleFilmAdded}
          />
        )}

        {bookingOpen && (
          <BookingModal
            isOpen={bookingOpen}
            onClose={() => setBookingOpen(false)}
            onInquirySubmitted={handleInquirySubmitted}
          />
        )}
      </Suspense>

      {/* Quiet transient feedback toast */}
      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-md border border-[#F5A524]/40 bg-[#12121A] px-4 py-2.5 text-xs font-medium text-[#F4F2EE] shadow-lg whitespace-nowrap"
        >
          {notice}
        </div>
      )}
    </div>
  );
}
