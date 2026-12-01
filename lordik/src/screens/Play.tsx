import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue } from 'framer-motion';
import { FAVORITES_ID, FREE_LIMIT, SURPRISE_ID } from '../config';
import { Deck, type DeckCustom, type DeckItem } from '../components/Deck';
import { Lordik } from '../components/Lordik';
import { CategoryIcon, UiIcon } from '../components/Icon';
import { PrimaryButton, RoundButton, SoftButton } from '../components/Buttons';
import { markSeen, setHintSeen, setIndex, startSession, toggleFavorite } from '../lib/actions';
import { goBack, navigate } from '../lib/router';
import { useAppState } from '../lib/storage';
import { freeUsed, isLocked } from '../services/access';
import { cardsById, categoriesById } from '../services/content';

export function Play({ mode }: { mode: string }) {
  const s = useAppState();
  const session = s.sessions[mode];
  const order = session?.order ?? [];
  const index = session?.index ?? 0;
  const [deeperOpen, setDeeperOpen] = useState(false);
  const dir = useRef<DeckCustom>({ mode: 'fwd', flyX: -1 });
  const progress = useMotionValue(0);

  // колода создаётся при первом заходе (или если ссылку открыли напрямую)
  useEffect(() => {
    if (!session) startSession(mode);
  }, [mode, session]);

  const curId = order[index];
  const cur = curId ? cardsById[curId] : undefined;
  const curLocked = isLocked(curId, s);

  // отмечаем карточку просмотренной; если лимит исчерпан — предлагаем полный доступ
  useEffect(() => {
    if (!curId) return;
    if (curLocked) navigate({ name: 'unlock' }, { replace: true });
    else markSeen(curId);
  }, [curId, curLocked]);

  useEffect(() => {
    setDeeperOpen(false);
    progress.set(0);
  }, [curId, progress]);

  const items: DeckItem[] = useMemo(() => {
    return order.slice(index, index + 3).flatMap((id, i) => {
      const card = cardsById[id];
      if (!card) return [];
      const locked = i > 0 && isLocked(id, s);
      return [{ id, card, category: categoriesById[card.category], locked, number: index + i + 1 }];
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order, index, s.seen, s.access.premium]);

  const finished = !!session && index >= order.length;
  const canGoNext = !!cur && !finished;

  const next = useCallback(
    (flyX: 1 | -1 = -1) => {
      if (!canGoNext) return;
      const target = order[index + 1];
      if (target && isLocked(target, s)) {
        navigate({ name: 'unlock' });
        return;
      }
      dir.current = { mode: 'fwd', flyX };
      setHintSeen();
      setIndex(mode, index + 1);
    },
    [canGoNext, order, index, s, mode],
  );

  const prev = useCallback(() => {
    if (index <= 0) return;
    dir.current = { mode: 'back', flyX: 1 };
    setIndex(mode, index - 1);
  }, [index, mode]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') next(-1);
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'Escape') goBack();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev]);

  const cat = cur ? categoriesById[cur.category] : undefined;
  const accent = cat?.accent ?? '#2A2631';
  const fav = !!cur && s.favorites.includes(cur.id);

  // прогресс
  const total = order.length;
  const label = s.access.premium
    ? `${Math.min(index + 1, total)} из ${total}`
    : `Бесплатно · ${freeUsed(s)} из ${FREE_LIMIT}`;
  const pct = s.access.premium ? (total ? Math.min((index + 1) / total, 1) : 0) : freeUsed(s) / FREE_LIMIT;

  const modeTitle = mode === SURPRISE_ID ? 'Удиви меня' : mode === FAVORITES_ID ? 'Избранное' : categoriesById[mode]?.title;

  return (
    <div className="app-shell flex h-[100dvh] flex-col">
      {/* верхняя панель */}
      <header className="pad-safe-t flex items-center gap-3 px-5">
        <RoundButton label="На главную" onClick={goBack} className="!h-11 !w-11">
          <UiIcon name="back" size={20} />
        </RoundButton>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2 text-[12px] font-extrabold tracking-wide text-ink-soft">
            <span className="truncate uppercase tracking-[0.12em]">{modeTitle}</span>
            <span className="shrink-0" aria-live="polite">
              {label}
            </span>
          </div>
          <div className="mt-1.5 h-[6px] overflow-hidden rounded-full bg-black/[0.07]" role="progressbar" aria-valuenow={Math.round(pct * 100)} aria-valuemin={0} aria-valuemax={100}>
            <motion.div className="h-full rounded-full" style={{ background: accent }} animate={{ width: `${pct * 100}%` }} transition={{ type: 'spring', stiffness: 200, damping: 28 }} />
          </div>
        </div>
        <RoundButton label="Избранное и история" onClick={() => navigate({ name: 'saved' })} className="relative !h-11 !w-11">
          <UiIcon name="list" size={20} />
          {s.favorites.length > 0 && (
            <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-ink px-1 text-[10px] font-extrabold text-white">{s.favorites.length}</span>
          )}
        </RoundButton>
      </header>

      {/* колода */}
      <main className="relative mx-auto flex min-h-0 w-full max-w-[420px] flex-1 flex-col px-5 pt-4">
        <div className="relative min-h-0 flex-1">
          {finished || (session && order.length === 0) ? (
            <EndOfDeck mode={mode} empty={order.length === 0} />
          ) : (
            <Deck items={items} custom={dir.current} progress={progress} onSwipe={(d) => next(d)} deeperOpen={deeperOpen} canDrag={canGoNext} />
          )}
          <AnimatePresence>
            {!s.hintSeen && index === 0 && cur && (
              <motion.div
                key="hint"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.8 }}
                className="pointer-events-none absolute inset-x-0 bottom-1 z-10 flex justify-center"
              >
                <motion.div
                  animate={{ x: [0, -8, 8, 0] }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
                  className="flex items-center gap-2 rounded-full bg-ink/85 px-4 py-2 text-[13px] font-bold text-white shadow-lg backdrop-blur"
                >
                  <UiIcon name="swipe" size={18} /> Свайпайте карточку
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* управление */}
        <div className="pad-safe-b flex flex-col items-center gap-3 pt-1">
          <SoftButton onClick={() => setDeeperOpen((v) => !v)} disabled={!cur || finished} aria-expanded={deeperOpen} className="min-w-[210px]" style={deeperOpen ? { color: accent } : undefined}>
            {deeperOpen ? 'Скрыть доп. вопрос' : 'Спросить глубже'}
            <UiIcon name={deeperOpen ? 'up' : 'down'} size={18} />
          </SoftButton>
          <div className="flex w-full items-center gap-2.5">
            <RoundButton label="Предыдущий вопрос" onClick={prev} disabled={index <= 0}>
              <UiIcon name="back" />
            </RoundButton>
            <PrimaryButton onClick={() => next(-1)} disabled={!canGoNext} className="flex-1">
              Следующий вопрос
              <UiIcon name="next" size={20} />
            </PrimaryButton>
            <RoundButton label={fav ? 'Убрать из избранного' : 'Сохранить в избранное'} onClick={() => cur && toggleFavorite(cur.id)} disabled={!cur || finished} aria-pressed={fav} style={fav ? { color: '#D94F70' } : undefined}>
              <motion.span key={fav ? 'on' : 'off'} initial={{ scale: fav ? 0.5 : 1 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 12 }} className="grid place-items-center">
                <UiIcon name={fav ? 'heartFill' : 'heart'} />
              </motion.span>
            </RoundButton>
          </div>
        </div>
      </main>
    </div>
  );
}

