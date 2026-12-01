import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { FAVORITES_ID, FREE_LIMIT, PRICE_LABEL, SURPRISE_ID } from '../config';
import { Logo } from '../components/Logo';
import { Lordik } from '../components/Lordik';
import { CategoryIcon, UiIcon } from '../components/Icon';
import { PrimaryButton, RoundButton } from '../components/Buttons';
import { startSession } from '../lib/actions';
import { navigate } from '../lib/router';
import { resetAll, useAppState } from '../lib/storage';
import { accessService } from '../services/access';
import { categories, categoriesById, TOTAL_CARDS } from '../services/content';

export function Home() {
  const s = useAppState();
  const reduce = useReducedMotion();
  const [selected, setSelected] = useState<string>(s.lastMode === FAVORITES_ID ? SURPRISE_ID : s.lastMode);
  const [confirmReset, setConfirmReset] = useState(false);

  const session = s.sessions[selected];
  const canResume = !!session && session.index > 0 && session.index < session.order.length;
  const selectedTitle = selected === SURPRISE_ID ? 'Удиви меня' : categoriesById[selected]?.title;
  const selectedCat = categoriesById[selected];

  function start(fresh = false) {
    startSession(selected, fresh);
    navigate({ name: 'play', mode: selected });
  }

  const bob = (delay: number, amp = 6) =>
    reduce ? {} : { animate: { y: [0, -amp, 0] }, transition: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' as const, delay } };

  return (
    <div className="app-shell flex min-h-[100dvh] flex-col">
      <header className="pad-safe-t flex items-center justify-between px-6">
        <Logo />
        <div className="flex items-center gap-2">
          {s.access.premium && (
            <span className="rounded-full bg-[#CDEBD8] px-3 py-1.5 text-[12px] font-extrabold text-[#2F8B5E]">Полный доступ</span>
          )}
          <RoundButton label="Избранное и история" onClick={() => navigate({ name: 'saved' })} className="relative !h-11 !w-11">
            <UiIcon name="heart" size={20} />
            {s.favorites.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-ink px-1 text-[10px] font-extrabold text-white">{s.favorites.length}</span>
            )}
          </RoundButton>
        </div>
      </header>

      {/* герой */}
      <section className="relative flex flex-col items-center px-6 pt-2">
        <div className="relative mt-1 grid h-[min(224px,27dvh)] w-full max-w-[320px] place-items-center">
          <div className="absolute inset-x-6 bottom-0 top-3 rounded-[46%_54%_50%_50%/55%_50%_50%_45%]" style={{ background: 'linear-gradient(160deg,#F7DCCB,#F6E6B0)', opacity: 0.85 }} />
          <div className="absolute -left-1 top-8 h-5 w-5 rounded-full" style={{ background: '#DDD7F3' }} />
          <div className="absolute right-2 bottom-8 h-3.5 w-3.5 rounded-full" style={{ background: '#CDEBD8' }} />
          <motion.div className="absolute left-2 top-5 z-10" {...bob(0.3)}>
            <Bubble color="#F6D5DD" ink="#BF4C6C">
              <path d="M8.5 8.5a3.5 3.5 0 1 1 5 3.1c-1 .6-1.5 1.1-1.5 2.4M12 17.2v.1" />
            </Bubble>
          </motion.div>
          <motion.div className="absolute right-0 top-14 z-10" {...bob(1.4, 5)}>
            <Bubble color="#CDEBD8" ink="#2F8B5E" small>
              <path d="M12 18.5c-5-3.4-6.5-6.2-6.5-8.4A3.3 3.3 0 0 1 8.8 6.8c1.4 0 2.5.7 3.2 1.9.7-1.2 1.8-1.9 3.2-1.9a3.3 3.3 0 0 1 3.3 3.3c0 2.2-1.5 5-6.5 8.4z" />
            </Bubble>
          </motion.div>
          <motion.div className="relative z-[5]" {...bob(0, 4)}>
            <Lordik mood="happy" size="clamp(128px, 22dvh, 188px)" />
          </motion.div>
        </div>

        <h1 className="mt-4 text-center font-display text-[clamp(31px,4.6dvh,37px)] font-bold leading-[1.08] tracking-[-0.02em]">Давайте поговорим</h1>
        <p className="mt-3 max-w-[300px] text-center text-[16.5px] font-medium leading-snug text-ink-soft text-balance">Откройте мир своего ребёнка за 5 минут в день</p>
      </section>

      {/* действие */}
      <section className="mt-5 px-6">
        <PrimaryButton onClick={() => start(false)} className="!h-[64px] !text-[18px]">
          {canResume ? 'Продолжить игру' : 'Начать игру'}
          <UiIcon name="next" size={22} />
        </PrimaryButton>
        {canResume && (
          <button onClick={() => start(true)} className="mx-auto mt-2.5 block text-[13.5px] font-bold text-ink-soft underline decoration-black/15 underline-offset-4">
            Начать заново в этой теме
          </button>
        )}
      </section>

      {/* категории */}
      <section className="mt-5">
        <div className="mb-2.5 flex items-baseline justify-between px-6">
          <h2 className="text-[13px] font-extrabold uppercase tracking-[0.14em] text-ink-soft">Тема игры</h2>
          <span className="text-[13px] font-bold" style={{ color: selectedCat?.accent ?? '#2A2631' }}>
            {selectedTitle}
          </span>
        </div>
        <div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 pb-3 pt-1" role="radiogroup" aria-label="Тема игры">
          <Tile id={SURPRISE_ID} title="Удиви меня" hint="все темы вперемешку" tint="#2A2631" accent="#FBF6EE" dark selected={selected === SURPRISE_ID} onSelect={setSelected}>
            <CategoryIcon name="sparkle" size={26} />
          </Tile>
          {categories.map((c) => (
            <Tile key={c.id} id={c.id} title={c.title} tint={c.tint} accent={c.accent} selected={selected === c.id} onSelect={setSelected}>
              <CategoryIcon name={c.icon} size={26} />
            </Tile>
          ))}
        </div>
      </section>

      {/* подвал */}
      <footer className="pad-safe-b mt-auto px-6 pt-4 text-center">
        <p className="text-[12.5px] font-semibold leading-relaxed text-ink-soft">
          {s.access.premium ? `Все ${TOTAL_CARDS} вопросов открыты` : `${FREE_LIMIT} вопросов бесплатно · полный доступ — ${PRICE_LABEL}, один раз`}
        </p>
        <p className="mt-1.5 font-display text-[13px] italic text-ink-soft/80">Меньше вопросов «Как дела?». Больше настоящих разговоров.</p>
        {accessService.mode === 'demo' && (
          <div className="mt-3 flex items-center justify-center gap-2 text-[11.5px] font-bold text-ink-soft/80">
            <span className="rounded-full bg-black/[0.05] px-2.5 py-1 tracking-wide">Тестовая версия</span>
            {confirmReset ? (
              <button
                onClick={() => {
                  resetAll();
                  setConfirmReset(false);
                  setSelected(SURPRISE_ID);
                }}
                className="rounded-full bg-[#F6D5DD] px-2.5 py-1 text-[#BF4C6C]"
              >
                Точно сбросить прогресс и покупку?
              </button>
            ) : (
              <button onClick={() => setConfirmReset(true)} className="underline decoration-black/20 underline-offset-4">
                Сбросить демо
              </button>
            )}
          </div>
        )}
      </footer>
    </div>
  );
}

