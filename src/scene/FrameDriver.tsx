import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { useDialogue } from '../dialogue/dialogueStore';
import { useEnv } from '../state/environment';
import { useSecrets } from '../state/secrets';
import { useAppStore } from '../state/store';

/** Keep rendering this long after the last change / input. */
const AWAKE_MS = 3500;

/**
 * The canvas runs with frameloop="demand": nothing is drawn unless this
 * driver asks for a frame. It requests frames while something moves (walking,
 * talking, camera settling, hover, snow, the intro) or shortly after any
 * input or state change, and never while the room is scrolled out of view
 * or the tab is hidden.
 */
export default function FrameDriver({ stageId }: { stageId: string }) {
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    let awakeUntil = performance.now() + AWAKE_MS;
    let onScreen = true;
    let raf = 0;

    const wake = () => {
      awakeUntil = performance.now() + AWAKE_MS;
    };

    const busy = () => {
      const s = useAppStore.getState();
      return (
        s.phase !== 'running' ||
        s.walking ||
        s.talking ||
        s.hovered !== null ||
        s.highlight !== null ||
        useEnv.getState().snowing
      );
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!onScreen || document.hidden) return;
      if (now < awakeUntil || busy()) invalidate();
    };
    raf = requestAnimationFrame(loop);

    const unsubs = [
      useAppStore.subscribe(wake),
      useDialogue.subscribe(wake),
      useEnv.subscribe(wake),
      useSecrets.subscribe(wake),
    ];
    const events = ['pointermove', 'pointerdown', 'wheel', 'keydown', 'resize', 'focus'] as const;
    for (const e of events) window.addEventListener(e, wake, { passive: true });

    let io: IntersectionObserver | null = null;
    const stage = document.getElementById(stageId);
    if (stage && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(
        ([entry]) => {
          onScreen = entry.isIntersecting;
          if (onScreen) wake();
        },
        { threshold: 0.02 },
      );
      io.observe(stage);
    }

    return () => {
      cancelAnimationFrame(raf);
      unsubs.forEach((u) => u());
      for (const e of events) window.removeEventListener(e, wake);
      io?.disconnect();
    };
  }, [invalidate, stageId]);

  return null;
}
