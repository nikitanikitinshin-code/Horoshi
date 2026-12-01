import { useEffect, useState } from 'react';

/**
 * Мини-роутер на hash — работает на любом статическом хостинге,
 * а системная кнопка «Назад» на телефоне ведёт по экранам приложения.
 */
export type Route =
  | { name: 'home' }
  | { name: 'play'; mode: string }
  | { name: 'saved' }
  | { name: 'unlock' };

export function parse(hash: string): Route {
  const [, a, b] = hash.replace(/^#/, '').split('/');
  if (a === 'play') return { name: 'play', mode: decodeURIComponent(b || 'surprise') };
  if (a === 'saved') return { name: 'saved' };
  if (a === 'unlock') return { name: 'unlock' };
  return { name: 'home' };
}

export const hrefFor = (r: Route): string =>
  r.name === 'play' ? `#/play/${encodeURIComponent(r.mode)}` : r.name === 'home' ? '#/' : `#/${r.name}`;

let depth = 0;
try {
  depth = Number(history.state?.depth ?? 0);
} catch {
  /* ignore */
}

/**
 * Запасной режим: если среда (например, изолированный фрейм) не даёт менять
 * историю браузера, экраны переключаются из внутреннего стека.
 */
let memMode = false;
const memStack: string[] = [typeof location !== 'undefined' ? location.hash || '#/' : '#/'];

export function navigate(r: Route, opts: { replace?: boolean } = {}) {
  const url = hrefFor(r);
  if (!memMode) {
    try {
      if (opts.replace) {
        history.replaceState({ depth }, '', url);
      } else {
        depth += 1;
        history.pushState({ depth }, '', url);
      }
      if (location.hash !== url && !(url === '#/' && location.hash === '')) throw new Error('history unavailable');
    } catch {
      memMode = true;
    }
  }
  if (memMode) {
    if (opts.replace) memStack[memStack.length - 1] = url;
    else memStack.push(url);
  }
  window.dispatchEvent(new Event('lordik-nav'));
}

/** «Назад»: если есть куда — по истории, иначе — на главную. */
export function goBack() {
  if (memMode) {
    if (memStack.length > 1) memStack.pop();
    else memStack[0] = '#/';
    window.dispatchEvent(new Event('lordik-nav'));
    return;
  }
  if (depth > 0) {
    depth -= 1;
    history.back();
  } else {
    navigate({ name: 'home' }, { replace: true });
  }
}

const currentHash = () => (memMode ? memStack[memStack.length - 1] : location.hash);

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parse(currentHash()));
  useEffect(() => {
    const on = () => {
      try {
        depth = Number(history.state?.depth ?? 0);
      } catch {
        /* ignore */
      }
      setRoute(parse(currentHash()));
    };
    window.addEventListener('popstate', on);
    window.addEventListener('lordik-nav', on);
    return () => {
      window.removeEventListener('popstate', on);
      window.removeEventListener('lordik-nav', on);
    };
  }, []);
  return route;
}
