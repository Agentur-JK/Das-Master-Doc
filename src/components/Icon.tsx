import type { ReactNode } from 'react';

/** Eigene, schlichte Linien-Icons (keine fremden Assets). Immer dekorativ: aria-hidden. */
const paths: Record<string, ReactNode> = {
  lesen: (
    <>
      <path d="M4 5.5C6.5 4.5 9 4.5 12 6c3-1.5 5.5-1.5 8-.5V19c-2.5-1-5-1-8 .5-3-1.5-5.5-1.5-8-.5z" />
      <path d="M12 6v13.5" />
    </>
  ),
  video: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M10 9.5v5l4.5-2.5z" />
    </>
  ),
  entdecken: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M15.5 8.5l-2 5-5 2 2-5z" />
    </>
  ),
  ausprobieren: (
    <>
      <rect x="6" y="3.5" width="12" height="16" rx="2" transform="rotate(8 12 12)" />
      <rect x="4" y="4.5" width="12" height="16" rx="2" />
      <path d="M7.5 10h5M7.5 13.5h3.5" />
    </>
  ),
  vertiefung: (
    <>
      <path d="M12 3.5l8.5 4.5-8.5 4.5L3.5 8z" />
      <path d="M3.5 12l8.5 4.5 8.5-4.5M3.5 16l8.5 4.5 8.5-4.5" />
    </>
  ),
  reflexion: (
    <>
      <path d="M6 16.5C3.5 16 2.5 14 3 12c.4-1.6 1.8-2.6 3.3-2.6C6.8 6.8 9 5 11.6 5.3c1.9.2 3.4 1.4 4 3.1 2.6-.2 4.6 1.6 4.6 4 0 2.3-1.8 4.1-4.2 4.1z" />
      <circle cx="6" cy="19.5" r="1.2" />
      <circle cx="3.5" cy="21.5" r=".7" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  cross: <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />,
  link: (
    <>
      <path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1" />
      <path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1" />
    </>
  ),
  cursor: <path d="M9 4h6M9 20h6M12 4v16" />,
  arrowLeft: <path d="M14.5 6l-6 6 6 6" />,
  arrowRight: <path d="M9.5 6l6 6-6 6" />,
  arrowUp: <path d="M6 14.5l6-6 6 6" />,
  chevronDown: <path d="M6 9.5l6 6 6-6" />,
  flip: (
    <>
      <path d="M4 12a8 8 0 0113.7-5.6L20 8.5" />
      <path d="M20 4v4.5h-4.5" />
      <path d="M20 12a8 8 0 01-13.7 5.6L4 15.5" />
      <path d="M4 20v-4.5h4.5" />
    </>
  ),
  repeat: (
    <>
      <path d="M19.5 12A7.5 7.5 0 115.6 8" />
      <path d="M4 4v4.5h4.5" />
    </>
  ),
  copy: (
    <>
      <rect x="8" y="8" width="11.5" height="12" rx="2" />
      <path d="M15.5 8V5.5a1.5 1.5 0 00-1.5-1.5H6A1.5 1.5 0 004.5 5.5v9A1.5 1.5 0 006 16h2" />
    </>
  ),
  download: (
    <>
      <path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5" />
      <path d="M4.5 19.5h15" />
    </>
  ),
  trash: (
    <>
      <path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 12.5h9l1-12.5" />
    </>
  ),
  image: (
    <>
      <rect x="3.5" y="5" width="17" height="14" rx="2" />
      <circle cx="9" cy="10" r="1.6" />
      <path d="M4 17.5l5-4.5 3.5 3 3-2.5 4.5 4" />
    </>
  ),
  list: <path d="M9 7h11M9 12h11M9 17h11M4.5 7h.01M4.5 12h.01M4.5 17h.01" />,
  grid: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="M4 9.5h16M9.5 9.5V20" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
      <path d="M8.5 10.5V8a3.5 3.5 0 017 0v2.5" />
    </>
  ),
};

export type IconName = keyof typeof paths;

export function Icon({ name, className }: { name: string; className?: string }) {
  return (
    <svg
      className={`icon${className ? ` ${className}` : ''}`}
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths[name] ?? null}
    </svg>
  );
}
