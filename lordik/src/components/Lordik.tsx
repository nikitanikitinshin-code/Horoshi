import { useId, useMemo } from 'react';

export type Mood = 'happy' | 'curious' | 'dreamy' | 'proud' | 'wink' | 'sleepy';

type Pt = [number, number];

/** Детерминированный «шум», чтобы шерсть выглядела живой, но не прыгала между рендерами. */
function rnd(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** Пушистый контур: эллипс, по краю которого идут мягкие «локоны». */
function furPath(cx: number, cy: number, rx: number, ry: number, n: number, amp: number, seed = 1, startDeg = -90): string {
  const pts: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = ((startDeg + (360 / n) * i) * Math.PI) / 180;
    pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const q = pts[(i + 1) % n];
    const mx = (p[0] + q[0]) / 2;
    const my = (p[1] + q[1]) / 2;
    const vx = mx - cx;
    const vy = my - cy;
    const len = Math.hypot(vx / rx, vy / ry) || 1;
    const k = amp * (0.75 + rnd(seed + i) * 0.6);
    const kx = mx + (vx / (len * rx)) * k * 1.0 * (rx / ry > 1 ? 1 : 1);
    const ky = my + (vy / (len * ry)) * k;
    d += ` Q ${kx.toFixed(1)} ${ky.toFixed(1)} ${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
  }
  return d + ' Z';
}

const INK = '#2A2228';
const LINE = '#DCCDB9';

export function Lordik({
  mood = 'happy',
  size = 200,
  className,
  title = 'Лордик',
  shadow = true,
}: {
  mood?: Mood;
  size?: number | string;
  className?: string;
  title?: string;
  shadow?: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const paths = useMemo(
    () => ({
      chest: furPath(120, 196, 92, 50, 18, 9, 11, -90),
      head: furPath(120, 112, 80, 66, 26, 9, 3, -90),
      cheekL: furPath(66, 138, 30, 26, 10, 6, 21),
      cheekR: furPath(174, 138, 30, 26, 10, 6, 41),
      tuft: furPath(120, 54, 26, 16, 8, 5, 61),
    }),
    [],
  );

  const tilt = mood === 'curious' ? -5 : mood === 'proud' ? 2 : mood === 'sleepy' ? 4 : 0;
  const eyeY = 114;
  const closed = mood === 'sleepy';
  const winkRight = mood === 'wink';
  const lookX = mood === 'curious' ? 3 : mood === 'dreamy' ? 2 : 0;
  const lookY = mood === 'dreamy' ? -3 : 0;

  return (
    <svg
      viewBox="0 0 240 250"
      className={className}
      role="img"
      aria-label={title}
      style={{ overflow: 'visible', width: size, height: 'auto', aspectRatio: '240 / 250' }}
    >
      <defs>
        <radialGradient id={`fur-${uid}`} cx="50%" cy="38%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="62%" stopColor="#FFFDFA" />
          <stop offset="100%" stopColor="#F4EADD" />
        </radialGradient>
        <radialGradient id={`chest-${uid}`} cx="50%" cy="20%" r="80%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F1E6D7" />
        </radialGradient>
        <linearGradient id={`ear-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F6C5C4" />
          <stop offset="100%" stopColor="#F9DAD6" />
        </linearGradient>
        <filter id={`soft-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="6" stdDeviation="7" floodColor="#7A5A3A" floodOpacity="0.16" />
        </filter>
      </defs>

      <g transform={`rotate(${tilt} 120 150)`} filter={shadow ? `url(#soft-${uid})` : undefined}>
        {/* грудка */}
        <path d={paths.chest} fill={`url(#chest-${uid})`} stroke={LINE} strokeWidth="1.6" strokeLinejoin="round" />
        {/* лёгкие «пёрышки» на груди */}
        <g stroke="#E8DAC6" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.9">
          <path d="M104 196 q-3 10 2 20" />
          <path d="M120 200 q-1 12 0 22" />
          <path d="M136 196 q3 10 -2 20" />
        </g>

        {/* бандана (уверенность) */}
        {mood === 'proud' && (
          <g>
            <path d="M70 176 Q120 200 170 176 L150 232 Q120 244 90 232 Z" fill="#E4694A" stroke="#C4502F" strokeWidth="1.4" strokeLinejoin="round" />
            <g fill="#FFE2D6" opacity="0.9">
              <circle cx="104" cy="204" r="3" />
              <circle cx="120" cy="214" r="3" />
              <circle cx="136" cy="204" r="3" />
              <circle cx="112" cy="224" r="2.4" />
              <circle cx="128" cy="224" r="2.4" />
            </g>
          </g>
        )}

        {/* уши */}
        <g>
          <path d="M52 92 C42 52 52 26 66 16 C84 26 100 46 104 70 Z" fill="#FFFFFF" stroke={LINE} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M62 82 C56 56 60 40 68 32 C80 42 90 56 94 72 Z" fill={`url(#ear-${uid})`} />
          <path d="M188 92 C198 52 188 26 174 16 C156 26 140 46 136 70 Z" fill="#FFFFFF" stroke={LINE} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M178 82 C184 56 180 40 172 32 C160 42 150 56 146 72 Z" fill={`url(#ear-${uid})`} />
        </g>

        {/* голова */}
        <path d={paths.head} fill={`url(#fur-${uid})`} stroke={LINE} strokeWidth="1.6" strokeLinejoin="round" />
        {/* пушистые щёчки */}
        <path d={paths.cheekL} fill="#FFFFFF" opacity="0.7" />
        <path d={paths.cheekR} fill="#FFFFFF" opacity="0.7" />
        {/* чёлка */}
        <path d={paths.tuft} fill="#FFFFFF" stroke="#EADFCF" strokeWidth="1.2" />
        <g stroke="#E9DCC8" strokeWidth="1.6" strokeLinecap="round" fill="none">
          <path d="M96 60 q-2 10 2 18" />
          <path d="M112 54 q-1 12 1 22" />
          <path d="M128 54 q1 12 -1 22" />
          <path d="M144 60 q2 10 -2 18" />
        </g>

        {/* румянец */}
        <ellipse cx="68" cy="140" rx="13" ry="8" fill="#F5B5B8" opacity="0.5" />
        <ellipse cx="172" cy="140" rx="13" ry="8" fill="#F5B5B8" opacity="0.5" />

        {/* брови */}
        <g stroke="#CDBBA3" strokeWidth="2.6" strokeLinecap="round" fill="none">
          <path d={mood === 'curious' ? 'M74 94 q12 -8 24 -2' : 'M76 96 q11 -6 22 -1'} />
          <path d={mood === 'curious' ? 'M142 88 q12 -8 24 0' : 'M142 95 q11 -5 22 1'} />
        </g>

        {/* глаза */}
        {closed ? (
          <g stroke={INK} strokeWidth="3.4" strokeLinecap="round" fill="none">
            <path d="M76 116 q11 9 22 0" />
            <path d="M142 116 q11 9 22 0" />
            <path d="M76 116 l-3 -3 M98 116 l3 -3" strokeWidth="2" />
          </g>
        ) : (
          <>
            <Eye cx={88} cy={eyeY} lookX={lookX} lookY={lookY} sparkle={mood === 'dreamy'} />
            {winkRight ? (
              <g stroke={INK} strokeWidth="3.6" strokeLinecap="round" fill="none">
                <path d="M142 118 q11 -10 22 0" />
              </g>
            ) : (
              <Eye cx={152} cy={eyeY} lookX={lookX} lookY={lookY} sparkle={mood === 'dreamy'} />
            )}
          </>
        )}

        {/* мордочка */}
        <ellipse cx="120" cy="142" rx="30" ry="22" fill="#FFFFFF" opacity="0.85" />
        {/* нос */}
        <path d="M110 128 Q120 122 130 128 Q131 136 120 140 Q109 136 110 128 Z" fill={INK} />
        <ellipse cx="116" cy="128.5" rx="3.2" ry="1.6" fill="#FFFFFF" opacity="0.55" />
        {/* рот */}
        <path d="M120 140 v6" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M104 146 Q112 156 120 146 Q128 156 136 146" stroke={INK} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        {(mood === 'happy' || mood === 'wink' || mood === 'proud') && (
          <g>
            <path d="M112 152 Q120 154 128 152 Q128 168 120 168 Q112 168 112 152 Z" fill="#F08A97" stroke="#D8667A" strokeWidth="1.2" />
            <path d="M120 154 v9" stroke="#D8667A" strokeWidth="1.4" strokeLinecap="round" />
          </g>
        )}

        {/* ночной колпак */}
        {mood === 'sleepy' && (
          <g>
            <path d="M80 56 C100 24 150 14 186 36 C176 54 150 64 126 70 C108 66 92 62 80 56 Z" fill="#7C8CD0" stroke="#5E6EB5" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M82 58 C96 64 112 70 128 72 L122 62 C106 60 92 56 82 52 Z" fill="#FFFFFF" opacity="0.95" />
            <circle cx="187" cy="36" r="9" fill="#FFFFFF" stroke={LINE} strokeWidth="1.4" />
            <g fill="#FFFFFF" opacity="0.85">
              <circle cx="116" cy="40" r="2.4" />
              <circle cx="140" cy="34" r="2" />
              <circle cx="158" cy="46" r="2.4" />
            </g>
          </g>
        )}
      </g>

      {mood === 'sleepy' && (
        <g fill="none" stroke="#7C8CD0" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M200 100 h14 l-14 14 h14" />
          <path d="M218 74 h10 l-10 10 h10" strokeWidth="2.6" />
        </g>
      )}
      {mood === 'dreamy' && (
        <g fill="#FFFFFF" stroke="#CFC3F0" strokeWidth="1.4" strokeLinejoin="round">
          <path d="M214 56 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4 z" />
          <path d="M20 84 l3 6 6 3 -6 3 -3 6 -3 -6 -6 -3 6 -3 z" />
        </g>
      )}
    </svg>
  );
}

function Eye({ cx, cy, lookX, lookY, sparkle }: { cx: number; cy: number; lookX: number; lookY: number; sparkle: boolean }) {
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx="11" ry="12.5" fill={INK} />
      <ellipse cx={cx + lookX} cy={cy + lookY} rx="9.4" ry="11" fill="#3A2E33" />
      <circle cx={cx + 4 + lookX} cy={cy - 5 + lookY} r="4.4" fill="#fff" />
      <circle cx={cx - 4 + lookX} cy={cy + 5 + lookY} r="2" fill="#fff" opacity="0.9" />
      {sparkle && <circle cx={cx + 1 + lookX} cy={cy + 1 + lookY} r="1.2" fill="#fff" />}
    </g>
  );
}
