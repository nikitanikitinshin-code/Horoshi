import { FREE_LIMIT, PAYMENTS_MODE } from '../config';
import { getState, update, type AppState } from '../lib/storage';

/**
 * ───────────────────────── Доступ и оплата ─────────────────────────
 *
 * Весь код, который решает «можно ли открыть эту карточку» и «как купить»,
 * живёт здесь. Экраны ничего не знают про localStorage или платёжную систему.
 *
 * СЕЙЧАС (demo): покупка — имитация. Деньги не списываются, статус хранится
 * в localStorage только чтобы можно было пройти весь путь при тестировании.
 *
 * ПОЗЖЕ (live) — что нужно сделать:
 *   1. Бэкенд: создание платежа (ЮKassa / CloudPayments / Stripe …) и вебхук
 *      подтверждения оплаты.
 *   2. Бэкенд: хранение права доступа (по анонимному device-токену, e-mail или
 *      промокоду — без регистрации) и эндпоинт GET /entitlement.
 *   3. Бэкенд: отдавать вопросы вне бесплатного набора только при наличии
 *      права доступа (иначе платный контент остаётся в клиентской сборке).
 *   4. Реализовать createServerAccessService() ниже и выбрать её в config.ts
 *      (PAYMENTS_MODE = 'live'). Интерфейс экранов менять не придётся.
 */
export interface AccessService {
  readonly mode: 'demo' | 'live';
  /** Запустить покупку. В demo — имитация с задержкой, в live — редирект на оплату. */
  purchase(): Promise<{ status: 'success' | 'cancelled' | 'error' }>;
  /** Сбросить демо-статус (только для тестирования). */
  revoke?(): void;
}

const demoAccess: AccessService = {
  mode: 'demo',
  async purchase() {
    await new Promise((r) => setTimeout(r, 1100)); // имитация обработки платежа
    update((s) => ({ ...s, access: { premium: true, source: 'demo', at: Date.now() } }));
    return { status: 'success' };
  },
  revoke() {
    update((s) => ({ ...s, access: { premium: false, source: null, at: null } }));
  },
};

/** Заготовка под реальную интеграцию. См. шаги выше. */
export function createServerAccessService(): AccessService {
  return {
    mode: 'live',
    async purchase() {
      // const { url } = await fetch('/api/checkout', { method: 'POST' }).then(r => r.json());
      // location.href = url; // платёжная страница провайдера
      throw new Error('Реальная оплата ещё не подключена');
    },
  };
}

export const accessService: AccessService = PAYMENTS_MODE === 'demo' ? demoAccess : createServerAccessService();

// ───────────── правила доступа к карточкам (чистые функции) ─────────────

export const isPremium = (s: AppState = getState()) => s.access.premium;

/** Сколько бесплатных карточек уже открыто. */
export const freeUsed = (s: AppState) => Math.min(s.seen.length, FREE_LIMIT);

/**
 * Карточка закрыта, если полный доступ не куплен, она ещё не открывалась
 * и бесплатный лимит уже исчерпан. Ранее открытые карточки остаются доступны.
 */
export function isLocked(cardId: string | undefined, s: AppState): boolean {
  if (!cardId || s.access.premium) return false;
  return !s.seen.includes(cardId) && s.seen.length >= FREE_LIMIT;
}
