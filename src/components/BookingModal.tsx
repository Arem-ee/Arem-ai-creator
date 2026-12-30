import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import type { BookingInquiry } from '../types/portfolio';
import {
  buildInquiryRecord,
  validateBookingInput,
  type BookingInput,
} from '../utils/portfolioLogic';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInquirySubmitted: (record: BookingInquiry) => void;
}

const INITIAL_INPUT: BookingInput = {
  name: '',
  email: '',
  company: '',
  projectType: 'Brand Intro / Launch Reel',
  timeline: 'Within 30 days',
  message: '',
};

export function BookingModal({
  isOpen,
  onClose,
  onInquirySubmitted,
}: BookingModalProps) {
  const [form, setForm] = useState<BookingInput>(INITIAL_INPUT);
  const [errors, setErrors] = useState<Partial<Record<keyof BookingInput, string>>>({});
  const [submittedRecord, setSubmittedRecord] = useState<BookingInquiry | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const updateField = <K extends keyof BookingInput>(key: K, value: BookingInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const result = validateBookingInput(form);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    const record = buildInquiryRecord(form, `inq-${Date.now()}`);
    onInquirySubmitted(record);
    setSubmittedRecord(record);
    setForm(INITIAL_INPUT);
    setErrors({});
  };

  const handleClose = () => {
    setSubmittedRecord(null);
    setErrors({});
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Book a project with AREM"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050507]/80 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-lg rounded-xl border border-[#23232C] bg-[#0B0B10] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#23232C] px-6 py-5">
          <div>
            <p className="text-xs text-[#A6A4B0]">Project Inquiry</p>
            <h2 className="font-display text-xl font-bold text-[#F4F2EE]">
              Book a Project
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close booking dialog"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#23232C] text-[#F4F2EE] hover:border-[#F5A524] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submittedRecord ? (
          <div className="px-6 py-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F5A524] text-[#070709]">
              <Check className="h-6 w-6" />
            </div>
            <h3 className="mt-5 font-display text-2xl font-bold text-[#F4F2EE]">
              Brief Saved
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#A6A4B0]">
              Thank you, {submittedRecord.name}. Your{' '}
              <span className="text-[#F4F2EE]">{submittedRecord.projectType}</span> brief for{' '}
              <span className="text-[#F4F2EE]">{submittedRecord.company}</span> has been recorded locally for this preview.
            </p>
            <p className="mt-4 font-mono text-xs text-[#8E8B99] tabular-nums">
              Ref: {submittedRecord.id}
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-8 inline-flex items-center justify-center rounded-md bg-[#F4F2EE] px-6 py-2.5 text-xs font-semibold text-[#070709] hover:bg-[#F5A524] cursor-pointer"
            >
              Return to Screening Room
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 px-6 py-6" noValidate>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="booking-name" className="block text-xs font-medium text-[#D8D6DF]">
                  Name *
                </label>
                <input
                  id="booking-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder="Your name"
                  className="mt-1.5 w-full rounded-md border border-[#2A2A35] bg-[#101015] px-3.5 py-2.5 text-sm text-[#F4F2EE] placeholder:text-[#666473] focus:border-[#F5A524] focus:outline-none"
                />
                {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="booking-email" className="block text-xs font-medium text-[#D8D6DF]">
                  Email *
                </label>
                <input
                  id="booking-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="you@studio.com"
                  className="mt-1.5 w-full rounded-md border border-[#2A2A35] bg-[#101015] px-3.5 py-2.5 text-sm text-[#F4F2EE] placeholder:text-[#666473] focus:border-[#F5A524] focus:outline-none"
                />
                {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="booking-company" className="block text-xs font-medium text-[#D8D6DF]">
                  Brand / Studio
                </label>
                <input
                  id="booking-company"
                  type="text"
                  value={form.company}
                  onChange={(e) => updateField('company', e.target.value)}
                  placeholder="Optional"
                  className="mt-1.5 w-full rounded-md border border-[#2A2A35] bg-[#101015] px-3.5 py-2.5 text-sm text-[#F4F2EE] placeholder:text-[#666473] focus:border-[#F5A524] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="booking-timeline" className="block text-xs font-medium text-[#D8D6DF]">
                  Target Timeline
                </label>
                <select
                  id="booking-timeline"
                  value={form.timeline}
                  onChange={(e) => updateField('timeline', e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#2A2A35] bg-[#101015] px-3 py-2.5 text-sm text-[#F4F2EE] focus:border-[#F5A524] focus:outline-none"
                >
                  <option value="Within 2 weeks">Within 2 weeks</option>
                  <option value="Within 30 days">Within 30 days</option>
                  <option value="Next quarter">Next quarter</option>
                  <option value="Exploratory">Exploratory</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="booking-type" className="block text-xs font-medium text-[#D8D6DF]">
                Project Format
              </label>
              <select
                id="booking-type"
                value={form.projectType}
                onChange={(e) => updateField('projectType', e.target.value)}
                className="mt-1.5 w-full rounded-md border border-[#2A2A35] bg-[#101015] px-3 py-2.5 text-sm text-[#F4F2EE] focus:border-[#F5A524] focus:outline-none"
              >
                <option value="Brand Intro / Launch Reel">Brand Intro / Launch Reel</option>
                <option value="Animated Short Film">Animated Short Film</option>
                <option value="Commercial Campaign">Commercial Campaign</option>
                <option value="Music Visualizer">Music Visualizer</option>
              </select>
            </div>

            <div>
              <label htmlFor="booking-message" className="block text-xs font-medium text-[#D8D6DF]">
                Creative Brief *
              </label>
              <textarea
                id="booking-message"
                rows={4}
                value={form.message}
                onChange={(e) => updateField('message', e.target.value)}
                placeholder="Tell AREM about the visual mood, approximate runtime, and deliverables you need."
                className="mt-1.5 w-full rounded-md border border-[#2A2A35] bg-[#101015] px-3.5 py-2.5 text-sm text-[#F4F2EE] placeholder:text-[#666473] focus:border-[#F5A524] focus:outline-none"
              />
              {errors.message && <p className="mt-1 text-xs text-red-400">{errors.message}</p>}
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-[#23232C] pt-4">
              <button
                type="button"
                onClick={handleClose}
                className="rounded-md border border-[#2A2A35] px-4 py-2.5 text-xs font-medium text-[#D8D6DF] hover:text-[#F4F2EE] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md bg-[#F5A524] px-5 py-2.5 text-xs font-semibold text-[#070709] hover:bg-[#FFB845] cursor-pointer"
              >
                Send Brief
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
