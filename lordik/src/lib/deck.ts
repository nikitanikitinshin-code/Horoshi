import { FAVORITES_ID, SURPRISE_ID } from '../config';
import type { Card, Category } from '../types';

export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Порядок карточек для режима.
 * - категория: все её карточки вперемешку;
 * - «Удиви меня»: карточки из разных категорий по кругу (первые 15 — со всех шести тем);
 * - избранное: сохранённые вопросы.
 */
export function buildOrder(mode: string, cards: Card[], categories: Category[], favorites: string[]): string[] {
  if (mode === FAVORITES_ID) return shuffle(favorites);
  if (mode === SURPRISE_ID) {
    const buckets = shuffle(categories.map((c) => c.id)).map((id) => shuffle(cards.filter((c) => c.category === id)));
    const out: string[] = [];
    let round = 0;
    while (buckets.some((b) => b.length > round)) {
      // каждый круг тасуем порядок тем, чтобы не было предсказуемого паттерна
      for (const b of shuffle(buckets)) if (b[round]) out.push(b[round].id);
      round++;
    }
    return out;
  }
  return shuffle(cards.filter((c) => c.category === mode)).map((c) => c.id);
}
