export type FilmCategory = 'Showreel' | 'Short Film' | 'Commercial' | 'Experimental';

export type FilmSourceType = 'local-static' | 'local-indexeddb' | 'direct-url' | 'youtube' | 'vimeo';

export type ViewMode = 'grid' | 'index';

export interface StoryboardFrame {
  id: string;
  indexLabel: string;
  title: string;
  timecode: string;
  timestampSeconds: number;
  imageUrl: string;
  note: string;
  shotType: string;
}

export interface PaletteSwatch {
  name: string;
  hex: string;
  role: string;
}

export interface Film {
  id: string;
  title: string;
  subtitle: string;
  category: FilmCategory;
  year: number;
  durationSeconds: number;
  durationLabel: string;
  aspectRatio: string;
  fps: string;
  tools: string;
  client: string;
  posterUrl: string;
  videoUrl: string;
  sourceType: FilmSourceType;
  synopsis: string;
  directionNote: string;
  featured: boolean;
  isBuiltIn?: boolean;
  chapters?: StoryboardFrame[];
  createdAt: number;
}

export interface NewFilmInput {
  title: string;
  subtitle: string;
  category: FilmCategory;
  year: string;
  durationLabel: string;
  aspectRatio: string;
  tools: string;
  client: string;
  videoUrl: string;
  posterUrl: string;
  synopsis: string;
  directionNote: string;
  hasLocalFile?: boolean;
}

export interface BookingInquiry {
  id: string;
  name: string;
  email: string;
  company: string;
  projectType: string;
  timeline: string;
  message: string;
  submittedAt: string;
}
