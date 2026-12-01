import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, useTransform, useIsPresent, type MotionValue, type PanInfo } from 'framer-motion';
import { Lordik } from './Lordik';
import { CategoryIcon } from './Icon';
import { LogoMark } from './Logo';
import type { Card, Category } from '../types';

/** Параметры колоды: сколько карточек видно и как они «сидят» друг за другом. */
const STACK = 3;
const OFFSET_Y = 20;
const OFFSET_SCALE = 0.05;
const SWIPE_DISTANCE = 96;
const SWIPE_VELOCITY = 480;

export interface DeckItem {
  id: string;
  card: Card;
  category: Category;
  locked: boolean;
  /** порядковый номер в колоде (с 1) */
  number: number;
}

export interface DeckCustom {
  mode: 'fwd' | 'back';
  flyX: 1 | -1;
}

const exitVariants = {
  exit: (c: DeckCustom) =>
    c.mode === 'fwd'
      ? { x: c.flyX * 560, opacity: 0, transition: { duration: 0.34, ease: [0.22, 0.7, 0.3, 1] as const } }
      : { opacity: 0, scale: 0.88, transition: { duration: 0.2 } },
};

function lighten(hex: string, amount = 0.55) {
  return `color-mix(in srgb, ${hex} ${Math.round((1 - amount) * 100)}%, white)`;
}

function Decor({ deep, seed }: { deep: string; seed: number }) {
  const v = seed % 3;
  const circle = [
    { right: -70, top: -70 },
    { left: -70, top: -60 },
    { right: -60, top: 70 },
  ][v];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute h-[230px] w-[230px] rounded-full" style={{ background: deep, opacity: 0.5, ...circle }} />
      <div
        className="absolute h-[120px] w-[120px] rounded-full border-[14px]"
        style={{ borderColor: deep, opacity: 0.4, ...(v === 1 ? { right: -40, bottom: 50 } : { left: -44, bottom: 70 }) }}
      />
      <svg className="absolute left-7 top-[88px] opacity-70" width="16" height="16" viewBox="0 0 16 16" fill={deep}>
        <path d="M8 0c.6 4.8 2.2 6.4 8 8-5.8 1.6-7.4 3.2-8 8-.6-4.8-2.2-6.4-8-8 5.8-1.6 7.4-3.2 8-8z" />
      </svg>
    </div>
  );
}

export function CardFace({ item, deeperOpen }: { item: DeckItem; deeperOpen: boolean }) {
  const { card, category: cat } = item;
  const len = card.q.length;
  const size = len > 100 ? 'text-[22px] leading-[1.3]' : len > 72 ? 'text-[25px] leading-[1.28]' : 'text-[29px] leading-[1.24]';
  return (
    <div
      className="card-shadow relative flex h-full flex-col overflow-hidden rounded-[34px] px-6 pb-5 pt-6"
      style={{ background: `linear-gradient(165deg, ${cat.tint} 0%, ${lighten(cat.tint, 0.5)} 100%)`, color: '#2A2631' }}
    >
      <Decor deep={cat.deep} seed={item.number} />

      <div className="relative flex items-center justify-between">
        <span
          className="inline-flex items-center gap-2 rounded-full bg-white/70 py-1.5 pl-2 pr-3.5 text-[13px] font-extrabold tracking-[0.01em] ring-1 ring-white/80"
          style={{ color: cat.accent }}
        >
          <CategoryIcon name={cat.icon} size={22} />
          {cat.title}
        </span>
        <span className="text-[12px] font-extrabold tracking-widest text-black/35">№ {item.number}</span>
      </div>

      <div className="relative flex min-h-0 flex-1 flex-col justify-center">
        <motion.div
          initial={false}
          animate={{ height: deeperOpen ? 0 : 'auto', opacity: deeperOpen ? 0 : 1, marginBottom: deeperOpen ? 0 : 8 }}
          transition={{ type: 'spring', stiffness: 260, damping: 30 }}
          className="flex justify-center overflow-hidden"
          style={{ minHeight: 0 }}
        >
          <Lordik mood={cat.mood} size="clamp(84px, 16dvh, 138px)" shadow={false} />
        </motion.div>

        <p className={`font-display font-semibold tracking-[-0.012em] text-balance ${size}`}>{card.q}</p>

        <AnimatePresence initial={false}>
          {deeperOpen && (
            <motion.div
              key="deeper"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 30 }}
              className="overflow-hidden"
            >
              <div className="mt-4 rounded-[22px] bg-white/75 px-4 py-3.5 ring-1 ring-white">
                <div className="mb-1 text-[11px] font-extrabold uppercase tracking-[0.14em]" style={{ color: cat.accent }}>
                  Спросим глубже
                </div>
                <p className="font-display text-[19px] font-semibold leading-[1.3] text-balance">{card.deeper}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="relative mt-2 text-center text-[10.5px] font-bold uppercase tracking-[0.2em] text-black/30">Лордик · Давай поговорим</div>
    </div>
  );
}

