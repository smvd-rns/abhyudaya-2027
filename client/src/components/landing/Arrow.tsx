export default function Arrow({ dir, className = 'size-5' }: { dir: 1 | -1; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      style={dir < 0 ? { transform: 'scaleX(-1)' } : undefined}
    >
      <path d="M4.5 12h15M13.5 6l6 6-6 6" />
    </svg>
  );
}
