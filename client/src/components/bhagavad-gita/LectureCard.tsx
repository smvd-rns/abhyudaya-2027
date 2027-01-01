import { useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  Globe,
  Headphones,
  MapPin,
  Volume2,
  X,
} from 'lucide-react';
import type { VerifiedLectureResource } from '../../data/gitaTypes';
import { formatLectureDate } from '../../data/gitaResources';

interface LectureCardProps {
  lecture: VerifiedLectureResource;
  compact?: boolean;
}

export function LectureCard({ lecture, compact = false }: LectureCardProps) {
  const [audioOpen, setAudioOpen] = useState(false);
  const formattedDate = formatLectureDate(lecture.date);

  return (
    <div
      className={`rounded-2xl bg-white border border-slate-200/90 shadow-sm ${
        compact ? 'p-3.5 space-y-2.5' : 'p-4 sm:p-5 space-y-3'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            {lecture.verseRef && (
              <span className="px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-[10px] font-extrabold text-amber-900">
                {lecture.verseRef}
              </span>
            )}
            {lecture.language && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-bold text-slate-600">
                <Globe className="w-2.5 h-2.5" />
                {lecture.language}
              </span>
            )}
          </div>

          <h4 className="text-xs sm:text-sm font-extrabold text-navy-900 leading-snug">
            {lecture.title}
          </h4>

          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11px] text-slate-500 font-medium">
            {formattedDate && (
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3 h-3 text-slate-400" />
                {formattedDate}
              </span>
            )}
            {lecture.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3 text-slate-400" />
                {lecture.location}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {lecture.audioUrl && (
            <button
              type="button"
              onClick={() => setAudioOpen((v) => !v)}
              className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-extrabold border inline-flex items-center gap-1.5 transition ${
                audioOpen
                  ? 'bg-amber-50 border-saffron-400 text-saffron-600'
                  : 'bg-cream-50 border-slate-200 text-navy-900 hover:border-saffron-400'
              }`}
            >
              {audioOpen ? (
                <>
                  <X className="w-3.5 h-3.5" />
                  <span>Close Audio</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-saffron-600" />
                  <span>Play Audio</span>
                </>
              )}
            </button>
          )}

          <a
            href={lecture.transcriptUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition"
          >
            <Headphones className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>Listen / Read Transcript</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          </a>
        </div>
      </div>

      {/* Inline Official Vedabase Audio Stream Player (Only when verified audioUrl exists) */}
      {audioOpen && lecture.audioUrl && (
        <div className="pt-2 border-t border-slate-100 space-y-1.5">
          <audio
            controls
            preload="metadata"
            src={lecture.audioUrl}
            className="w-full h-9"
          >
            Your browser does not support embedded audio.{' '}
            <a href={lecture.audioUrl} target="_blank" rel="noopener noreferrer">
              Open official Vedabase audio
            </a>
          </audio>
          <div className="flex items-center justify-between text-[10px] text-slate-400">
            <span>Official recording streamed from Vedabase</span>
            <a
              href={lecture.audioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-royal-600 hover:underline inline-flex items-center gap-0.5"
            >
              Direct Audio Link <ArrowUpRight className="w-2.5 h-2.5" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
