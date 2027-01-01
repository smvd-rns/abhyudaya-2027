interface SanskritVerseProps {
  sanskritText: string;
  transliteration: string;
  dark?: boolean;
}

export function SanskritVerse({
  sanskritText,
  transliteration,
  dark = false,
}: SanskritVerseProps) {
  return (
    <div className="space-y-3 text-center">
      {/* Subtle lotus-inspired ornamental divider */}
      <div className="flex items-center justify-center gap-3 opacity-80">
        <span
          className={`h-px w-10 ${dark ? 'bg-amber-300/40' : 'bg-amber-400/60'}`}
        />
        <span className="text-saffron-500 text-xs font-bold tracking-[0.25em] uppercase">
          ॐ
        </span>
        <span
          className={`h-px w-10 ${dark ? 'bg-amber-300/40' : 'bg-amber-400/60'}`}
        />
      </div>

      <p
        className={`font-devanagari text-xl sm:text-3xl font-bold leading-[1.85] sm:leading-[1.9] tracking-wide whitespace-pre-line ${
          dark ? 'text-amber-100' : 'text-navy-900'
        }`}
      >
        {sanskritText}
      </p>

      <p
        className={`text-xs sm:text-sm italic leading-relaxed whitespace-pre-line ${
          dark ? 'text-slate-300' : 'text-slate-600'
        }`}
      >
        {transliteration}
      </p>
    </div>
  );
}
