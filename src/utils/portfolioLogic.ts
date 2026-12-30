import type { BookingInquiry, Film, FilmCategory, FilmSourceType, NewFilmInput } from '../types/portfolio';

export function formatIndexLabel(position: number): string {
  return String(Math.max(1, position)).padStart(2, '0');
}

export function formatTimecode(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function parseDurationToSeconds(durationLabel: string): number {
  const cleaned = durationLabel.trim();
  const parts = cleaned.split(':').map((p) => Number.parseInt(p, 10));
  if (parts.length === 2 && parts.every((n) => Number.isFinite(n) && n >= 0)) {
    return parts[0] * 60 + parts[1];
  }
  if (parts.length === 3 && parts.every((n) => Number.isFinite(n) && n >= 0)) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  return 0;
}

export function filterFilmsByCategory(
  films: Film[],
  category: 'All' | FilmCategory
): Film[] {
  if (category === 'All') return films;
  return films.filter((film) => film.category === category);
}

export function countFilmsByCategory(films: Film[]): Record<'All' | FilmCategory, number> {
  const counts: Record<'All' | FilmCategory, number> = {
    All: films.length,
    Showreel: 0,
    'Short Film': 0,
    Commercial: 0,
    Experimental: 0,
  };
  for (const film of films) {
    counts[film.category] = (counts[film.category] ?? 0) + 1;
  }
  return counts;
}

export interface ResolvedVideoSource {
  sourceType: FilmSourceType;
  playableUrl: string;
}

export function resolveVideoSource(rawUrl: string): ResolvedVideoSource | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('/assets/')) {
    return { sourceType: 'local-static', playableUrl: trimmed };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

  // YouTube watch / short / embed links
  if (host === 'youtube.com' || host === 'm.youtube.com') {
    const id =
      parsed.searchParams.get('v') ??
      parsed.pathname.match(/^\/(?:embed|shorts)\/([a-zA-Z0-9_-]{6,})/)?.[1];
    if (id && /^[a-zA-Z0-9_-]{6,}$/.test(id)) {
      return {
        sourceType: 'youtube',
        playableUrl: `https://www.youtube-nocookie.com/embed/${id}?rel=0&autoplay=1`,
      };
    }
  }

  if (host === 'youtu.be') {
    const id = parsed.pathname.slice(1).split('/')[0];
    if (id && /^[a-zA-Z0-9_-]{6,}$/.test(id)) {
      return {
        sourceType: 'youtube',
        playableUrl: `https://www.youtube-nocookie.com/embed/${id}?rel=0&autoplay=1`,
      };
    }
  }

  // Vimeo links
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const id = parsed.pathname.match(/(?:video\/|^\/)(\d{5,})/)?.[1];
    if (id) {
      return {
        sourceType: 'vimeo',
        playableUrl: `https://player.vimeo.com/video/${id}?autoplay=1&title=0&byline=0&portrait=0`,
      };
    }
  }

  return { sourceType: 'direct-url', playableUrl: parsed.toString() };
}

export interface ValidationResult<T> {
  valid: boolean;
  errors: Partial<Record<keyof T, string>>;
}