function EndOfDeck({ mode, empty }: { mode: string; empty: boolean }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="card-shadow flex h-[calc(100%-40px)] flex-col items-center justify-center gap-4 rounded-[34px] bg-gradient-to-b from-cream to-white px-7 text-center">
      <Lordik mood={empty ? 'curious' : 'happy'} size={150} />
      <h2 className="font-display text-[26px] font-bold leading-tight">{empty ? 'Пока здесь пусто' : 'Вы дошли до конца колоды'}</h2>
      <p className="text-[15px] leading-relaxed text-ink-soft">
        {empty ? 'Нажимайте на сердечко у вопросов, которые хочется задать ещё раз, — они появятся здесь.' : 'Хорошие разговоры не заканчиваются. Можно перемешать вопросы и пройти колоду заново или выбрать другую тему.'}
      </p>
      <div className="mt-1 flex w-full flex-col gap-2.5">
        {!empty && (
          <SoftButton onClick={() => startSession(mode, true)} className="!bg-ink !text-white">
            <UiIcon name="refresh" size={18} /> Перемешать заново
          </SoftButton>
        )}
        <SoftButton onClick={goBack}>
          <CategoryIcon name="sparkle" size={20} /> Выбрать другую тему
        </SoftButton>
      </div>
    </motion.div>
  );
}
