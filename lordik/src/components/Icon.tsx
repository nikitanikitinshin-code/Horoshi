import type { SVGProps } from 'react';
import type { IconName } from '../types';

type P = SVGProps<SVGSVGElement> & { size?: number };

const base = (size: number, p: SVGProps<SVGSVGElement>) => ({
  width: size,
  height: size,
  viewBox: '0 0 32 32',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  ...p,
});

/** Символы категорий — авторские линейные иконки с мягкой заливкой. */
export function CategoryIcon({ name, size = 28, ...p }: P & { name: IconName | 'sparkle' }) {
  const s = base(size, p);
  const soft = { fill: 'currentColor', fillOpacity: 0.18 };
  switch (name) {
    case 'house':
      return (
        <svg {...s}>
          <path d="M4.5 15 16 5.5 27.5 15V26a1 1 0 0 1-1 1h-21a1 1 0 0 1-1-1z" {...soft} />
          <path d="M13 27v-7.5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1V27" />
          <path d="M22.5 9V6h3v6.4" />
        </svg>
      );
    case 'heart':
      return (
        <svg {...s}>
          <path d="M16 27C6.5 20.5 4 15.2 4 11a6.2 6.2 0 0 1 6.1-6.2c2.5 0 4.7 1.4 5.9 3.7 1.2-2.3 3.4-3.7 5.9-3.7A6.2 6.2 0 0 1 28 11c0 4.2-2.5 9.5-12 16z" {...soft} />
          <path d="M10 10.2c-1.4.4-2.2 1.5-2.3 3" strokeWidth="1.8" />
        </svg>
      );
    case 'balloon':
      return (
        <svg {...s}>
          <path d="M16 3.5c6.5 0 9.5 4.8 9.5 9.2 0 5-5 8.6-9.5 10.8-4.5-2.2-9.5-5.8-9.5-10.8C6.5 8.3 9.5 3.5 16 3.5z" {...soft} />
          <path d="M16 3.5c-3 4.5-3 15 0 20M16 3.5c3 4.5 3 15 0 20" strokeWidth="1.7" />
          <path d="M13 24.5 14 27.5M19 24.5 18 27.5" strokeWidth="1.8" />
          <rect x="13" y="27.5" width="6" height="2.8" rx="1" />
        </svg>
      );
    case 'peak':
      return (
        <svg {...s}>
          <path d="M3.5 27 12.5 11l5.5 9 3.5-5.5L28.5 27z" {...soft} />
          <path d="M12.5 11V4.2l6 2.3-6 2.3" />
        </svg>
      );
    case 'smile':
      return (
        <svg {...s}>
          <circle cx="16" cy="16" r="12" {...soft} />
          <path d="M10.5 18.5c1.5 3 9.5 3 11 0" />
          <circle cx="12" cy="13" r="1.3" fill="currentColor" stroke="none" />
          <circle cx="20" cy="13" r="1.3" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'moon':
      return (
        <svg {...s}>
          <path d="M22.5 4.5a12 12 0 1 0 5 20.5 10 10 0 0 1-5-20.5z" {...soft} />
          <path d="m24 8 .9 2.1L27 11l-2.1.9L24 14l-.9-2.1L21 11l2.1-.9z" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'sparkle':
      return (
        <svg {...s}>
          <path d="M14 5c.9 5.5 2.5 7.1 8 8-5.5.9-7.1 2.5-8 8-.9-5.5-2.5-7.1-8-8 5.5-.9 7.1-2.5 8-8z" {...soft} />
          <path d="M24.5 19c.4 2.5 1 3.1 3.5 3.5-2.5.4-3.1 1-3.5 3.5-.4-2.5-1-3.1-3.5-3.5 2.5-.4 3.1-1 3.5-3.5z" fill="currentColor" stroke="none" />
          <path d="M8 22.5c.3 1.6.9 2.2 2.5 2.5-1.6.3-2.2.9-2.5 2.5-.3-1.6-.9-2.2-2.5-2.5C7.1 24.7 7.7 24.1 8 22.5z" fill="currentColor" stroke="none" />
        </svg>
      );
  }
}

type UI = 'back' | 'next' | 'down' | 'up' | 'close' | 'heart' | 'heartFill' | 'check' | 'lock' | 'list' | 'swipe' | 'shield' | 'refresh';

export function UiIcon({ name, size = 22, ...p }: P & { name: UI }) {
  const s = { ...base(size, p), viewBox: '0 0 24 24', strokeWidth: 2.2 };
  switch (name) {
    case 'back':
      return (
        <svg {...s}>
          <path d="M15 5 8 12l7 7" />
        </svg>
      );
    case 'next':
      return (
        <svg {...s}>
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      );
    case 'down':
      return (
        <svg {...s}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      );
    case 'up':
      return (
        <svg {...s}>
          <path d="m6 15 6-6 6 6" />
        </svg>
      );
    case 'close':
      return (
        <svg {...s}>
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      );
    case 'heart':
      return (
        <svg {...s}>
          <path d="M12 20.5C5 15.7 3 11.8 3 8.7A4.7 4.7 0 0 1 7.7 4c1.9 0 3.5 1 4.3 2.7C12.8 5 14.4 4 16.3 4A4.7 4.7 0 0 1 21 8.7c0 3.1-2 7-9 11.8z" />
        </svg>
      );
    case 'heartFill':
      return (
        <svg {...s}>
          <path d="M12 20.5C5 15.7 3 11.8 3 8.7A4.7 4.7 0 0 1 7.7 4c1.9 0 3.5 1 4.3 2.7C12.8 5 14.4 4 16.3 4A4.7 4.7 0 0 1 21 8.7c0 3.1-2 7-9 11.8z" fill="currentColor" />
        </svg>
      );
    case 'check':
      return (
        <svg {...s}>
          <path d="m5 12.5 4.5 4.5L19 7.5" />
        </svg>
      );
    case 'lock':
      return (
        <svg {...s}>
          <rect x="5" y="11" width="14" height="9.5" rx="3" />
          <path d="M8.5 11V8.5a3.5 3.5 0 0 1 7 0V11" />
        </svg>
      );
    case 'list':
      return (
        <svg {...s}>
          <path d="M5 6.5h14M5 12h14M5 17.5h9" />
        </svg>
      );
    case 'swipe':
      return (
        <svg {...s}>
          <path d="M3 12h5M3 12l2.5-2.5M3 12l2.5 2.5M21 12h-5M21 12l-2.5-2.5M21 12l-2.5 2.5" />
          <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'shield':
      return (
        <svg {...s}>
          <path d="M12 3.5 5 6v5.5c0 4.3 2.8 7.6 7 9 4.2-1.4 7-4.7 7-9V6z" />
          <path d="m9 12 2.2 2.2L15.5 10" />
        </svg>
      );
    case 'refresh':
      return (
        <svg {...s}>
          <path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6" />
        </svg>
      );
  }
}
