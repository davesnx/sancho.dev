// One stroke icon set for the mock feeds: 24 px grid, 1.8 px stroke.
import type { SVGProps } from 'react';

const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const;

type P = SVGProps<SVGSVGElement>;

export const Reply = (p: P) => (
  <svg {...base} {...p}>
    <path d="M4 12a8 7 0 0 1 8-7h0a8 7 0 0 1 0 14H9l-4 3v-4.5A7 7 0 0 1 4 12Z" />
  </svg>
);
export const Repost = (p: P) => (
  <svg {...base} {...p}>
    <path d="M7 4 4 7l3 3" />
    <path d="M4 7h11a4 4 0 0 1 4 4v1" />
    <path d="m17 20 3-3-3-3" />
    <path d="M20 17H9a4 4 0 0 1-4-4v-1" />
  </svg>
);
export const Heart = (p: P) => (
  <svg {...base} {...p}>
    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
  </svg>
);
export const Views = (p: P) => (
  <svg {...base} {...p}>
    <path d="M5 20V11M10 20V5M15 20v-7M20 20V9" />
  </svg>
);
export const Share = (p: P) => (
  <svg {...base} {...p}>
    <path d="M12 15V4M8 8l4-4 4 4" />
    <path d="M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
  </svg>
);
export const Send = (p: P) => (
  <svg {...base} {...p}>
    <path d="M21 3 10 14M21 3l-7 18-4-7-7-4 18-7Z" />
  </svg>
);
export const Bookmark = (p: P) => (
  <svg {...base} {...p}>
    <path d="M6 3h12v18l-6-4.5L6 21V3Z" />
  </svg>
);
export const Up = (p: P) => (
  <svg {...base} {...p}>
    <path d="M12 4 5 12h4v8h6v-8h4l-7-8Z" />
  </svg>
);
export const Down = (p: P) => (
  <svg {...base} {...p}>
    <path d="M12 20 5 12h4V4h6v8h4l-7 8Z" />
  </svg>
);
export const More = (p: P) => (
  <svg {...base} {...p}>
    <circle cx="5" cy="12" r="0.6" />
    <circle cx="12" cy="12" r="0.6" />
    <circle cx="19" cy="12" r="0.6" />
  </svg>
);
export const Home = (p: P) => (
  <svg {...base} {...p}>
    <path d="M4 11 12 4l8 7v9h-5v-6H9v6H4v-9Z" />
  </svg>
);
export const Search = (p: P) => (
  <svg {...base} {...p}>
    <circle cx="11" cy="11" r="6" />
    <path d="m20 20-4.5-4.5" />
  </svg>
);
export const Bell = (p: P) => (
  <svg {...base} {...p}>
    <path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4l2-2ZM10 20a2 2 0 0 0 4 0" />
  </svg>
);
export const Mail = (p: P) => (
  <svg {...base} {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </svg>
);
export const Plus = (p: P) => (
  <svg {...base} {...p}>
    <rect x="4" y="4" width="16" height="16" rx="4" />
    <path d="M12 8v8M8 12h8" />
  </svg>
);
export const User = (p: P) => (
  <svg {...base} {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </svg>
);
export const Signal = (p: P) => (
  <svg viewBox="0 0 18 12" fill="currentColor" aria-hidden {...p}>
    <rect x="0" y="8" width="3" height="4" rx="1" />
    <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
    <rect x="10" y="3" width="3" height="9" rx="1" />
    <rect x="15" y="0" width="3" height="12" rx="1" />
  </svg>
);
export const Battery = (p: P) => (
  <svg viewBox="0 0 27 12" fill="none" aria-hidden {...p}>
    <rect x="0.5" y="0.5" width="23" height="11" rx="3.5" stroke="currentColor" opacity="0.4" />
    <rect x="2" y="2" width="15" height="8" rx="2" fill="currentColor" />
    <path d="M25 4v4a2 2 0 0 0 0-4Z" fill="currentColor" opacity="0.4" />
  </svg>
);
