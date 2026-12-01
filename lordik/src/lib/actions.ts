import { SURPRISE_ID } from '../config';
import { allCards, categories } from '../services/content';
import { buildOrder } from './deck';
import { getState, update } from './storage';

export function markSeen(id: string) {
  if (getState().seen.includes(id)) return;
  update((s) => ({ ...s, seen: [...s.seen, id] }));
}

export function toggleFavorite(id: string) {
  update((s) => ({
    ...s,
    favorites: s.favorites.includes(id) ? s.favorites.filter((x) => x !== id) : [...s.favorites, id],
  }));
}

export function setIndex(mode: string, index: number) {
  update((s) => {
    const cur = s.sessions[mode];
    if (!cur) return s;
    return { ...s, sessions: { ...s.sessions, [mode]: { ...cur, index } } };
  });
}

/** Создаёт (или пересоздаёт) колоду для режима. */
export function startSession(mode: string, fresh = false) {
  const s = getState();
  const existing = s.sessions[mode];
  const valid = existing && existing.order.every((id) => allCards.some((c) => c.id === id));
  if (existing && valid && !fresh && existing.index < existing.order.length) {
    update((st) => ({ ...st, lastMode: mode }));
    return;
  }
  const order = buildOrder(mode, allCards, categories, s.favorites);
  update((st) => ({ ...st, lastMode: mode, sessions: { ...st.sessions, [mode]: { order, index: 0 } } }));
}

export function setHintSeen() {
  if (getState().hintSeen) return;
  update((s) => ({ ...s, hintSeen: true }));
}

export const defaultMode = SURPRISE_ID;
