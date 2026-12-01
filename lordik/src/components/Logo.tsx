/** Логотип Lordik: диалоговое облачко с лапкой + акцидентный курсив. */
export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <path
        d="M20 3C10.6 3 4 9.6 4 18c0 4.3 1.8 8 4.8 10.7L7 36l7.3-3.3c1.8.5 3.7.8 5.7.8 9.4 0 16-6.6 16-15S29.4 3 20 3z"
        fill="#2A2631"
      />
      <g fill="#FBF6EE">
        <ellipse cx="20" cy="22.5" rx="5.4" ry="4.6" />
        <ellipse cx="12.6" cy="16.3" rx="2.2" ry="2.8" transform="rotate(-18 12.6 16.3)" />
        <ellipse cx="17.2" cy="12.3" rx="2.2" ry="2.9" transform="rotate(-6 17.2 12.3)" />
        <ellipse cx="22.8" cy="12.3" rx="2.2" ry="2.9" transform="rotate(6 22.8 12.3)" />
        <ellipse cx="27.4" cy="16.3" rx="2.2" ry="2.8" transform="rotate(18 27.4 16.3)" />
      </g>
    </svg>
  );
}

export function Logo({ size = 30 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2">
      <LogoMark size={size} />
      <span className="font-display text-[22px] font-bold leading-none tracking-[-0.01em] text-ink">Lordik</span>
    </div>
  );
}
