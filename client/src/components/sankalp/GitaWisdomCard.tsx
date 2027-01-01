import { BookOpen } from 'lucide-react';
import { SanskritVerse } from './SanskritVerse';
import { VerseTranslation } from './VerseTranslation';

interface GitaWisdomCardProps {
  eyebrow?: string;
  reference: string;
  sanskritText: string;
  transliteration: string;
  translation: string;
  verseExplanation?: string;
  connectionLabel?: string;
  connectionText?: string;
}

export function GitaWisdomCard({
  eyebrow = 'Bhagavad Gita Wisdom',
  reference,
  sanskritText,
  transliteration,
  translation,
  verseExplanation,
  connectionLabel,
  connectionText,
}: GitaWisdomCardProps) {
  return (
    <div className="rounded-3xl bg-parchment border border-amber-200/80 shadow-xl overflow-hidden">
      {/* Thin gold-to-blue book spine accent */}
      <div className="h-1.5 w-full bg-abhyudaya-ribbon" />

      <div className="p-6 sm:p-10 space-y-6">
        <div className="flex items-center justify-center gap-2 text-xs font-extrabold uppercase tracking-widest text-saffron-600">
          <BookOpen className="w-4 h-4" />
          <span>{eyebrow}</span>
        </div>

        <SanskritVerse sanskritText={sanskritText} transliteration={transliteration} />

        <div className="border-t border-amber-200/70 pt-6">
          <VerseTranslation
            reference={reference}
            translation={translation}
            explanation={verseExplanation}
            connectionLabel={connectionLabel}
            connectionText={connectionText}
          />
        </div>
      </div>
    </div>
  );
}