export function validateNewFilmInput(input: NewFilmInput): ValidationResult<NewFilmInput> {
  const errors: Partial<Record<keyof NewFilmInput, string>> = {};

  if (!input.title.trim()) {
    errors.title = 'Enter a film title.';
  } else if (input.title.trim().length > 80) {
    errors.title = 'Keep the title under 80 characters.';
  }

  const parsedYear = Number.parseInt(input.year.trim(), 10);
  if (!Number.isFinite(parsedYear) || parsedYear < 2020 || parsedYear > 2035) {
    errors.year = 'Enter a valid year (2020–2035).';
  }

  if (input.durationLabel.trim() && !/^\d{1,2}:\d{2}(:\d{2})?$/.test(input.durationLabel.trim())) {
    errors.durationLabel = 'Use MM:SS format (e.g. 01:24).';
  }

  if (!input.hasLocalFile) {
    const resolved = resolveVideoSource(input.videoUrl);
    if (!resolved) {
      errors.videoUrl = 'Upload a video file or enter a valid MP4, WebM, YouTube, or Vimeo URL.';
    }
  }

  if (input.posterUrl.trim()) {
    const isLocalPath = input.posterUrl.trim().startsWith('/') || input.posterUrl.trim().startsWith('data:image/');
    if (!isLocalPath) {
      try {
        const u = new URL(input.posterUrl.trim());
        if (u.protocol !== 'https:' && u.protocol !== 'http:') {
          errors.posterUrl = 'Poster URL must use http or https.';
        }
      } catch {
        errors.posterUrl = 'Enter a valid poster image URL.';
      }
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildFilmFromInput(
  input: NewFilmInput,
  options: {
    id: string;
    resolvedVideoUrl: string;
    sourceType: FilmSourceType;
    generatedPosterUrl?: string;
    durationSeconds?: number;
  }
): Film {
  const durationLabel =
    input.durationLabel.trim() || formatTimecode(options.durationSeconds ?? 0);
  const durationSeconds =
    options.durationSeconds && options.durationSeconds > 0
      ? Math.round(options.durationSeconds)
      : parseDurationToSeconds(durationLabel);

  return {
    id: options.id,
    title: input.title.trim(),
    subtitle: input.subtitle.trim() || `${input.category} directed by AREM`,
    category: input.category,
    year: Number.parseInt(input.year.trim(), 10) || 2026,
    durationSeconds,
    durationLabel,
    aspectRatio: input.aspectRatio.trim() || '16:9',
    fps: '24 fps',
    tools: input.tools.trim() || 'AI Video Pipeline',
    client: input.client.trim() || 'AREM Original',
    posterUrl: options.generatedPosterUrl || input.posterUrl.trim() || '/assets/frames/frame_05_nebula.jpg',
    videoUrl: options.resolvedVideoUrl,
    sourceType: options.sourceType,
    synopsis:
      input.synopsis.trim() || 'New visual work added to the AREM screening archive.',
    directionNote:
      input.directionNote.trim() || 'Directed and edited as part of the expanding AREM portfolio.',
    featured: false,
    isBuiltIn: false,
    createdAt: Date.now(),
  };
}

export interface BookingInput {
  name: string;
  email: string;
  company: string;
  projectType: string;
  timeline: string;
  message: string;
}

export function validateBookingInput(input: BookingInput): ValidationResult<BookingInput> {
  const errors: Partial<Record<keyof BookingInput, string>> = {};

  if (!input.name.trim()) {
    errors.name = 'Enter your name.';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(input.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  if (!input.message.trim() || input.message.trim().length < 12) {
    errors.message = 'Share a short project brief (at least 12 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildInquiryRecord(input: BookingInput, id: string): BookingInquiry {
  return {
    id,
    name: input.name.trim(),
    email: input.email.trim(),
    company: input.company.trim() || 'Independent',
    projectType: input.projectType,
    timeline: input.timeline,
    message: input.message.trim(),
    submittedAt: new Date().toISOString(),
  };
}

export function serializeArchiveExport(films: Film[]): string {
  const exportable = films.map((film) => ({
    id: film.id,
    title: film.title,
    subtitle: film.subtitle,
    category: film.category,
    year: film.year,
    durationLabel: film.durationLabel,
    aspectRatio: film.aspectRatio,
    tools: film.tools,
    client: film.client,
    sourceType: film.sourceType,
    videoUrl: film.sourceType === 'local-indexeddb' ? `[uploaded-local-video:${film.id}]` : film.videoUrl,
    synopsis: film.synopsis,
    directionNote: film.directionNote,
  }));
  return JSON.stringify(exportable, null, 2);
}
