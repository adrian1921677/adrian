/**
 * Device heuristics for the 3D scene. Decided once per page load.
 * Test override: ?perf=low | ?perf=high
 */

function media(q: string): boolean {
  try {
    return window.matchMedia(q).matches;
  } catch {
    return false;
  }
}

const forced = (() => {
  try {
    return new URLSearchParams(window.location.search).get('perf');
  } catch {
    return null;
  }
})();

const nav = navigator as Navigator & { deviceMemory?: number };

/** Touch-first, narrow screen. */
export const IS_MOBILE = media('(pointer: coarse)') && Math.min(window.innerWidth, window.innerHeight) < 768;

/** Few cores / little memory / phone: no shadows, fewer particles. */
export const IS_WEAK =
  forced === 'low' ||
  (forced !== 'high' &&
    (IS_MOBILE ||
      (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 4) ||
      (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4)));

export function prefersReducedMotion(): boolean {
  return media('(prefers-reduced-motion: reduce)');
}

/** Device pixel ratio range for the canvas (never above 2). */
export const DPR: [number, number] = [1, IS_WEAK ? 1.5 : 2];
