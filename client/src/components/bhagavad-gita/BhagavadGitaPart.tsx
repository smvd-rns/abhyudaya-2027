import type { GitaChapter, GitaPartMeta, GitaProgressData } from '../../data/gitaTypes';
import { BhagavadGitaChapterCard } from './BhagavadGitaChapterCard';

interface BhagavadGitaPartProps {
  part: GitaPartMeta;
  chapters: GitaChapter[];
  progress: GitaProgressData;
}

export function BhagavadGitaPart({
  part,
  chapters,
  progress,
}: BhagavadGitaPartProps) {
  const completedInPart = chapters.filter((ch) =>
    progress.completedChapters.includes(ch.chapterNumber)
  ).length;

  return (
    <section className="space-y-4">
      <div
        className={`rounded-3xl bg-parchment border ${part.borderClass} p-5 sm:p-6 shadow-sm`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full border text-[11px] font-extrabold uppercase tracking-wider ${part.badgeClass}`}
          >
            {part.label}
          </span>
          <span className="text-xs font-extrabold text-navy-900">
            {completedInPart} / {chapters.length} Chapters Completed
          </span>
        </div>

        <h2 className="text-xl sm:text-2xl font-extrabold text-navy-900 tracking-tight">
          {part.title}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-1 max-w-3xl">
          {part.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {chapters.map((chapter) => (
          <BhagavadGitaChapterCard
            key={chapter.chapterNumber}
            chapter={chapter}
            progress={progress}
            accentGradient={part.accentGradient}
          />
        ))}
      </div>
    </section>
  );
}