function Tile({
  id,
  title,
  hint,
  tint,
  accent,
  dark,
  selected,
  onSelect,
  children,
}: {
  id: string;
  title: string;
  hint?: string;
  tint: string;
  accent: string;
  dark?: boolean;
  selected: boolean;
  onSelect: (id: string) => void;
  children: React.ReactNode;
}) {
  return (
    <motion.button
      role="radio"
      aria-checked={selected}
      whileTap={{ scale: 0.95 }}
      onClick={() => onSelect(id)}
      className="relative flex h-[118px] w-[138px] shrink-0 snap-start flex-col justify-between rounded-[26px] p-3.5 text-left transition-shadow"
      style={{
        background: tint,
        color: dark ? '#FBF6EE' : '#2A2631',
        boxShadow: selected ? `0 0 0 3px #FBF6EE, 0 0 0 5px ${dark ? '#2A2631' : accent}, 0 14px 22px -14px rgba(60,40,20,0.5)` : '0 10px 18px -14px rgba(60,40,20,0.5)',
      }}
    >
      <span className="grid h-10 w-10 place-items-center rounded-full" style={{ background: dark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.7)', color: dark ? '#FBF6EE' : accent }}>
        {children}
      </span>
      <span>
        <span className="block text-[14.5px] font-extrabold leading-[1.15]">{title}</span>
        {hint && <span className="mt-0.5 block text-[11px] font-semibold opacity-60">{hint}</span>}
      </span>
      {selected && (
        <span className="absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full" style={{ background: dark ? '#FBF6EE' : accent, color: dark ? '#2A2631' : '#fff' }}>
          <UiIcon name="check" size={13} strokeWidth={3} />
        </span>
      )}
    </motion.button>
  );
}

function Bubble({ color, ink, small, children }: { color: string; ink: string; small?: boolean; children: React.ReactNode }) {
  const s = small ? 40 : 48;
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.5c5.2 0 9 3.4 9 7.7s-3.8 7.7-9 7.7c-.9 0-1.8-.1-2.6-.3L5 20.5l.8-3.9C3.8 15 3 12.7 3 10.2 3 5.9 6.8 2.5 12 2.5z" fill={color} />
      <g fill="none" stroke={ink} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" transform="translate(0 -1.5) scale(1)">
        {children}
      </g>
    </svg>
  );
}
