// macOS-style app icons for the feed selector: a rounded square with a
// gradient, a soft top light and a simple glyph in the app's colours. Drawn
// here; these are not the apps' own icons.
import type { App } from './apps';

const SQUIRCLE = 'M50 0C88 0 100 12 100 50S88 100 50 100 0 88 0 50 12 0 50 0Z';

function Tile({ id, from, to, children }: { id: string; from: string; to: string; children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden width="100%" height="100%">
      <defs>
        <linearGradient id={`md-icon-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
        <linearGradient id={`md-icon-${id}-gloss`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={SQUIRCLE} fill={`url(#md-icon-${id})`} />
      <path d={SQUIRCLE} fill={`url(#md-icon-${id}-gloss)`} />
      <path d={SQUIRCLE} fill="none" stroke="#fff" strokeOpacity="0.14" strokeWidth="1.5" />
      {children}
    </svg>
  );
}

export function AppIcon({ id }: { id: App['id'] }) {
  switch (id) {
    case 'x':
      return (
        <Tile id={id} from="#2b2b2b" to="#000000">
          <path d="M30 28h11l29 44H59Z" fill="#fff" />
          <path d="M68 28 32 72" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
        </Tile>
      );
    case 'reddit':
      return (
        <Tile id={id} from="#ff6a33" to="#e03d00">
          <ellipse cx="50" cy="58" rx="25" ry="17" fill="#fff" />
          <circle cx="41" cy="56" r="3.6" fill="#e03d00" />
          <circle cx="59" cy="56" r="3.6" fill="#e03d00" />
          <path d="M42 64q8 5 16 0" stroke="#e03d00" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <circle cx="66" cy="28" r="5" fill="#fff" />
          <path d="M50 41l4-13 12 1" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
        </Tile>
      );
    case 'instagram':
      return (
        <Tile id={id} from="#c837ab" to="#ff7a2e">
          <rect x="24" y="24" width="52" height="52" rx="16" fill="none" stroke="#fff" strokeWidth="6" />
          <circle cx="50" cy="50" r="12" fill="none" stroke="#fff" strokeWidth="6" />
          <circle cx="66" cy="34" r="3.6" fill="#fff" />
        </Tile>
      );
    case 'bluesky':
      return (
        <Tile id={id} from="#3d9bff" to="#0a6cf0">
          <path
            d="M50 47C44 36 31 27 25 30c-6 3 0 21 6 24 5 2 11 1 15-1-8 3-14 8-9 14 5 5 11-3 13-10 2 7 8 15 13 10 5-6-1-11-9-14 4 2 10 3 15 1 6-3 12-21 6-24-6-3-19 6-25 17Z"
            fill="#fff"
          />
        </Tile>
      );
  }
}
