/** Коммерческие и продуктовые параметры в одном месте. */
export const FREE_LIMIT = 15; // сколько разных карточек бесплатно
export const PRICE_RUB = 299; // разовая цена полного доступа
export const PRICE_LABEL = `${PRICE_RUB} ₽`;

/**
 * 'demo' — тестовая покупка без реальных денег (текущий этап).
 * 'live' — зарезервировано под реальную оплату + серверную проверку доступа
 *          (см. src/services/access.ts → createServerAccessService).
 */
export const PAYMENTS_MODE: 'demo' | 'live' = 'demo';

export const SURPRISE_ID = 'surprise';
export const FAVORITES_ID = 'favorites';

/** Подсказка на экране предложения, пока оплата тестовая. */
export const TEST_NOTE = 'Тестовый режим: реальная оплата пока не подключена';
