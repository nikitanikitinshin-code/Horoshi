import { useSyncExternalStore } from 'react';

/**
 * Локальное состояние продукта (только на устройстве):
 * прогресс, избранное, история и ДЕМО-статус доступа.
 *
 * ⚠️ localStorage — это не защита платного контента. Любой пользователь может
 * его изменить. Здесь он нужен только для удобства в демо-режиме.
 * Реальный доступ должен подтверждаться сервером (src/services/access.ts).
 * Ответы детей и персональные данные нигде не собираются.
 */
export interface Session {
  order: string[];
  index: number;
}

export interface AppState {
  v: 1;
  access: { premium: boolean; source: 'demo' | null; at: number | null };
  /** уникальные просмотренные карточки в порядке первого просмотра (история) */
  seen: string[];
  favorites: string[];
  sessions: Record<string, Session>;
  lastMode: string;
  hintSeen: boolean;
}

const KEY = 'lordik:v1';

const initial: AppState = {
  v: 1,
  access: { premium: false, source: null, at: null },
  seen: [],
  favorites: [],
  sessions: {},
  lastMode: 'surprise',
  hintSeen: false,
};

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(initial);
    const parsed = JSON.parse(raw);
    if (parsed?.v !== 1) return structuredClone(initial);
    return { ...structuredClone(initial), ...parsed };
  } catch {
    return structuredClone(initial);
  }
}

let state: AppState = load();
const listeners = new Set<() => void>();

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* приватный режим / переполнение — продолжаем работать в памяти */
  }
}

export function update(fn: (s: AppState) => AppState) {
  state = fn(state);
  persist();
  listeners.forEach((l) => l());
}

export function resetAll() {
  update(() => structuredClone(initial));
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

export const getState = () => state;
