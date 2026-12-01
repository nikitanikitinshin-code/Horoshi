import { useState } from 'react';
import { motion } from 'framer-motion';
import { FAVORITES_ID } from '../config';
import { Lordik } from '../components/Lordik';
import { CategoryIcon, UiIcon } from '../components/Icon';
import { PrimaryButton, RoundButton } from '../components/Buttons';
import { startSession, toggleFavorite } from '../lib/actions';
import { goBack, navigate } from '../lib/router';
import { useAppState } from '../lib/storage';
import { cardsById, categoriesById } from '../services/content';

type Tab = 'fav' | 'hist';

export function Saved() {
  const s = useAppState();
  const [tab, setTab] = useState<Tab>('fav');
  const ids = tab === 'fav' ? s.favorites.slice().reverse() : s.seen.slice().reverse();
  const cards = ids.map((id) => cardsById[id]).filter(Boolean);

  function playFavs() {
    startSession(FAVORITES_ID, true);
    navigate({ name: 'play', mode: FAVORITES_ID });
  }

  return (
    <div className="app-shell flex min-h-[100dvh] flex-col">
      <header className="pad-safe-t flex items-center gap-3 px-5">
        <RoundButton label="Назад" onClick={goBack} className="!h-11 !w-11">
          <UiIcon name="back" size={20} />
        </RoundButton>
        <h1 className="font-display text-[24px] font-bold tracking-[-0.01em]">Сохранённое</h1>
      </header>

      <div className="mt-4 px-5">
        <div className="grid grid-cols-2 rounded-full bg-black/[0.05] p-1" role="tablist">
          {([
            ['fav', `Избранное · ${s.favorites.length}`],
            ['hist', `История · ${s.seen.length}`],
          ] as [Tab, string][]).map(([id, label]) => (
            <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`relative h-10 rounded-full text-[14px] font-extrabold transition-colors ${tab === id ? 'text-ink' : 'text-ink-soft'}`}>
              {tab === id && <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-full bg-white shadow-[0_4px_10px_-6px_rgba(60,40,20,0.5)]" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
              <span className="relative">{label}</span>
            </button>
          ))}
        </div>
      </div>

      <main className="flex-1 px-5 pb-4 pt-4">
        {cards.length === 0 ? (
          <div className="mt-10 flex flex-col items-center text-center">
            <Lordik mood="curious" size={150} />
            <p className="mt-4 font-display text-[22px] font-bold">{tab === 'fav' ? 'Пока ничего не сохранено' : 'История пока пуста'}</p>
            <p className="mt-2 max-w-[280px] text-[15px] leading-relaxed text-ink-soft">
              {tab === 'fav' ? 'Нажмите на сердечко у вопроса, который хочется задать ещё раз.' : 'Здесь появятся вопросы, которые вы уже открывали.'}
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {cards.map((c) => {
              const cat = categoriesById[c.category];
              const fav = s.favorites.includes(c.id);
              return (
                <li key={c.id} className="rounded-[24px] p-4 ring-1 ring-black/[0.04]" style={{ background: `color-mix(in srgb, ${cat.tint} 70%, white)` }}>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[12px] font-extrabold" style={{ color: cat.accent }}>
                      <CategoryIcon name={cat.icon} size={18} /> {cat.title}
                    </span>
                    <button onClick={() => toggleFavorite(c.id)} aria-label={fav ? 'Убрать из избранного' : 'В избранное'} className="grid h-9 w-9 place-items-center rounded-full bg-white/70" style={{ color: fav ? '#D94F70' : '#6F6877' }}>
                      <UiIcon name={fav ? 'heartFill' : 'heart'} size={18} />
                    </button>
                  </div>
                  <p className="mt-1.5 font-display text-[18px] font-semibold leading-snug text-balance">{c.q}</p>
                  <p className="mt-2 border-t border-black/[0.06] pt-2 text-[13.5px] font-medium leading-snug text-ink-soft">Глубже: {c.deeper}</p>
                </li>
              );
            })}
          </ul>
        )}
      </main>

      {tab === 'fav' && s.favorites.length > 0 && (
        <div className="pad-safe-b sticky bottom-0 bg-gradient-to-t from-milk via-milk to-transparent px-5 pt-4">
          <PrimaryButton onClick={playFavs}>
            Задать эти вопросы <UiIcon name="next" size={20} />
          </PrimaryButton>
        </div>
      )}
    </div>
  );
}
