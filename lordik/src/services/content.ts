import type { Card, Category, Collection } from '../types';

/**
 * Источник контента.
 *
 * Сейчас все коллекции лежат в src/data/collections/*.json и попадают в сборку.
 * Чтобы добавить новую коллекцию (например «Путешествия» или «Школа»),
 * достаточно положить ещё один JSON такого же формата в эту папку.
 *
 * ⚠️ Важно для продакшена: всё, что лежит в сборке, технически можно извлечь.
 * Для реальной защиты платного контента вопросы вне бесплатного набора нужно
 * отдавать с сервера только после проверки доступа (см. access.ts).
 * Интерфейс ContentSource ниже — место, где подменяется источник.
 */
export interface ContentSource {
  getCollections(): Collection[];
}

const modules = import.meta.glob<Collection>('../data/collections/*.json', { eager: true, import: 'default' });

export const staticContent: ContentSource = {
  getCollections: () => Object.values(modules).sort((a, b) => a.id.localeCompare(b.id)),
};

// ---- агрегированные данные для UI ----
const collections = staticContent.getCollections();

export const categories: Category[] = collections.flatMap((c) => c.categories);
export const allCards: Card[] = collections.flatMap((c) => c.cards);
export const cardsById: Record<string, Card> = Object.fromEntries(allCards.map((c) => [c.id, c]));
export const categoriesById: Record<string, Category> = Object.fromEntries(categories.map((c) => [c.id, c]));
export const TOTAL_CARDS = allCards.length;
