/** Small hand-drawn game currency icons (inline SVG, no image downloads). */

export function CoinIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="13" r="9" fill="#c99236" />
      <circle cx="12" cy="11.5" r="9" fill="#e8b65c" />
      <circle cx="12" cy="11.5" r="6.3" fill="#f5cf7f" stroke="#c99236" strokeWidth="1.2" />
      <path d="M12 7.6v7.8M9.8 9.4h3.4a1.4 1.4 0 0 1 0 2.8h-2.4a1.4 1.4 0 0 0 0 2.8h3.4" stroke="#a87726" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function GemIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M6 4h12l4 5-10 12L2 9z" fill="#6fc7a1" />
      <path d="M6 4h12l4 5H2z" fill="#9fe6c5" />
      <path d="M8.5 9 12 21l3.5-12zM2 9h20" stroke="#3fae80" strokeWidth="1" fill="none" />
      <path d="M8.5 9 12 4l3.5 5" fill="#c6f3dd" />
    </svg>
  );
}

export function XpIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="m12 2 2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2l-6.1 3.4 1.4-6.8L2.2 9.1l6.9-.8z" fill="#8f7ee6" stroke="#6a58c9" strokeWidth="1" strokeLinejoin="round" />
    </svg>
  );
}

export function BrandMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect x="2" y="2" width="36" height="36" rx="11" fill="#152b35" />
      <path d="M10 27 20 11l10 16z" fill="#70d6a9" />
      <path d="M15 27 20 19l5 8z" fill="#e8b65c" />
      <rect x="9" y="27" width="22" height="3" rx="1.5" fill="#f2f0e8" />
    </svg>
  );
}
