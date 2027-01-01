interface VerseTranslationProps {
  reference: string;
  translation: string;
  explanation?: string;
  connectionLabel?: string;
  connectionText?: string;
}

export function VerseTranslation({
  reference,
  translation,
  explanation,
  connectionLabel = 'Connection to This Sankalp',
  connectionText,
}: VerseTranslationProps) {
  return (
    <div className="space-y-5">
      <div className="text-center space-y-2.5">
        <span className="inline-block px-3.5 py-1 rounded-full bg-amber-100/90 border border-amber-300/70 text-amber-900 text-[11px] font-extrabold uppercase tracking-wider">
          {reference}
        </span>

        <blockquote className="font-editorial text-xl sm:text-2xl font-semibold text-navy-900 leading-relaxed max-w-3xl mx-auto">
          &ldquo;{translation}&rdquo;
        </blockquote>
      </div>

      {(explanation || connectionText) && (
        <div className="grid sm:grid-cols-2 gap-4 pt-2">
          {explanation && (
            <div className="rounded-2xl bg-white/90 border border-amber-200/60 p-5 shadow-sm">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-saffron-600 mb-1.5">
                Understanding the Verse
              </h4>
              <p className="text-sm text-slate-700 leading-relaxed">{explanation}</p>
            </div>
          )}

          {connectionText && (
            <div className="rounded-2xl bg-navy-900 text-white p-5 shadow-sm">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-amber-300 mb-1.5">
                {connectionLabel}
              </h4>
              <p className="text-sm text-slate-200 leading-relaxed">{connectionText}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
