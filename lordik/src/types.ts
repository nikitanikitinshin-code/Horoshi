import type { Mood } from './components/Lordik';

export type IconName = 'house' | 'heart' | 'balloon' | 'peak' | 'smile' | 'moon';

export interface Category {
  id: string;
  title: string;
  /** мягкий фон карточки */
  tint: string;
  /** более насыщенный пастельный для декора */
  deep: string;
  /** акцентный цвет (иконки, прогресс, активные состояния) */
  accent: string;
  icon: IconName;
  mood: Mood;
}

export interface Card {
  id: string;
  category: string;
  /** основной вопрос */
  q: string;
  /** дополнительный вопрос для «Спросить глубже» */
  deeper: string;
}

export interface Collection {
  schema: number;
  id: string;
  title: string;
  version: string;
  categories: Category[];
  cards: Card[];
}
