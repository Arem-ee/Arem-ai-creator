import { useEffect, useState } from 'react';
import { Upload, Link as LinkIcon, X } from 'lucide-react';
import type { Film, FilmCategory, NewFilmInput } from '../types/portfolio';
import {
  buildFilmFromInput,
  formatTimecode,
  resolveVideoSource,
  validateNewFilmInput,
} from '../utils/portfolioLogic';
import { extractPosterFromVideoFile, saveVideoBlob } from '../utils/mediaStore';

interface AddFilmDrawerProps {
  isOpen: boolean;
  defaultCategory?: FilmCategory;
  onClose: () => void;
  onFilmAdded: (film: Film) => void;
}

const CATEGORIES: FilmCategory[] = ['Showreel', 'Short Film', 'Commercial', 'Experimental'];

export function AddFilmDrawer({
  isOpen,
  defaultCategory = 'Short Film',
  onClose,
  onFilmAdded,
}: AddFilmDrawerProps) {
  const [sourceMode, setSourceMode] = useState<'url' | 'file'>('url');
  const [localFile, setLocalFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof NewFilmInput, string>>>({});
  const [form, setForm] = useState<NewFilmInput>({
    title: '',
    subtitle: '',
    category: defaultCategory,
    year: '2026',
    durationLabel: '',
    aspectRatio: '16:9',
    tools: 'Kling 4.5',
    client: 'AREM Original',
    videoUrl: '',
    posterUrl: '',
    synopsis: '',
    directionNote: '',
  });

  useEffect(() => {
    if (!isOpen) return;
    setForm((prev) => ({ ...prev, category: defaultCategory }));
    setErrors({});
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, defaultCategory, onClose]);

  if (!isOpen) return null;

  const updateField = <K extends keyof NewFilmInput>(key: K, value: NewFilmInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleFileChange = (file: File | null) => {
    setLocalFile(file);
    if (errors.videoUrl) {
      setErrors((prev) => ({ ...prev, videoUrl: undefined }));
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const inputToValidate: NewFilmInput = {
      ...form,
      hasLocalFile: sourceMode === 'file' && Boolean(localFile),
    };

    const result = validateNewFilmInput(inputToValidate);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    setIsSaving(true);
    try {
      const id = `film-${Date.now()}`;

      if (sourceMode === 'file' && localFile) {
        let generatedPosterUrl: string | undefined;
        let durationSeconds = 0;

        try {
          const meta = await extractPosterFromVideoFile(localFile);
          generatedPosterUrl = meta.posterDataUrl;
          durationSeconds = meta.durationSeconds;
        } catch {
          // If the browser cannot decode a frame, fall back cleanly to default poster
        }

        await saveVideoBlob(id, localFile);
        const objectUrl = URL.createObjectURL(localFile);
        const film = buildFilmFromInput(
          {
            ...form,
            durationLabel: form.durationLabel.trim() || formatTimecode(durationSeconds),
          },
          {
            id,
            resolvedVideoUrl: objectUrl,
            sourceType: 'local-indexeddb',
            generatedPosterUrl,
            durationSeconds,
          }
        );
        onFilmAdded(film);
      } else {
        const resolved = resolveVideoSource(form.videoUrl);
        if (!resolved) {
          setErrors({ videoUrl: 'Enter a valid video URL (MP4, WebM, YouTube, or Vimeo).' });
          setIsSaving(false);
          return;
        }
        const film = buildFilmFromInput(form, {
          id,
          resolvedVideoUrl: resolved.playableUrl,
          sourceType: resolved.sourceType,
        });
        onFilmAdded(film);
      }

      setForm({
        title: '',
        subtitle: '',
        category: defaultCategory,
        year: '2026',
        durationLabel: '',
        aspectRatio: '16:9',
        tools: 'Kling 4.5',
        client: 'AREM Original',
        videoUrl: '',
        posterUrl: '',
        synopsis: '',
        directionNote: '',
      });
      setLocalFile(null);
      setErrors({});
      onClose();
    } catch {
      setErrors({ videoUrl: 'Could not save this video in browser storage. Try a smaller clip or URL.' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Add new film to portfolio"
      className="fixed inset-0 z-50 flex justify-end bg-[#050507]/75 backdrop-blur-sm"
    >
      <div className="flex h-full w-full max-w-xl flex-col border-l border-[#23232C] bg-[#0B0B10] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#23232C] px-6 py-5">
          <div>
            <p className="text-xs text-[#A6A4B0]">Studio Archive</p>
            <h2 className="font-display text-xl font-bold text-[#F4F2EE]">Add Film</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Add Film drawer"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#23232C] text-[#F4F2EE] hover:border-[#F5A524] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-6 space-y-5" noValidate>
          {/* Source Mode Switcher */}
          <div>
            <p className="mb-2 text-xs font-medium text-[#D8D6DF]">Video Source</p>
            <div className="grid grid-cols-2 gap-1 rounded-lg border border-[#23232C] bg-[#101015] p-1">
              <button
                type="button"
                onClick={() => {
                  setSourceMode('url');
                  setErrors((prev) => ({ ...prev, videoUrl: undefined }));
                }}
                aria-pressed={sourceMode === 'url'}
                className={`inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  sourceMode === 'url'
                    ? 'bg-[#F5A524] text-[#070709]'
                    : 'text-[#A6A4B0] hover:text-[#F4F2EE]'
                }`}
              >
                <LinkIcon className="h-3.5 w-3.5" />
                <span>Video URL</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSourceMode('file');
                  setErrors((prev) => ({ ...prev, videoUrl: undefined }));
                }}
                aria-pressed={sourceMode === 'file'}
                className={`inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  sourceMode === 'file'
                    ? 'bg-[#F5A524] text-[#070709]'
                    : 'text-[#A6A4B0] hover:text-[#F4F2EE]'
                }`}
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Local Video File</span>
              </button>
            </div>
          </div>

          {sourceMode === 'url' ? (
            <div>
              <label htmlFor="film-video-url" className="block text-xs font-medium text-[#D8D6DF]">
                MP4, WebM, YouTube, or Vimeo URL *
              </label>
              <input
                id="film-video-url"
                type="url"
                value={form.videoUrl}
                onChange={(e) => updateField('videoUrl', e.target.value)}
                placeholder="https://vimeo.com/... or https://.../video.mp4"
                className="mt-1.5 w-full rounded-md border border-[#2A2A35] bg-[#101015] px-3.5 py-2.5 text-sm text-[#F4F2EE] placeholder:text-[#666473] focus:border-[#F5A524] focus:outline-none"
              />
              {errors.videoUrl && (
                <p className="mt-1.5 text-xs text-red-400">{errors.videoUrl}</p>
              )}
            </div>
          ) : (
            <div>
              <label htmlFor="film-file-input" className="block text-xs font-medium text-[#D8D6DF]">
                Upload Video File (.mp4, .webm, .mov) *
              </label>
              <label
                htmlFor="film-file-input"
                className="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-[#343442] bg-[#101015] px-4 py-7 text-center transition-colors hover:border-[#F5A524]"
              >
                <Upload className="h-5 w-5 text-[#F5A524]" />
                <span className="mt-2 text-sm font-medium text-[#F4F2EE]">
                  {localFile ? localFile.name : 'Choose a video from your computer'}
                </span>
                <span className="mt-1 text-xs text-[#8E8B99]">
                  Stored locally in your browser. Poster frame is generated automatically.
                </span>
                <input
                  id="film-file-input"
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                  className="sr-only"
                />
              </label>
              {errors.videoUrl && (
                <p className="mt-1.5 text-xs text-red-400">{errors.videoUrl}</p>
              )}
            </div>
          )}

          <div>
            <label htmlFor="film-title" className="block text-xs font-medium text-[#D8D6DF]">
              Film Title *
            </label>
            <input
              id="film-title"
              type="text"
              value={form.title}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder="e.g. Obsidian Transit"
              className="mt-1.5 w-full rounded-md border border-[#2A2A35] bg-[#101015] px-3.5 py-2.5 text-sm text-[#F4F2EE] placeholder:text-[#666473] focus:border-[#F5A524] focus:outline-none"
            />
            {errors.title && <p className="mt-1.5 text-xs text-red-400">{errors.title}</p>}
          </div>

          <div>
            <label htmlFor="film-subtitle" className="block text-xs font-medium text-[#D8D6DF]">
              One-Line Logline
            </label>
            <input
              id="film-subtitle"
              type="text"
              value={form.subtitle}
              onChange={(e) => updateField('subtitle', e.target.value)}
              placeholder="Short tagline shown under the title"
              className="mt-1.5 w-full rounded-md border border-[#2A2A35] bg-[#101015] px-3.5 py-2.5 text-sm text-[#F4F2EE] placeholder:text-[#666473] focus:border-[#F5A524] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="film-category" className="block text-xs font-medium text-[#D8D6DF]">
                Category
              </label>
              <select
                id="film-category"
                value={form.category}
                onChange={(e) => updateField('category', e.target.value as FilmCategory)}
                className="mt-1.5 w-full rounded-md border border-[#2A2A35] bg-[#101015] px-3 py-2.5 text-sm text-[#F4F2EE] focus:border-[#F5A524] focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="film-year" className="block text-xs font-medium text-[#D8D6DF]">
                Year *
              </label>
              <input
                id="film-year"
                type="text"
                inputMode="numeric"
                value={form.year}
                onChange={(e) => updateField('year', e.target.value)}
                className="mt-1.5 w-full rounded-md border border-[#2A2A35] bg-[#101015] px-3.5 py-2.5 font-mono text-sm text-[#F4F2EE] tabular-nums focus:border-[#F5A524] focus:outline-none"
              />
              {errors.year && <p className="mt-1.5 text-xs text-red-400">{errors.year}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="film-duration" className="block text-xs font-medium text-[#D8D6DF]">
                Runtime (MM:SS)
              </label>
              <input
                id="film-duration"
                type="text"
                value={form.durationLabel}
                onChange={(e) => updateField('durationLabel', e.target.value)}
                placeholder="00:45"
                className="mt-1.5 w-full rounded-md border border-[#2A2A35] bg-[#101015] px-3.5 py-2.5 font-mono text-sm text-[#F4F2EE] placeholder:text-[#666473] tabular-nums focus:border-[#F5A524] focus:outline-none"
              />
              {errors.durationLabel && (
                <p className="mt-1.5 text-xs text-red-400">{errors.durationLabel}</p>
              )}
            </div>

            <div>
              <label htmlFor="film-aspect" className="block text-xs font-medium text-[#D8D6DF]">
                Aspect Ratio
              </label>
              <select
                id="film-aspect"
                value={form.aspectRatio}
                onChange={(e) => updateField('aspectRatio', e.target.value)}
                className="mt-1.5 w-full rounded-md border border-[#2A2A35] bg-[#101015] px-3 py-2.5 font-mono text-sm text-[#F4F2EE] focus:border-[#F5A524] focus:outline-none"
              >
                <option value="16:9">16:9</option>
                <option value="2.39:1">2.39:1</option>
                <option value="4:3">4:3</option>
                <option value="9:16">9:16</option>
                <option value="1:1">1:1</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="film-tools" className="block text-xs font-medium text-[#D8D6DF]">
                AI Engine / Tools
              </label>
              <input
                id="film-tools"
                type="text"
                value={form.tools}
                onChange={(e) => updateField('tools', e.target.value)}
                placeholder="Kling 4.5, DaVinci"
                className="mt-1.5 w-full rounded-md border border-[#2A2A35] bg-[#101015] px-3.5 py-2.5 text-sm text-[#F4F2EE] placeholder:text-[#666473] focus:border-[#F5A524] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="film-client" className="block text-xs font-medium text-[#D8D6DF]">
                Client / Release
              </label>
              <input
                id="film-client"
                type="text"
                value={form.client}
                onChange={(e) => updateField('client', e.target.value)}
                placeholder="AREM Original"
                className="mt-1.5 w-full rounded-md border border-[#2A2A35] bg-[#101015] px-3.5 py-2.5 text-sm text-[#F4F2EE] placeholder:text-[#666473] focus:border-[#F5A524] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="film-poster-url" className="block text-xs font-medium text-[#D8D6DF]">
              Poster Image URL (optional)
            </label>
            <input
              id="film-poster-url"
              type="url"
              value={form.posterUrl}
              onChange={(e) => updateField('posterUrl', e.target.value)}
              placeholder="Leave blank to use extracted frame"
              className="mt-1.5 w-full rounded-md border border-[#2A2A35] bg-[#101015] px-3.5 py-2.5 text-sm text-[#F4F2EE] placeholder:text-[#666473] focus:border-[#F5A524] focus:outline-none"
            />
            {errors.posterUrl && (
              <p className="mt-1.5 text-xs text-red-400">{errors.posterUrl}</p>
            )}
          </div>

          <div>
            <label htmlFor="film-synopsis" className="block text-xs font-medium text-[#D8D6DF]">
              Director&apos;s Note / Synopsis
            </label>
            <textarea
              id="film-synopsis"
              rows={3}
              value={form.synopsis}
              onChange={(e) => updateField('synopsis', e.target.value)}
              placeholder="Brief creative intent, lighting, or transition notes."
              className="mt-1.5 w-full rounded-md border border-[#2A2A35] bg-[#101015] px-3.5 py-2.5 text-sm text-[#F4F2EE] placeholder:text-[#666473] focus:border-[#F5A524] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#23232C] pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-[#2A2A35] px-4 py-2.5 text-xs font-medium text-[#D8D6DF] hover:text-[#F4F2EE] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-md bg-[#F5A524] px-5 py-2.5 text-xs font-semibold text-[#070709] transition-colors hover:bg-[#FFB845] disabled:opacity-60 cursor-pointer"
            >
              {isSaving ? 'Saving Film...' : 'Publish to Archive'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
