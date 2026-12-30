import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatIndexLabel,
  formatTimecode,
  parseDurationToSeconds,
  filterFilmsByCategory,
  countFilmsByCategory,
  resolveVideoSource,
  validateNewFilmInput,
  buildFilmFromInput,
  validateBookingInput,
  serializeArchiveExport,
} from './portfolioLogic';
import { INITIAL_FILMS } from '../data/films';

test('formatIndexLabel pads single digits cleanly', () => {
  assert.equal(formatIndexLabel(1), '01');
  assert.equal(formatIndexLabel(9), '09');
  assert.equal(formatIndexLabel(12), '12');
});

test('formatTimecode and parseDurationToSeconds round-trip accurately', () => {
  assert.equal(formatTimecode(0), '00:00');
  assert.equal(formatTimecode(16.4), '00:16');
  assert.equal(formatTimecode(125), '02:05');
  assert.equal(formatTimecode(-5), '00:00');
  assert.equal(parseDurationToSeconds('01:24'), 84);
  assert.equal(parseDurationToSeconds('01:02:03'), 3723);
  assert.equal(parseDurationToSeconds('bad'), 0);
});

test('resolveVideoSource handles static, YouTube, Vimeo, direct MP4, and rejects unsafe schemes', () => {
  assert.deepEqual(resolveVideoSource('/assets/aistudio/Intro_video_3f212d0a.mp4'), {
    sourceType: 'local-static',
    playableUrl: '/assets/aistudio/Intro_video_3f212d0a.mp4',
  });
  assert.deepEqual(resolveVideoSource('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), {
    sourceType: 'youtube',
    playableUrl: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0&autoplay=1',
  });
  assert.deepEqual(resolveVideoSource('https://youtu.be/abc123XYZ'), {
    sourceType: 'youtube',
    playableUrl: 'https://www.youtube-nocookie.com/embed/abc123XYZ?rel=0&autoplay=1',
  });
  assert.deepEqual(resolveVideoSource('https://vimeo.com/76979871'), {
    sourceType: 'vimeo',
    playableUrl: 'https://player.vimeo.com/video/76979871?autoplay=1&title=0&byline=0&portrait=0',
  });
  assert.equal(resolveVideoSource('javascript:alert(1)'), null);
  assert.equal(resolveVideoSource(''), null);
});

test('filterFilmsByCategory and countFilmsByCategory return accurate subsets', () => {
  const counts = countFilmsByCategory(INITIAL_FILMS);
  assert.equal(counts.All, 8);
  assert.equal(counts.Showreel, 1);
  assert.equal(counts['Short Film'], 2);
  assert.equal(counts.Commercial, 4);
  assert.equal(counts.Experimental, 1);
  assert.equal(filterFilmsByCategory(INITIAL_FILMS, 'All').length, 8);
  assert.equal(filterFilmsByCategory(INITIAL_FILMS, 'Short Film').length, 2);
  assert.equal(filterFilmsByCategory(INITIAL_FILMS, 'Commercial').length, 4);
});

test('validateNewFilmInput flags missing title, bad duration, and invalid URL', () => {
  const bad = validateNewFilmInput({
    title: '',
    subtitle: '',
    category: 'Short Film',
    year: '2026',
    durationLabel: '999',
    aspectRatio: '16:9',
    tools: 'Kling',
    client: '',
    videoUrl: 'not-a-url',
    posterUrl: '',
    synopsis: '',
    directionNote: '',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.title);
  assert.ok(bad.errors.durationLabel);
  assert.ok(bad.errors.videoUrl);

  const okLocal = validateNewFilmInput({
    title: 'Orbital Teaser',
    subtitle: 'Sci-fi teaser cut',
    category: 'Commercial',
    year: '2026',
    durationLabel: '00:45',
    aspectRatio: '2.39:1',
    tools: 'Runway / Kling',
    client: 'Studio North',
    videoUrl: '',
    posterUrl: '',
    synopsis: 'A dark sci-fi spec teaser.',
    directionNote: 'High contrast silhouette.',
    hasLocalFile: true,
  });
  assert.equal(okLocal.valid, true);
});

test('buildFilmFromInput and serializeArchiveExport keep clean metadata', () => {
  const film = buildFilmFromInput(
    {
      title: 'Night Drift',
      subtitle: 'Mood piece',
      category: 'Experimental',
      year: '2026',
      durationLabel: '00:32',
      aspectRatio: '16:9',
      tools: 'Kling 4.5',
      client: 'AREM Lab',
      videoUrl: 'https://vimeo.com/76979871',
      posterUrl: '',
      synopsis: 'Nocturnal motion study.',
      directionNote: 'Slow push-in.',
    },
    {
      id: 'film-2',
      resolvedVideoUrl: 'https://player.vimeo.com/video/76979871?autoplay=1&title=0&byline=0&portrait=0',
      sourceType: 'vimeo',
    }
  );
  assert.equal(film.durationSeconds, 32);
  assert.equal(film.isBuiltIn, false);
  const exported = JSON.parse(serializeArchiveExport([film]));
  assert.equal(exported[0].title, 'Night Drift');
});

test('validateBookingInput checks required name, email, and brief length', () => {
  const invalid = validateBookingInput({
    name: '',
    email: 'nope',
    company: '',
    projectType: 'Commercial Spot',
    timeline: 'Next 30 days',
    message: 'hi',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.message);

  const valid = validateBookingInput({
    name: 'Maya Chen',
    email: 'maya@example.com',
    company: 'Prism Films',
    projectType: 'Brand Launch Film',
    timeline: 'Q1 2027',
    message: 'Looking for a 45-second stylized AI animation teaser for our spring launch.',
  });
  assert.equal(valid.valid, true);
});