/** Рубашка карточки — видна позади, когда следующий вопрос ещё закрыт. */
export function CardBack() {
  return (
    <div
      className="card-shadow relative grid h-full place-items-center overflow-hidden rounded-[34px] ring-1 ring-black/5"
      style={{ background: 'linear-gradient(165deg,#F3EADC,#FAF3E8)' }}
    >
      <div
        className="absolute inset-3 rounded-[26px] border-2 border-dashed"
        style={{ borderColor: 'rgba(42,38,49,0.12)' }}
      />
      <div className="flex flex-col items-center gap-2 opacity-70">
        <LogoMark size={46} />
        <span className="font-display text-lg font-bold">Lordik</span>
      </div>
    </div>
  );
}

function DeckCard({
  item,
  offset,
  progress,
  onSwipe,
  deeperOpen,
  canDrag,
}: {
  item: DeckItem;
  offset: number;
  progress: MotionValue<number>;
  onSwipe: (dir: 1 | -1) => void;
  deeperOpen: boolean;
  canDrag: boolean;
}) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-300, 0, 300], [-13, 0, 13]);
  const boost = useTransform(progress, [0, 1], [1, 1 / (1 - OFFSET_SCALE)]);
  const present = useIsPresent();
  const front = offset === 0;

  useMotionValueEvent(x, 'change', (v) => {
    if (front && present) progress.set(Math.min(Math.abs(v) / 170, 1));
  });

  function onDragEnd(_: unknown, info: PanInfo) {
    const dist = info.offset.x;
    const vel = info.velocity.x;
    if (Math.abs(dist) > SWIPE_DISTANCE || Math.abs(vel) > SWIPE_VELOCITY) {
      onSwipe(dist + vel * 0.1 >= 0 ? 1 : -1);
    }
  }

  return (
    <motion.div
      className="absolute inset-x-0 top-0 bottom-10 will-change-transform"
      style={{ x, rotate, zIndex: STACK - offset, touchAction: 'pan-y', cursor: front && canDrag ? 'grab' : 'default', transformOrigin: '50% 80%' }}
      initial={front ? { x: -480, opacity: 0 } : { opacity: 0, scale: 1 - (offset + 1) * OFFSET_SCALE, y: (offset + 1) * OFFSET_Y }}
      animate={{ x: 0, opacity: 1, scale: 1 - offset * OFFSET_SCALE, y: offset * OFFSET_Y }}
      variants={exitVariants}
      exit="exit"
      transition={{ type: 'spring', stiffness: 320, damping: 30, mass: 0.9 }}
      drag={front && canDrag ? 'x' : false}
      dragSnapToOrigin
      dragElastic={0.85}
      dragMomentum={false}
      onDragEnd={onDragEnd}
      aria-hidden={!front}
    >
      <motion.div className="h-full select-none" style={{ scale: offset === 1 ? boost : 1 }}>
        {item.locked ? <CardBack /> : <CardFace item={item} deeperOpen={front && deeperOpen} />}
      </motion.div>
    </motion.div>
  );
}

export function Deck({
  items,
  custom,
  progress,
  onSwipe,
  deeperOpen,
  canDrag,
}: {
  items: DeckItem[];
  custom: DeckCustom;
  progress: MotionValue<number>;
  onSwipe: (dir: 1 | -1) => void;
  deeperOpen: boolean;
  canDrag: boolean;
}) {
  return (
    <div className="relative h-full w-full" role="group" aria-roledescription="колода карточек">
      <AnimatePresence initial={false} custom={custom}>
        {items.slice(0, STACK).map((item, i) => (
          <DeckCard key={item.id} item={item} offset={i} progress={progress} onSwipe={onSwipe} deeperOpen={deeperOpen} canDrag={canDrag} />
        ))}
      </AnimatePresence>
    </div>
  );
}
